import { createHmac, timingSafeEqual } from "node:crypto";
import type { Config } from "../config.js";

/**
 * Our print partner. One API, two production sites: metric sizes are
 * printed in Germany, inch sizes in the US. The contract, the price list
 * we pay, and the support contact are in the shared drive under
 * "Print lab". docs/orders.md describes the whole flow.
 */

export interface LabAddress {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  postalCode: string;
  state?: string;
  /** ISO 3166-1 alpha-2 */
  country: string;
}

export interface LabOrderRequest {
  /** Our order id. Sent as the idempotency key, so a retried job never prints twice. */
  externalId: string;
  sizeId: string;
  /** Presigned URL to the PDF. The lab fetches it within minutes; we sign it for 7 days to survive their retries. */
  fileUrl: string;
  address: LabAddress;
  /** The lab passes this to the carrier for delivery notifications. */
  email: string;
}

export type LabStatus = "received" | "in_production" | "shipped" | "cancelled" | "rejected";

export interface LabEvent {
  labOrderId: string;
  externalId: string;
  status: LabStatus;
  trackingUrl?: string;
  reason?: string;
}

export class LabError extends Error {
  constructor(
    public readonly status: number,
    body: string,
  ) {
    super(`Print lab answered ${status}: ${body.slice(0, 500)}`);
    this.name = "LabError";
  }
  /** 4xx other than 429 will not get better by retrying. */
  get permanent(): boolean {
    return this.status >= 400 && this.status < 500 && this.status !== 429;
  }
}

/** Matte 200 g/m² poster paper, unframed, the only product we sell. */
const PRODUCT_CODES: Record<string, string> = {
  "30x40": "POSTER-MATTE-200-300X400",
  "50x70": "POSTER-MATTE-200-500X700",
  "70x100": "POSTER-MATTE-200-700X1000",
  "12x16": "POSTER-MATTE-200-12X16IN",
  "18x24": "POSTER-MATTE-200-18X24IN",
  "24x36": "POSTER-MATTE-200-24X36IN",
};

export class PrintLab {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string,
    private readonly webhookSecret: string,
    private readonly sandbox: boolean,
  ) {}

  static fromConfig(config: Config): PrintLab {
    return new PrintLab(config.PRINT_LAB_API_URL, config.PRINT_LAB_API_KEY, config.PRINT_LAB_WEBHOOK_SECRET, config.PRINT_LAB_SANDBOX);
  }

  async createOrder(req: LabOrderRequest): Promise<string> {
    const product = PRODUCT_CODES[req.sizeId];
    if (!product) throw new Error(`No lab product for size ${req.sizeId}`);

    const res = await fetch(new URL("/v2/orders", this.baseUrl), {
      method: "POST",
      headers: {
        authorization: `Bearer ${this.apiKey}`,
        "content-type": "application/json",
        "idempotency-key": req.externalId,
      },
      body: JSON.stringify({
        external_id: req.externalId,
        sandbox: this.sandbox,
        shipping_method: "tracked",
        recipient: {
          name: req.address.name,
          address_line_1: req.address.line1,
          address_line_2: req.address.line2 ?? "",
          city: req.address.city,
          postal_code: req.address.postalCode,
          state: req.address.state ?? "",
          country: req.address.country,
          email: req.email,
        },
        items: [{ product, quantity: 1, file_url: req.fileUrl, fit: "exact" }],
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new LabError(res.status, await res.text());
    const body = (await res.json()) as { id: string };
    return body.id;
  }

  /** Throws if the signature does not match. `signature` is the X-Lab-Signature header: hex HMAC-SHA256 of the raw body. */
  parseWebhook(rawBody: Buffer, signature: string | undefined): LabEvent {
    const expected = createHmac("sha256", this.webhookSecret).update(rawBody).digest();
    const given = Buffer.from(signature ?? "", "hex");
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
      throw new Error("Bad print lab signature");
    }
    const body = JSON.parse(rawBody.toString("utf8")) as {
      order_id: string;
      external_id: string;
      status: LabStatus;
      tracking_url?: string;
      reason?: string;
    };
    return {
      labOrderId: body.order_id,
      externalId: body.external_id,
      status: body.status,
      trackingUrl: body.tracking_url,
      reason: body.reason,
    };
  }
}
