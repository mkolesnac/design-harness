import { decodeGeometry, type StoredGeometry, type TrackPoint } from "../track/parse.js";
import { privacyTrim } from "../track/simplify.js";
import { getSize, type PosterSize } from "../orders/pricing.js";
import { FONT_FAMILIES, ROAD_KINDS, getStyle, type PosterStyle } from "./styles.js";
import { boundsOf, fitToAspect, tileZoomFor, toWorld, type Box } from "./project.js";
import { loadFeatures, type MapFeature } from "./tiles.js";

/**
 * Bump when a code change alters how any poster looks, so cached previews
 * (keyed on this) are not served stale. Existing order files are not
 * re-rendered; see docs/rendering.md.
 */
export const RENDER_VERSION = 14;

export type Orientation = "portrait" | "landscape";
export type Units = "km" | "mi";

export interface PosterInput {
  style: PosterStyle;
  size: PosterSize;
  orientation: Orientation;
  title: string;
  subtitle: string;
  stats: string | null;
  /** One entry per track, each a list of segments, already trimmed. */
  tracks: TrackPoint[][][];
  watermark: boolean;
}

export interface MapSources {
  basemapUrl: string;
  contoursUrl: string;
}

/** The poster columns and track columns rendering needs; rows from the database fit these. */
export interface PosterSettings {
  style_id: string;
  size_id: string;
  orientation: Orientation;
  title: string;
  subtitle: string;
  units: Units;
  show_stats: boolean;
  trim_start_m: number;
  trim_end_m: number;
}

export interface TrackForRender {
  geometry: StoredGeometry;
  distance_m: number;
  elevation_gain_m: number | null;
  started_at: Date | null;
}

const OSM_ATTRIBUTION = "Map data © OpenStreetMap contributors";
const DEM_ATTRIBUTION =
  "Contours produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved";

const CONTOURS_MAX_ZOOM = 13;
const GREEN_KINDS = new Set(["forest", "wood", "park", "nature_reserve", "national_park", "protected_area"]);
const RIVER_KINDS = new Set(["river", "canal"]);

export function pageSize(size: PosterSize, orientation: Orientation): { width: number; height: number } {
  return orientation === "portrait"
    ? { width: size.widthMm, height: size.heightMm }
    : { width: size.heightMm, height: size.widthMm };
}

/** All in millimetres. `k` scales style widths: 1 on a 50×70. */
export function layout(width: number, height: number) {
  const short = Math.min(width, height);
  const k = short / 500;
  const margin = 0.07 * short;
  const textHeight = Math.max(0.13 * height, 60 * k);
  return {
    k,
    margin,
    map: { x: margin, y: margin, w: width - 2 * margin, h: height - 2 * margin - textHeight },
    textTop: height - margin - textHeight,
    textHeight,
  };
}

export function buildPosterInput(
  poster: PosterSettings,
  tracks: TrackForRender[],
  opts: { watermark: boolean; sizeId?: string },
): PosterInput {
  const trimmed = tracks
    .map((t) => privacyTrim(decodeGeometry(t.geometry), poster.trim_start_m, poster.trim_end_m))
    .filter((t) => t.length > 0);
  if (trimmed.length === 0) throw new Error("Nothing left to draw after the privacy trim");

  return {
    style: getStyle(poster.style_id),
    size: getSize(opts.sizeId ?? poster.size_id),
    orientation: poster.orientation,
    title: poster.title,
    subtitle: poster.subtitle,
    stats: poster.show_stats ? statsLine(tracks, poster.units) : null,
    tracks: trimmed,
    watermark: opts.watermark,
  };
}

/**
 * "7 Jun 2026 · 42.2 km · 312 m up". Uses the full recorded distance, not
 * the trimmed one: a marathon stays 42.2 km with 200 m hidden at each end.
 */
export function statsLine(tracks: TrackForRender[], units: Units): string {
  const metres = tracks.reduce((s, t) => s + t.distance_m, 0);
  const gains = tracks.map((t) => t.elevation_gain_m);
  const gain = gains.every((g): g is number => g !== null) ? gains.reduce((a, b) => a + b, 0) : null;

  const parts: string[] = [];
  const dates = tracks.flatMap((t) => (t.started_at ? [t.started_at] : [])).sort((a, b) => a.getTime() - b.getTime());
  if (dates.length > 0) {
    const locale = units === "mi" ? "en-US" : "en-GB";
    const fmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
    const first = fmt.format(dates[0]);
    const last = fmt.format(dates[dates.length - 1]);
    parts.push(first === last ? first : `${first} – ${last}`);
  }
  if (units === "mi") {
    parts.push(`${(metres / 1609.344).toFixed(1)} mi`);
    if (gain !== null) parts.push(`${Math.round(gain * 3.28084).toLocaleString("en-US")} ft up`);
  } else {
    parts.push(`${(metres / 1000).toFixed(1)} km`);
    if (gain !== null) parts.push(`${gain.toLocaleString("en-GB")} m up`);
  }
  return parts.join(" · ");
}

