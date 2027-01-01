/**
 * The render worker: makes the files for paid orders, hands prints to the
 * lab, and deletes expired data once a night. Runs as its own process
 * (`npm run start:worker`) on the render box; see docs/operations.md.
 */
import { limits, mapSources } from "../config.js";
import { createDeps, QUEUES, type Deps, type RenderOrderJob } from "../deps.js";
import { LabError, PrintLab } from "../orders/print-lab.js";
import { getSize } from "../orders/pricing.js";
import { pngDpi, svgToPdf, svgToPng } from "../render/export.js";
import { buildPosterInput, pageSize, renderPosterSvg } from "../render/poster.js";
import type { OrderRow } from "../routes/orders.js";
import type { PosterRow, TrackRow } from "../routes/posters.js";
import { SUPPORT_EMAIL } from "../web/pages.js";

const PDF_URL_FOR_LAB_SECONDS = 7 * 24 * 3600;

function slug(text: string): string {
  const s = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return s || "poster";
}

async function renderOrder(deps: Deps, lab: PrintLab, job: RenderOrderJob): Promise<void> {
  const { db, storage, config } = deps;
  const order = (await db.query<OrderRow>("select * from orders where id = $1", [job.orderId])).rows[0];
  if (!order || !order.poster_id || order.status === "refunded" || order.status === "pending") return;

  const poster = (await db.query<PosterRow>("select * from posters where id = $1", [order.poster_id])).rows[0];
  if (!poster) return;
  const tracks = (await db.query<TrackRow>("select * from tracks where poster_id = $1 order by position", [poster.id])).rows;

  const started = Date.now();
  const input = buildPosterInput(poster, tracks, { watermark: false, sizeId: order.size_id });
  const svg = await renderPosterSvg(input, mapSources(config));
  const page = pageSize(input.size, input.orientation);
  const dpi = pngDpi(page);
  const widthPx = Math.round((page.width / 25.4) * dpi);
  const heightPx = Math.round((widthPx * page.height) / page.width);

  const pdf = await svgToPdf(svg, page.width, page.height, { title: poster.title });
  const png = svgToPng(svg, widthPx);

  // A new folder per render, so a text change gives new download links and
  // the lab's copy of the old PDF URL keeps working until it expires.
  const rev = Date.now().toString(36);
  const name = `ridgewick-${slug(poster.title)}-${order.size_id}`;
  const pdfKey = `orders/${order.id}/${rev}/${name}.pdf`;
  const pngKey = `orders/${order.id}/${rev}/${name}.png`;
  await storage.put(pdfKey, pdf, "application/pdf");
  await storage.put(pngKey, png, "image/png");

  const client = await db.connect();
  let oldKeys: string[] = [];
  try {
    await client.query("begin");
    const old = await client.query<{ object_key: string }>("delete from renders where order_id = $1 returning object_key", [order.id]);
    oldKeys = old.rows.map((r) => r.object_key);
    await client.query(
      `insert into renders (poster_id, order_id, kind, object_key, width_px, height_px)
       values ($1, $2, 'pdf', $3, null, null), ($1, $2, 'png', $4, $5, $6)`,
      [poster.id, order.id, pdfKey, pngKey, widthPx, heightPx],
    );
    await client.query("commit");
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
  // Keep the previous PDF of a print order that is already at the lab; cleanup takes it with the order folder.
  if (order.kind === "digital" || order.lab_order_id === null) await storage.remove(oldKeys);

  console.log(JSON.stringify({ msg: "order rendered", orderId: order.id, size: order.size_id, dpi, ms: Date.now() - started }));

  if (order.kind === "print" && order.lab_order_id === null) {
    const a = order.shipping_address;
    if (!a || !order.email) throw new Error(`Print order ${order.id} has no shipping address or email`);
    try {
      const labOrderId = await lab.createOrder({
        externalId: order.id,
        sizeId: order.size_id,
        fileUrl: await storage.signedUrl(pdfKey, PDF_URL_FOR_LAB_SECONDS),
        address: { name: a.name, line1: a.line1, line2: a.line2 ?? undefined, city: a.city, postalCode: a.postal_code, state: a.state ?? undefined, country: a.country },
        email: order.email,
      });
      await db.query(`update orders set status = 'sent_to_lab', lab_order_id = $2 where id = $1`, [order.id, labOrderId]);
    } catch (err) {
      if (err instanceof LabError && err.permanent) {
        // Retrying will not help (bad address, unknown product). Someone has to look at it.
        await db.query(`update orders set status = 'lab_rejected', lab_note = $2 where id = $1`, [order.id, err.message]);
        console.error(JSON.stringify({ msg: "lab refused order", orderId: order.id, error: err.message }));
        return;
      }
      throw err; // pg-boss retries with backoff
    }
  } else if (order.kind === "digital" && order.status === "paid") {
    await db.query(`update orders set status = 'ready' where id = $1 and status = 'paid'`, [order.id]);
  }

  if (!job.rerender && order.email) {
    const link = `${config.PUBLIC_URL}/o/${order.access_token}`;
    const size = getSize(order.size_id).label;
    const text =
      order.kind === "print"
        ? [
            `Thank you. Your ${size} print has gone to the print lab.`,
            "Printing takes 2 to 4 working days; we email you again when it ships.",
            `Your files are ready to download now: ${link}`,
          ]
        : [`Thank you. Your ${size} poster files are ready: ${link}`, `You can download them for ${limits.orderedRetentionDays} days.`];
    text.push(
      "",
      `You can still change the title and subtitle for ${limits.textEditDaysAfterPurchase} days from the poster page linked there.`,
      "Keep this email: the link is how you reach your order.",
      "",
      `Help: ${SUPPORT_EMAIL}`,
    );
    await deps.mail.send(order.email, "Your Ridgewick poster", text.join("\n"));
  }
}

/**
 * Nightly at 03:30 Berlin time.
 *  1. Posters nobody bought, past delete_after (30 days): everything goes.
 *  2. Bought posters past delete_after (a year after the last purchase):
 *     uploads, previews, order files, tracks and the poster go; the order
 *     row stays for the accounts with email and address removed.
 *  3. Checkouts that were never paid, after 2 days.
 */
async function cleanup(deps: Deps): Promise<void> {
  const { db, storage } = deps;

  const unbought = await db.query<{ id: string }>(
    `select p.id from posters p
      where p.delete_after < now()
        and not exists (select 1 from orders o where o.poster_id = p.id and o.paid_at is not null)
      limit 2000`,
  );
  for (const { id } of unbought.rows) {
    await storage.removePrefix(`uploads/${id}/`);
    await storage.removePrefix(`previews/${id}/`);
    await db.query("delete from posters where id = $1", [id]);
  }

  const bought = await db.query<{ id: string; order_ids: string[] }>(
    `select p.id, array_agg(o.id) as order_ids from posters p
       join orders o on o.poster_id = p.id
      where p.delete_after < now()
      group by p.id
      limit 500`,
  );
  for (const { id, order_ids } of bought.rows) {
    await storage.removePrefix(`uploads/${id}/`);
    await storage.removePrefix(`previews/${id}/`);
    for (const orderId of order_ids) await storage.removePrefix(`orders/${orderId}/`);
    await db.query("update orders set email = null, shipping_address = null where poster_id = $1", [id]);
    await db.query("delete from posters where id = $1", [id]); // orders.poster_id is set null; tracks and renders cascade
  }

  const abandoned = await db.query(`delete from orders where status = 'pending' and created_at < now() - interval '2 days'`);

  console.log(
    JSON.stringify({ msg: "cleanup done", unbought: unbought.rowCount, bought: bought.rowCount, abandonedCheckouts: abandoned.rowCount }),
  );
}

async function main(): Promise<void> {
  const deps = await createDeps("worker");
  const lab = PrintLab.fromConfig(deps.config);

  for (let i = 0; i < deps.config.RENDER_CONCURRENCY; i++) {
    await deps.boss.work<RenderOrderJob>(QUEUES.renderOrder, { batchSize: 1, pollingIntervalSeconds: 2 }, async ([job]) => {
      await renderOrder(deps, lab, job!.data);
    });
  }
  await deps.boss.schedule(QUEUES.cleanup, "30 3 * * *", {}, { tz: "Europe/Berlin" });
  await deps.boss.work(QUEUES.cleanup, async () => cleanup(deps));

  const stop = async () => {
    // Lets a running render finish; systemd gives us 150 s before SIGKILL.
    await deps.boss.stop({ graceful: true, timeout: 120_000 });
    await deps.db.end();
    process.exit(0);
  };
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
  console.log(JSON.stringify({ msg: "worker started", concurrency: deps.config.RENDER_CONCURRENCY }));
}

await main();
