import type { TrackPoint } from "../track/parse.js";
import { distanceMetres } from "../track/simplify.js";

/**
 * "World" coordinates: Web Mercator scaled to 0..1 on both axes, y growing
 * southwards, the same space vector tiles use. Poster geometry is computed
 * here and only converted to millimetres at the last step.
 */
export interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

const MAX_LAT = 85.0511;

export function toWorld(lon: number, lat: number): [number, number] {
  const s = Math.sin((Math.max(-MAX_LAT, Math.min(MAX_LAT, lat)) * Math.PI) / 180);
  return [(lon + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)];
}

export function fromWorld(x: number, y: number): { lon: number; lat: number } {
  const n = Math.PI * (1 - 2 * y);
  return { lon: x * 360 - 180, lat: (180 / Math.PI) * Math.atan(Math.sinh(n)) };
}

export function boundsOf(tracks: TrackPoint[][][]): Box {
  const box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const track of tracks)
    for (const seg of track)
      for (const p of seg) {
        const [x, y] = toWorld(p.lon, p.lat);
        if (x < box.minX) box.minX = x;
        if (x > box.maxX) box.maxX = x;
        if (y < box.minY) box.minY = y;
        if (y > box.maxY) box.maxY = y;
      }
  if (!Number.isFinite(box.minX)) throw new Error("boundsOf: no points");
  return box;
}

/** Longest side of the box on the ground, in km. This is what "300 km across" means. */
export function extentKm(box: Box): number {
  const nw = fromWorld(box.minX, box.minY);
  const se = fromWorld(box.maxX, box.maxY);
  const midLat = (nw.lat + se.lat) / 2;
  const width = distanceMetres({ lat: midLat, lon: nw.lon }, { lat: midLat, lon: se.lon });
  const height = distanceMetres({ lat: nw.lat, lon: nw.lon }, { lat: se.lat, lon: nw.lon });
  return Math.max(width, height) / 1000;
}

/**
 * We project onto one flat sheet, so a track that steps across 180° would
 * be drawn the long way round the planet. Rejected at upload.
 */
export function crossesAntimeridian(segments: TrackPoint[][]): boolean {
  for (const seg of segments) for (let i = 1; i < seg.length; i++) if (Math.abs(seg[i]!.lon - seg[i - 1]!.lon) > 180) return true;
  return false;
}

/**
 * Pads the box by `pad` (a fraction of its size) on every side, then widens
 * the short side so the box has the map area's aspect ratio (width / height).
 * The track is always centred.
 */
export function fitToAspect(box: Box, aspect: number, pad: number): Box {
  const cx = (box.minX + box.maxX) / 2;
  const cy = (box.minY + box.maxY) / 2;
  // A track that runs exactly north–south has zero width; give it some.
  const minSide = 1e-6;
  let w = Math.max(box.maxX - box.minX, minSide) * (1 + 2 * pad);
  let h = Math.max(box.maxY - box.minY, minSide) * (1 + 2 * pad);
  if (w / h < aspect) w = h * aspect;
  else h = w / aspect;
  return { minX: cx - w / 2, minY: cy - h / 2, maxX: cx + w / 2, maxY: cy + h / 2 };
}

/**
 * Detail is chosen from the area on the map, not from the paper size: the
 * same track shows the same roads on a 30×40 and a 70×100. DETAIL_PX is the
 * width, in tile pixels, we aim to fetch across the map area.
 */
export const DETAIL_PX = 3000;
export const MAX_TILES = 96;
export const MIN_ZOOM = 8;
export const MAX_ZOOM = 15;

export function tileZoomFor(view: Box): number {
  const w = view.maxX - view.minX;
  let z = Math.floor(Math.log2(DETAIL_PX / (256 * w)));
  z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));
  while (z > MIN_ZOOM && tilesCovering(view, z).length > MAX_TILES) z--;
  return z;
}

export function tilesCovering(box: Box, z: number): Array<{ z: number; x: number; y: number }> {
  const n = 2 ** z;
  const clampTile = (v: number) => Math.max(0, Math.min(n - 1, Math.floor(v * n)));
  const x0 = clampTile(box.minX);
  const x1 = clampTile(box.maxX);
  const y0 = clampTile(box.minY);
  const y1 = clampTile(box.maxY);
  const tiles = [];
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) tiles.push({ z, x, y });
  return tiles;
}