export async function renderPosterSvg(input: PosterInput, sources: MapSources): Promise<string> {
  const { style } = input;
  const page = pageSize(input.size, input.orientation);
  const L = layout(page.width, page.height);
  const k = L.k;

  const view = fitToAspect(boundsOf(input.tracks), L.map.w / L.map.h, 0.08);
  const z = tileZoomFor(view);
  const features = await loadMap(style, view, z, sources);

  const sx = (wx: number) => L.map.x + ((wx - view.minX) / (view.maxX - view.minX)) * L.map.w;
  const sy = (wy: number) => L.map.y + ((wy - view.minY) / (view.maxY - view.minY)) * L.map.h;
  const r2 = (n: number) => Math.round(n * 100) / 100;

  const pathOf = (list: MapFeature[], close: boolean): string => {
    let d = "";
    for (const f of list)
      for (const ring of f.rings) {
        if (ring.length < 4 || !intersects(ring, view)) continue;
        d += `M${r2(sx(ring[0]!))} ${r2(sy(ring[1]!))}`;
        for (let i = 2; i < ring.length; i += 2) d += `L${r2(sx(ring[i]!))} ${r2(sy(ring[i + 1]!))}`;
        if (close) d += "Z";
      }
    return d;
  };
  const stroke = (d: string, colour: string, width: number) =>
    d ? `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${r2(width * k)}" stroke-linecap="round" stroke-linejoin="round"/>` : "";
  // Tile polygons keep MVT winding (outer clockwise, holes anticlockwise), so
  // nonzero gives correct holes and tile buffers that overlap do not cancel out.
  const fill = (d: string, colour: string) => (d ? `<path d="${d}" fill="${colour}" fill-rule="nonzero"/>` : "");

  const out: string[] = [];
  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${page.width}mm" height="${page.height}mm" viewBox="0 0 ${page.width} ${page.height}">`,
    `<defs><clipPath id="map"><rect x="${L.map.x}" y="${L.map.y}" width="${L.map.w}" height="${L.map.h}"/></clipPath></defs>`,
    `<rect width="${page.width}" height="${page.height}" fill="${style.paper}"/>`,
    `<g clip-path="url(#map)">`,
  );

  const by = (layer: string, test: (f: MapFeature) => boolean = () => true) =>
    features.filter((f) => f.layer === layer && test(f));

  if (style.land) out.push(fill(pathOf(by("landuse", (f) => f.type === "polygon" && GREEN_KINDS.has(f.kind)), true), style.land));
  if (style.water) {
    out.push(fill(pathOf(by("water", (f) => f.type === "polygon"), true), style.water));
    out.push(stroke(pathOf(by("water", (f) => f.type === "line" && RIVER_KINDS.has(f.kind)), false), style.water, 0.35));
  }
  if (style.contours) {
    const { minor, index } = style.contours;
    out.push(stroke(pathOf(by("contours", (f) => f.kind !== "index"), false), minor.colour, minor.width));
    out.push(stroke(pathOf(by("contours", (f) => f.kind === "index"), false), index.colour, index.width));
  }
  for (const kind of ROAD_KINDS) {
    const s = style.roads[kind];
    if (s) out.push(stroke(pathOf(by("roads", (f) => f.type === "line" && f.kind === kind), false), s.colour, s.width));
  }

  const trackPath = input.tracks
    .flat()
    .map((seg) =>
      seg
        .map((p, i) => {
          const [x, y] = toWorld(p.lon, p.lat);
          return `${i === 0 ? "M" : "L"}${r2(sx(x))} ${r2(sy(y))}`;
        })
        .join(""),
    )
    .join("");
  if (style.track.casing) out.push(stroke(trackPath, style.track.casing.colour, style.track.casing.width));
  out.push(stroke(trackPath, style.track.colour, style.track.width));

  if (style.endpoints === "dots") {
    const r = r2(style.track.width * 1.6 * k);
    for (const track of input.tracks) {
      const first = track[0]![0]!;
      const lastSeg = track[track.length - 1]!;
      const last = lastSeg[lastSeg.length - 1]!;
      for (const p of [first, last]) {
        const [x, y] = toWorld(p.lon, p.lat);
        out.push(`<circle cx="${r2(sx(x))}" cy="${r2(sy(y))}" r="${r}" fill="${style.track.colour}"/>`);
      }
    }
  }
  out.push(`</g>`);

  // Text block under the map.
  const t = style.text;
  const cx = r2(page.width / 2);
  const maxTextWidth = L.map.w;
  const title = t.titleUpper ? input.title.toUpperCase() : input.title;
  const titleSize = fitFontSize(title, maxTextWidth, 0.05 * page.width, t.titleUpper ? 0.68 : 0.6);
  const textAt = (y: number, size: number, family: string, bold: boolean, spacing: number, content: string) =>
    content
      ? `<text x="${cx}" y="${r2(y)}" text-anchor="middle" font-family="${family}" font-size="${r2(size)}"${bold ? ' font-weight="bold"' : ""}${spacing ? ` letter-spacing="${r2(size * spacing)}"` : ""} fill="${t.colour}">${escapeXml(content)}</text>`
      : "";

  out.push(
    textAt(L.textTop + L.textHeight * 0.42, titleSize, FONT_FAMILIES[t.titleFont], t.titleBold, t.titleUpper ? 0.08 : 0, title),
    textAt(L.textTop + L.textHeight * 0.64, fitFontSize(input.subtitle, maxTextWidth, 0.022 * page.width, 0.55), FONT_FAMILIES[t.bodyFont], false, 0, input.subtitle),
    textAt(L.textTop + L.textHeight * 0.82, 0.016 * page.width, FONT_FAMILIES[t.bodyFont], false, 0.04, input.stats ?? ""),
  );

  // Required by the OpenStreetMap (ODbL) and Copernicus DEM licences. Do not remove or shorten.
  const attribution = style.contours ? `${OSM_ATTRIBUTION} · ${DEM_ATTRIBUTION}` : OSM_ATTRIBUTION;
  const attrSize = Math.max(1.6, 1.8 * k);
  out.push(
    `<text x="${r2(page.width - L.margin)}" y="${r2(page.height - L.margin * 0.45)}" text-anchor="end" font-family="${FONT_FAMILIES.sans}" font-size="${r2(attrSize)}" fill="${t.colour}" opacity="0.6"${style.contours ? ` textLength="${r2(L.map.w)}" lengthAdjust="spacingAndGlyphs"` : ""}>${escapeXml(attribution)}</text>`,
  );

  if (input.watermark) out.push(watermark(page.width, page.height, t.colour));
  out.push(`</svg>`);
  return out.filter(Boolean).join("\n");
}

