import path from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import PDFDocument from "pdfkit";
// @ts-expect-error svg-to-pdfkit publishes no types
import SVGtoPDF from "svg-to-pdfkit";
import { limits } from "../config.js";
import { FONT_FILES, FONT_FAMILIES } from "./styles.js";

// Same relative path from src/render and dist/render.
const FONT_DIR = fileURLToPath(new URL("../../assets/fonts/", import.meta.url));
const fontPaths = FONT_FILES.map((f) => path.join(FONT_DIR, f.file));

const MM_TO_PT = 72 / 25.4;

/**
 * PNG resolution: 300 dpi, or less if that would exceed 50 megapixels.
 * 300 dpi up to 50×70 cm and 18×24 in, about 214 dpi at 70×100 cm and 240
 * dpi at 24×36 in. Above 50 MP resvg needs more memory than the render box
 * has to spare with two renders running. Prints always use the PDF.
 */
export function pngDpi(page: { width: number; height: number }): number {
  const areaIn2 = (page.width / 25.4) * (page.height / 25.4);
  return Math.min(limits.pngMaxDpi, Math.floor(Math.sqrt((limits.pngMaxMegapixels * 1e6) / areaIn2)));
}

/** resvg writes no DPI tag, so image programs may assume 72. The download page says so. */
export function svgToPng(svg: string, widthPx: number): Buffer {
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: widthPx },
    font: { fontFiles: fontPaths, loadSystemFonts: false, defaultFontFamily: FONT_FAMILIES.sans },
  });
  return resvg.render().asPng();
}

/**
 * Vector PDF at the exact paper size, fonts embedded as subsets, no bleed
 * and no crop marks (the lab does not want them). This is the file sent to
 * print.
 */
export function svgToPdf(svg: string, widthMm: number, heightMm: number, meta: { title: string }): Promise<Buffer> {
  const w = widthMm * MM_TO_PT;
  const h = heightMm * MM_TO_PT;
  const doc = new PDFDocument({
    size: [w, h],
    margin: 0,
    info: { Title: meta.title || "Ridgewick poster", Creator: "Ridgewick" },
  });

  const registered = new Set<string>();
  for (const f of FONT_FILES) {
    const name = f.bold ? `${f.family} Bold` : f.family;
    doc.registerFont(name, path.join(FONT_DIR, f.file));
    registered.add(name);
  }

  const chunks: Buffer[] = [];
  doc.on("data", (c: Buffer) => chunks.push(c));
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  SVGtoPDF(doc, svg, 0, 0, {
    width: w,
    height: h,
    preserveAspectRatio: "xMidYMid meet",
    fontCallback: (family: string, bold: boolean) => {
      const clean = family.replace(/['"]/g, "").split(",")[0]!.trim();
      const wanted = bold ? `${clean} Bold` : clean;
      if (registered.has(wanted)) return wanted;
      if (registered.has(clean)) return clean;
      return FONT_FAMILIES.sans;
    },
  });
  doc.end();
  return done;
}
