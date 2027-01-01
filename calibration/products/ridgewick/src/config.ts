import { z } from "zod";

/**
 * Product limits. Every number here is promised to people somewhere: the
 * README ("Limits"), docs/support.md, or the upload page. Change them there
 * in the same pull request.
 */
export const limits = {
  uploadBytes: 25 * 1024 * 1024,
  tracksPerPoster: 10,
  minTrackMetres: 500,
  maxExtentKm: 300,
  /** Target for all tracks on one poster together, after simplification. */
  maxDrawnPoints: 20_000,
  titleChars: 40,
  subtitleChars: 60,
  previewLongEdgePx: 1200,
  pngMaxMegapixels: 50,
  pngMaxDpi: 300,
  unorderedRetentionDays: 30,
  orderedRetentionDays: 365,
  textEditDaysAfterPurchase: 7,
  privacyTrimDefaultMetres: 200,
  privacyTrimMaxMetres: 2000,
  /** How much of a track has to be left after the privacy trim. */
  minMetresAfterTrim: 100,
} as const;

const Env = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().default(3000),
  PUBLIC_URL: z.string().url(),

  DATABASE_URL: z.string().min(1),

  S3_ENDPOINT: z.string().url(),
  S3_REGION: z.string().default("eu-central"),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),

  BASEMAP_PMTILES_URL: z.string().min(1),
  CONTOURS_PMTILES_URL: z.string().min(1),

  STRIPE_SECRET_KEY: z.string().startsWith("sk_"),
  STRIPE_WEBHOOK_SECRET: z.string().startsWith("whsec_"),

  PRINT_LAB_API_URL: z.string().url(),
  PRINT_LAB_API_KEY: z.string().min(1),
  PRINT_LAB_WEBHOOK_SECRET: z.string().min(1),
  PRINT_LAB_SANDBOX: z
    .enum(["0", "1"])
    .default("1")
    .transform((v) => v === "1"),

  SMTP_URL: z.string().min(1),
  MAIL_FROM: z.string().default("Ridgewick <orders@ridgewick.app>"),

  RENDER_CONCURRENCY: z.coerce.number().int().min(1).max(8).default(2),
});

export type Config = z.infer<typeof Env>;

let cached: Config | undefined;

/** Parsed lazily so tests can import modules that use `limits` without a full environment. */
export function getConfig(): Config {
  if (!cached) {
    cached = Env.parse(process.env);
    if (cached.NODE_ENV === "production" && cached.STRIPE_SECRET_KEY.startsWith("sk_test_")) {
      throw new Error("Refusing to start in production with a Stripe test key.");
    }
    if (cached.NODE_ENV !== "production" && !cached.PRINT_LAB_SANDBOX) {
      throw new Error("PRINT_LAB_SANDBOX=0 outside production would send real print orders.");
    }
  }
  return cached;
}

export const mapSources = (config: Config) => ({
  basemapUrl: config.BASEMAP_PMTILES_URL,
  contoursUrl: config.CONTOURS_PMTILES_URL,
});