async function loadMap(style: PosterStyle, view: Box, z: number, sources: MapSources): Promise<MapFeature[]> {
  const layers = new Set<string>();
  if (style.water) layers.add("water");
  if (style.land) layers.add("landuse");
  if (Object.keys(style.roads).length > 0) layers.add("roads");

  const [basemap, contours] = await Promise.all([
    layers.size > 0 ? loadFeatures(sources.basemapUrl, view, z, layers) : Promise.resolve([]),
    style.contours
      ? loadFeatures(sources.contoursUrl, view, Math.min(z, CONTOURS_MAX_ZOOM), new Set(["contours"]))
      : Promise.resolve([]),
  ]);
  return [...basemap, ...contours];
}

function intersects(ring: number[], view: Box): boolean {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let i = 0; i < ring.length; i += 2) {
    const x = ring[i]!, y = ring[i + 1]!;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return maxX >= view.minX && minX <= view.maxX && maxY >= view.minY && minY <= view.maxY;
}

/** Shrinks the font until the text fits on one line. `charWidth` is average glyph width in ems. */
function fitFontSize(text: string, maxWidth: number, preferred: number, charWidth: number): number {
  if (!text) return preferred;
  const estimated = text.length * charWidth * preferred;
  return estimated <= maxWidth ? preferred : maxWidth / (text.length * charWidth);
}

function watermark(width: number, height: number, colour: string): string {
  const step = 0.2 * Math.min(width, height);
  const size = step * 0.12;
  const lines: string[] = [
    `<g opacity="0.22" fill="${colour}" font-family="${FONT_FAMILIES.sans}" font-size="${size.toFixed(2)}" transform="rotate(-30 ${width / 2} ${height / 2})">`,
  ];
  for (let y = -height; y < height * 2; y += step)
    for (let x = -width; x < width * 2; x += step * 2.2)
      lines.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}">PREVIEW · ridgewick.app</text>`);
  lines.push("</g>");
  return lines.join("\n");
}

function escapeXml(s: string): string {
  return s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]!);
}
