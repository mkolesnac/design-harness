import { randomUUID } from "node:crypto";
import path from "node:path";
import type { FastifyInstance } from "fastify";
import Stripe from "stripe";
import { z } from "zod";
import { limits } from "../config.js";
import { QUEUES, type Deps, type RenderOrderJob } from "../deps.js";
import { PrintLab, type LabStatus } from "../orders/print-lab.js";
import { getSize, quote, QuoteError, type Currency, type OrderKind } from "../orders/pricing.js";
import * as pages from "../web/pages.js";
import { UserFacingError } from "../web/pages.js";
import { editorUrl, loadPoster, newToken } from "./posters.js";

export type OrderStatus =
  | "pending"
  | "paid"
  | "ready"
  | "sent_to_lab"
  | "in_production"
  | "shipped"
  | "refunded"
  | "lab_rejected"
  | "failed";

export interface OrderRow {
  id: string;
  poster_id: string | null;
  kind: OrderKind;
  size_id: string;
  currency: Currency;
  amount_cents: number;
  shipping_cents: number;
  tax_cents: number | null;
  total_cents: number | null;
  email: string | null;
  access_token: string;
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
  status: OrderStatus;
  ship_country: string | null;
  shipping_address: StripeAddress | null;
  lab_order_id: string | null;
  lab_note: string | null;
  tracking_url: string | null;
  created_at: Date;
  paid_at: Date | null;
  refunded_at: Date | null;
}

export interface StripeAddress {
  name: string;
  line1: string;
  line2?: string | null;
  city: string;
  postal_code: string;
  state?: string | null;
  country: string;
}

const STATUS_TEXT: Record<OrderStatus, string> = {
  pending: "Waiting for payment confirmation from Stripe. This usually takes a few seconds; reload the page.",
  paid: "Paid. We are making your files; this takes up to a few minutes.",
  ready: "Your files are ready.",
  sent_to_lab: "Sent to the print lab. Printing takes 2 to 4 working days.",
  in_production: "Being printed.",
  shipped: "Shipped.",
  refunded: "Refunded.",
  lab_rejected: "The print lab could not accept this order. We have been told and will email you within two working days.",
  failed: "Something went wrong with this order. We have been told and will email you within two working days.",
};

/** Lab events may arrive late or twice; only move an order forward. */
const LAB_TRANSITIONS: Partial<Record<LabStatus, { to: OrderStatus; from: OrderStatus[] }>> = {
  in_production: { to: "in_production", from: ["sent_to_lab"] },
  shipped: { to: "shipped", from: ["sent_to_lab", "in_production"] },
  rejected: { to: "lab_rejected", from: ["sent_to_lab", "in_production"] },
  cancelled: { to: "failed", from: ["sent_to_lab", "in_production"] },
};

const Checkout = z.object({
  kind: z.enum(["digital", "print"]),
  country: z.string().length(2).optional(),
});

const RESEND_WINDOW_MS = 10 * 60 * 1000;

