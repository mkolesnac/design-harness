import type { TrackPoint } from "./parse.js";

const EARTH_RADIUS_M = 6_371_008.8;
const DEG = Math.PI / 180;

type LatLon = Pick<TrackPoint, "lat" | "lon">;

export function distanceMetres(a: LatLon, b: LatLon): number {
  const dLat = (b.lat - a.lat) * DEG;
  const dLon = (b.lon - a.lon) * DEG;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * DEG) * Math.cos(b.lat * DEG) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function segmentLength(seg: TrackPoint[]): number {
  let total = 0;
  for (let i = 1; i < seg.length; i++) total += distanceMetres(seg[i - 1]!, seg[i]!);
  return total;
}

/** Sum of the segments. Gaps between segments are not counted. */
export function totalLength(segments: TrackPoint[][]): number {
  return segments.reduce((sum, s) => sum + segmentLength(s), 0);
}

/**
 * Elevation gain with a 4 m hysteresis so barometer noise on flat ground does
 * not add up. It comes out lower than most watches report; see
 * docs/support.md ("numbers differ from my watch").
 */
export function elevationGain(segments: TrackPoint[][], thresholdM = 4): number | null {
  let gain = 0;
  let sawElevation = false;
  for (const seg of segments) {
    let ref: number | undefined;
    for (const p of seg) {
      if (p.ele === undefined) continue;
      sawElevation = true;
      if (ref === undefined) {
        ref = p.ele;
      } else if (p.ele - ref >= thresholdM) {
        gain += p.ele - ref;
        ref = p.ele;
      } else if (ref - p.ele >= thresholdM) {
        ref = p.ele;
      }
    }
  }
  return sawElevation ? Math.round(gain) : null;
}

/**
 * Removes the first `startM` metres and the last `endM` metres of the
 * recording, so a poster does not show exactly where someone's door is.
 * If the first segment is shorter than the trim, it goes entirely and the
 * rest comes off the next one. The cut is interpolated, so the line ends at
 * the trim distance and not at the next recorded point.
 */
export function privacyTrim(segments: TrackPoint[][], startM: number, endM: number): TrackPoint[][] {
  let out = segments.map((s) => s.slice());
  if (startM > 0) out = trimFromStart(out, startM);
  if (endM > 0) out = reverseAll(trimFromStart(reverseAll(out), endM));
  return out.filter((s) => s.length >= 2);
}

function trimFromStart(segments: TrackPoint[][], metres: number): TrackPoint[][] {
  const out = [...segments];
  let remaining = metres;
  while (out.length > 0 && remaining > 0) {
    const seg = out[0]!;
    for (let i = 1; i < seg.length; i++) {
      const d = distanceMetres(seg[i - 1]!, seg[i]!);
      if (d >= remaining) {
        const cut = interpolate(seg[i - 1]!, seg[i]!, d === 0 ? 0 : remaining / d);
        out[0] = [cut, ...seg.slice(i)];
        remaining = 0;
        break;
      }
      remaining -= d;
    }
    if (remaining > 0) out.shift();
  }
  return out;
}

function interpolate(a: TrackPoint, b: TrackPoint, f: number): TrackPoint {
  return {
    lat: a.lat + (b.lat - a.lat) * f,
    lon: a.lon + (b.lon - a.lon) * f,
    ele: a.ele !== undefined && b.ele !== undefined ? a.ele + (b.ele - a.ele) * f : undefined,
  };
}

function reverseAll(segments: TrackPoint[][]): TrackPoint[][] {
  return segments
    .slice()
    .reverse()
    .map((s) => s.slice().reverse());
}

/**
 * Douglas–Peucker with the tolerance in metres, on a local equirectangular
 * projection (good enough at the 300 km the poster allows). Iterative, so a
 * 24-hour recording does not blow the stack.
 */
export function simplifySegment(seg: TrackPoint[], toleranceM: number): TrackPoint[] {
  const n = seg.length;
  if (n <= 2 || toleranceM <= 0) return seg;

  const lat0 = seg.reduce((s, p) => s + p.lat, 0) / n;
  const kx = Math.cos(lat0 * DEG) * EARTH_RADIUS_M * DEG;
  const ky = EARTH_RADIUS_M * DEG;
  const xs = seg.map((p) => p.lon * kx);
  const ys = seg.map((p) => p.lat * ky);

  const keep = new Uint8Array(n);
  keep[0] = 1;
  keep[n - 1] = 1;
  const tol2 = toleranceM * toleranceM;
  const stack: Array<[number, number]> = [[0, n - 1]];

  while (stack.length > 0) {
    const [a, b] = stack.pop()!;
    let maxD = 0;
    let index = -1;
    for (let i = a + 1; i < b; i++) {
      const d = pointToSegment2(xs[i]!, ys[i]!, xs[a]!, ys[a]!, xs[b]!, ys[b]!);
      if (d > maxD) {
        maxD = d;
        index = i;
      }
    }
    if (index !== -1 && maxD > tol2) {
      keep[index] = 1;
      stack.push([a, index], [index, b]);
    }
  }
  return seg.filter((_, i) => keep[i] === 1);
}

function pointToSegment2(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  const ex = px - (ax + t * dx);
  const ey = py - (ay + t * dy);
  return ex * ex + ey * ey;
}

const countPoints = (segments: TrackPoint[][]) => segments.reduce((n, s) => n + s.length, 0);

/** Above this we would rather draw more points than visibly cut corners. */
const MAX_TOLERANCE_M = 50;

/**
 * Finds (by bisection) the smallest tolerance that brings the track under
 * `maxPoints`. Tracks already under budget are returned as they are.
 */
export function simplifyToBudget(
  segments: TrackPoint[][],
  maxPoints: number,
): { segments: TrackPoint[][]; toleranceM: number } {
  if (countPoints(segments) <= maxPoints) return { segments, toleranceM: 0 };

  let lo = 0;
  let hi = MAX_TOLERANCE_M;
  let best = segments.map((s) => simplifySegment(s, hi));
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    const candidate = segments.map((s) => simplifySegment(s, mid));
    if (countPoints(candidate) <= maxPoints) {
      best = candidate;
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return { segments: best, toleranceM: hi };
}
