/**
 * Sizes and prices. These are the numbers in the README "Prices" table and
 * in docs/support.md; change all three together. An order stores the
 * amounts it was created with, so changing a price here never changes an
 * order already placed.
 *
 * Metric sizes are printed in Europe and sold in EUR, VAT included.
 * Inch sizes are printed in the US and sold in USD, sales tax added at
 * checkout. The print lab cannot ship across the Atlantic at a sensible
 * price, so each size only ships to its own region.
 */

export type Currency = "eur" | "usd";
export type OrderKind = "digital" | "print";
export type Region = "europe" | "north-america";

export interface PosterSize {
  id: string;
  label: string;
  /** Portrait dimensions. Landscape swaps them. */
  widthMm: number;
  heightMm: number;
  currency: Currency;
  region: Region;
  printCents: number;
}

export const SIZES: readonly PosterSize[] = [
  { id: "30x40", label: "30 × 40 cm", widthMm: 300, heightMm: 400, currency: "eur", region: "europe", printCents: 2900 },
  { id: "50x70", label: "50 × 70 cm", widthMm: 500, heightMm: 700, currency: "eur", region: "europe", printCents: 4400 },
  { id: "70x100", label: "70 × 100 cm", widthMm: 700, heightMm: 1000, currency: "eur", region: "europe", printCents: 6400 },
  { id: "12x16", label: "12 × 16 in", widthMm: 304.8, heightMm: 406.4, currency: "usd", region: "north-america", printCents: 3200 },
  { id: "18x24", label: "18 × 24 in", widthMm: 457.2, heightMm: 609.6, currency: "usd", region: "north-america", printCents: 4800 },
  { id: "24x36", label: "24 × 36 in", widthMm: 609.6, heightMm: 914.4, currency: "usd", region: "north-america", printCents: 6900 },
];

/** PDF + PNG of one poster in one size. Also included with every print. */
export const DIGITAL_CENTS: Record<Currency, number> = { eur: 1200, usd: 1300 };

export const EU_COUNTRIES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
] as const;

/** Per print, tracked. UK, CH, NO and CA may charge import fees on delivery; we cannot collect them in advance. */
const SHIPPING_CENTS: Record<string, number> = {
  ...Object.fromEntries(EU_COUNTRIES.map((c) => [c, 600])),
  GB: 900,
  CH: 900,
  NO: 900,
  US: 800,
  CA: 1200,
};

export class QuoteError extends Error {}

export function getSize(id: string): PosterSize {
  const size = SIZES.find((s) => s.id === id);
  if (!size) throw new QuoteError(`Unknown size ${id}`);
  return size;
}

export function shipCountriesFor(size: PosterSize): string[] {
  return size.region === "europe" ? [...EU_COUNTRIES, "GB", "CH", "NO"] : ["US", "CA"];
}

export interface Quote {
  kind: OrderKind;
  sizeId: string;
  currency: Currency;
  itemCents: number;
  shippingCents: number;
  country: string | null;
}

export function quote(kind: OrderKind, sizeId: string, country?: string): Quote {
  const size = getSize(sizeId);
  if (kind === "digital") {
    return { kind, sizeId, currency: size.currency, itemCents: DIGITAL_CENTS[size.currency], shippingCents: 0, country: null };
  }
  const code = (country ?? "").toUpperCase();
  if (!shipCountriesFor(size).includes(code)) {
    const where = size.region === "europe" ? "the EU, the UK, Switzerland and Norway" : "the US and Canada";
    throw new QuoteError(`${size.label} prints ship to ${where} only.`);
  }
  return { kind, sizeId, currency: size.currency, itemCents: size.printCents, shippingCents: SHIPPING_CENTS[code]!, country: code };
}

export function formatMoney(cents: number, currency: Currency): string {
  return new Intl.NumberFormat(currency === "eur" ? "en-IE" : "en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(cents / 100);
}
