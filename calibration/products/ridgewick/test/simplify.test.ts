import { describe, expect, it } from "vitest";
import type { TrackPoint } from "../src/track/parse.js";
import {
  distanceMetres,
  elevationGain,
  privacyTrim,
  segmentLength,
  simplifyToBudget,
  totalLength,
} from "../src/track/simplify.js";

const METRES_PER_DEG_LAT = 111_195.08;

/** A straight line due north from (47.0, 11.0), one point every `step` metres. */
function northLine(lengthM: number, step = 10, lat0 = 47): TrackPoint[] {
  const points: TrackPoint[] = [];
  for (let d = 0; d <= lengthM; d += step) points.push({ lat: lat0 + d / METRES_PER_DEG_LAT, lon: 11 });
  return points;
}

describe("distanceMetres", () => {
  it("measures one degree of latitude", () => {
    expect(distanceMetres({ lat: 0, lon: 0 }, { lat: 1, lon: 0 })).toBeCloseTo(METRES_PER_DEG_LAT, -1);
  });
});

describe("privacyTrim", () => {
  it("removes the requested distance from both ends", () => {
    const trimmed = privacyTrim([northLine(1000)], 200, 200);
    expect(trimmed).toHaveLength(1);
    expect(segmentLength(trimmed[0]!)).toBeCloseTo(600, 0);
    expect(distanceMetres(northLine(1000)[0]!, trimmed[0]![0]!)).toBeCloseTo(200, 0);
  });

  it("cuts between recorded points, not at the next one", () => {
    const trimmed = privacyTrim([northLine(1000, 75)], 100, 0);
    expect(distanceMetres(northLine(1000, 75)[0]!, trimmed[0]![0]!)).toBeCloseTo(100, 0);
  });

  it("drops a first segment shorter than the trim and carries on into the next", () => {
    const first = northLine(150);
    const second = northLine(1000, 10, 47.05);
    const trimmed = privacyTrim([first, second], 200, 0);
    expect(trimmed).toHaveLength(1);
    expect(segmentLength(trimmed[0]!)).toBeCloseTo(950, 0);
  });

  it("leaves the track alone with a zero trim", () => {
    const line = northLine(500);
    expect(privacyTrim([line], 0, 0)).toEqual([line]);
  });

  it("returns nothing when the trim is longer than the track", () => {
    expect(privacyTrim([northLine(300)], 200, 200)).toEqual([]);
  });
});

describe("simplifyToBudget", () => {
  // A 5 km line with ±3 m of GPS wobble every point.
  const noisy: TrackPoint[] = northLine(5000, 1).map((p, i) => ({ ...p, lon: p.lon + ((i % 2 ? 3 : -3) / 75_800) }));

  it("gets under the point budget", () => {
    const { segments } = simplifyToBudget([noisy], 1000);
    expect(segments[0]!.length).toBeLessThanOrEqual(1000);
  });

  it("keeps both ends and the overall length", () => {
    const { segments } = simplifyToBudget([noisy], 1000);
    expect(segments[0]![0]).toEqual(noisy[0]);
    expect(segments[0]!.at(-1)).toEqual(noisy.at(-1));
    expect(totalLength(segments)).toBeGreaterThan(4990);
  });

  it("returns tracks already under budget unchanged", () => {
    const line = northLine(1000);
    expect(simplifyToBudget([line], 20_000)).toEqual({ segments: [line], toleranceM: 0 });
  });
});

describe("elevationGain", () => {
  it("ignores barometer noise on the flat", () => {
    const flat = northLine(2000).map((p, i) => ({ ...p, ele: 500 + (i % 2 ? 1.5 : -1.5) }));
    expect(elevationGain([flat])).toBe(0);
  });

  it("counts a steady climb", () => {
    const climb = northLine(1000).map((p, i) => ({ ...p, ele: 500 + i + (i % 2 ? 1.5 : -1.5) }));
    const gain = elevationGain([climb])!;
    expect(gain).toBeGreaterThan(90);
    expect(gain).toBeLessThanOrEqual(104);
  });

  it("is null when the file has no elevation", () => {
    expect(elevationGain([northLine(1000)])).toBeNull();
  });
});