export async function orderRoutes(app: FastifyInstance, deps: Deps): Promise<void> {
  const { db, config } = deps;
  const stripe = new Stripe(config.STRIPE_SECRET_KEY, { apiVersion: "2025-08-27.basil" });
  const lab = PrintLab.fromConfig(config);
  const lastResend = new Map<string, number>();

  app.post<{ Params: { id: string }; Querystring: { t?: string } }>("/p/:id/checkout", async (req, reply) => {
    const poster = await loadPoster(db, req.params.id, req.query.t);
    const body = Checkout.safeParse(req.body ?? {});
    if (!body.success) throw new UserFacingError("Choose files or a print, and a country for prints.");

    let q;
    try {
      q = quote(body.data.kind, poster.size_id, body.data.country);
    } catch (err) {
      if (err instanceof QuoteError) throw new UserFacingError(err.message);
      throw err;
    }
    const size = getSize(q.sizeId);
    const orderId = randomUUID();
    const accessToken = newToken();

    await db.query(
      `insert into orders (id, poster_id, kind, size_id, currency, amount_cents, shipping_cents, access_token, ship_country)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [orderId, poster.id, q.kind, q.sizeId, q.currency, q.itemCents, q.shippingCents, accessToken, q.country],
    );

    // EUR prices include VAT; USD prices have sales tax added. Stripe Tax works out both.
    const taxBehavior = q.currency === "eur" ? "inclusive" : "exclusive";
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        locale: "auto",
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: q.currency,
              unit_amount: q.itemCents,
              tax_behavior: taxBehavior,
              product_data: {
                name: q.kind === "print" ? `Printed map poster, ${size.label}` : `Map poster files (PDF and PNG), ${size.label}`,
              },
            },
          },
        ],
        automatic_tax: { enabled: true },
        tax_id_collection: { enabled: true },
        invoice_creation: { enabled: true },
        ...(q.kind === "print"
          ? {
              shipping_address_collection: { allowed_countries: [q.country as Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry] },
              shipping_options: [
                {
                  shipping_rate_data: {
                    type: "fixed_amount",
                    display_name: "Tracked delivery",
                    fixed_amount: { amount: q.shippingCents, currency: q.currency },
                    tax_behavior: taxBehavior,
                  },
                },
              ],
            }
          : {}),
        metadata: { order_id: orderId },
        payment_intent_data: { metadata: { order_id: orderId } },
        success_url: `${config.PUBLIC_URL}/o/${accessToken}`,
        cancel_url: `${config.PUBLIC_URL}${editorUrl(poster.id, poster.edit_token)}`,
      },
      { idempotencyKey: orderId },
    );

    await db.query("update orders set stripe_session_id = $2 where id = $1", [orderId, session.id]);
    return reply.redirect(session.url!, 303);
  });

  // Webhooks need the raw body for signature checks, so they live in their
  // own context with a buffer parser for JSON.
  await app.register(async (hooks) => {
    hooks.addContentTypeParser("application/json", { parseAs: "buffer" }, (_req, body, done) => done(null, body));

    hooks.post("/webhooks/stripe", async (req, reply) => {
      let event: Stripe.Event;
      try {
        event = stripe.webhooks.constructEvent(req.body as Buffer, String(req.headers["stripe-signature"]), config.STRIPE_WEBHOOK_SECRET);
      } catch {
        return reply.code(400).send({ error: "bad signature" });
      }

      switch (event.type) {
        case "checkout.session.completed":
        case "checkout.session.async_payment_succeeded":
          await markPaid(event.data.object);
          break;
        case "charge.refunded": {
          const charge = event.data.object;
          if (!charge.refunded) break; // partial refunds leave the order as it is
          const pi = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
          const { rowCount } = await db.query(
            `update orders set status = 'refunded', refunded_at = now() where stripe_payment_intent = $1 and status <> 'refunded'`,
            [pi],
          );
          req.log.info({ paymentIntent: pi, updated: rowCount }, "order refunded");
          break;
        }
        default:
          break;
      }
      return reply.send({ received: true });
    });

    hooks.post("/webhooks/print-lab", async (req, reply) => {
      let ev;
      try {
        ev = lab.parseWebhook(req.body as Buffer, req.headers["x-lab-signature"] as string | undefined);
      } catch {
        return reply.code(400).send({ error: "bad signature" });
      }
      const transition = LAB_TRANSITIONS[ev.status];
      if (!transition) return reply.send({ ok: true });

      const { rows } = await db.query<{ email: string | null; access_token: string }>(
        `update orders set status = $2, tracking_url = coalesce($3, tracking_url), lab_note = coalesce($4, lab_note)
          where id = $1 and lab_order_id = $5 and status = any($6)
          returning email, access_token`,
        [ev.externalId, transition.to, ev.trackingUrl ?? null, ev.reason ?? null, ev.labOrderId, transition.from],
      );
      const order = rows[0];
      if (transition.to === "lab_rejected" || transition.to === "failed") {
        req.log.error({ orderId: ev.externalId, labStatus: ev.status, reason: ev.reason }, "print lab did not accept order");
      }
      if (order?.email && transition.to === "shipped") {
        await deps.mail.send(
          order.email,
          "Your Ridgewick poster has shipped",
          [
            "Your poster has left the print lab.",
            ev.trackingUrl ? `Track the parcel: ${ev.trackingUrl}` : "",
            `Your order: ${config.PUBLIC_URL}/o/${order.access_token}`,
            "",
            `If it arrives damaged, reply to this email with a photo within 30 days and we will print it again. Help: ${pages.SUPPORT_EMAIL}`,
          ]
            .filter((l) => l !== "")
            .join("\n"),
        );
      }
      return reply.send({ ok: true });
    });
  });

  async function markPaid(session: Stripe.Checkout.Session): Promise<void> {
    const orderId = session.metadata?.order_id;
    if (!orderId || session.payment_status !== "paid") return;

    const shipping = session.collected_information?.shipping_details ?? null;
    const address: StripeAddress | null = shipping
      ? {
          name: shipping.name,
          line1: shipping.address.line1 ?? "",
          line2: shipping.address.line2,
          city: shipping.address.city ?? "",
          postal_code: shipping.address.postal_code ?? "",
          state: shipping.address.state,
          country: shipping.address.country ?? "",
        }
      : null;
    const pi = typeof session.payment_intent === "string" ? session.payment_intent : (session.payment_intent?.id ?? null);

    const { rows } = await db.query<{ poster_id: string }>(
      `update orders set status = 'paid', paid_at = now(), email = $2, stripe_payment_intent = $3,
              shipping_address = $4, tax_cents = $5, total_cents = $6
        where id = $1 and status = 'pending'
        returning poster_id`,
      [orderId, session.customer_details?.email ?? null, pi, address ? JSON.stringify(address) : null, session.total_details?.amount_tax ?? null, session.amount_total],
    );
    if (rows.length === 0) return; // a retry of an event we already handled

    await db.query(
      `update posters set delete_after = greatest(delete_after, now() + make_interval(days => $2)) where id = $1`,
      [rows[0]!.poster_id, limits.orderedRetentionDays],
    );
    const job: RenderOrderJob = { orderId };
    await deps.boss.send(QUEUES.renderOrder, job, { singletonKey: orderId, retryLimit: 5, retryDelay: 60, retryBackoff: true });
  }

  app.get<{ Params: { token: string } }>("/o/:token", async (req, reply) => {
    const { rows } = await db.query<OrderRow & { edit_token: string | null }>(
      `select o.*, p.edit_token from orders o left join posters p on p.id = o.poster_id where o.access_token = $1`,
      [req.params.token],
    );
    const order = rows[0];
    if (!order) throw new UserFacingError("This order link is not valid.", 404);

    const { rows: files } = await db.query<{ kind: "pdf" | "png"; object_key: string; width_px: number | null; height_px: number | null }>(
      `select kind, object_key, width_px, height_px from renders where order_id = $1 order by kind`,
      [order.id],
    );
    const showFiles = order.status !== "refunded" && order.status !== "pending";
    const downloads = showFiles
      ? await Promise.all(
          files.map(async (f) => ({
            label: f.kind === "pdf" ? "PDF (vector, for printing)" : `PNG (${f.width_px} × ${f.height_px} px)`,
            url: await deps.storage.signedUrl(f.object_key, 15 * 60, path.basename(f.object_key)),
          })),
        )
      : [];

    const view: pages.OrderView = {
      heading: order.kind === "print" ? "Your print order" : "Your poster files",
      statusText: STATUS_TEXT[order.status],
      kindLabel: order.kind === "print" ? "Printed poster with files" : "Poster files",
      sizeLabel: getSize(order.size_id).label,
      paidOn: order.paid_at ? new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(order.paid_at) : null,
      downloads,
      trackingUrl: order.tracking_url,
      editHref: order.poster_id && order.edit_token ? editorUrl(order.poster_id, order.edit_token) : null,
      filesDeleted: order.poster_id === null && order.paid_at !== null,
    };
    return reply.type("text/html").header("cache-control", "no-store").send(pages.orderPage(view));
  });

  app.post("/orders/resend", async (req, reply) => {
    const email = String((req.body as { email?: unknown } | undefined)?.email ?? "").trim().toLowerCase();
    const answer = () =>
      reply
        .type("text/html")
        .send(pages.messagePage("Check your email", "If we have paid orders for that address, we have sent the links to it. It can take a few minutes."));
    if (!email.includes("@")) return answer();

    const last = lastResend.get(email) ?? 0;
    if (Date.now() - last < RESEND_WINDOW_MS) return answer();
    lastResend.set(email, Date.now());

    const { rows } = await db.query<{ access_token: string; kind: OrderKind; size_id: string; paid_at: Date }>(
      `select access_token, kind, size_id, paid_at from orders
        where lower(email) = $1 and paid_at is not null and status <> 'refunded' order by paid_at desc limit 20`,
      [email],
    );
    if (rows.length > 0) {
      const lines = rows.map(
        (o) => `${o.paid_at.toISOString().slice(0, 10)}, ${o.kind === "print" ? "print" : "files"}, ${getSize(o.size_id).label}: ${config.PUBLIC_URL}/o/${o.access_token}`,
      );
      await deps.mail.send(email, "Your Ridgewick order links", ["Here are the links to your orders:", "", ...lines, "", `Help: ${pages.SUPPORT_EMAIL}`].join("\n"));
    }
    // Same answer either way, so the form does not tell anyone who has ordered.
    return answer();
  });
}
