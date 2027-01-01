import { XMLParser } from "fast-xml-parser";
// @ts-expect-error fit-file-parser publishes no types
import FitParserModule from "fit-file-parser";
import { distanceMetres } from "./simplify.js";

// fit-file-parser is CommonJS with a default export; under NodeNext the
// class is on .default when imported from ESM.
const FitParser = ((FitParserModule as unknown as { default?: unknown }).default ?? FitParserModule) as new (
  options: Record<string, unknown>,
) => { parse(content: Buffer, cb: (err: unknown, data: FitData) => void): void };

interface FitData {
  records?: Array<{
    position_lat?: number;
    position_long?: number;
    altitude?: number;
    enhanced_altitude?: number;
    timestamp?: string | Date;
  }>;
  sessions?: Array<{ sport?: string }>;
}

export type TrackFormat = "gpx" | "tcx" | "fit";
export type Sport = "run" | "ride" | "hike";

export interface TrackPoint {
  lat: number;
  lon: number;
  /** Metres above sea level, as the device recorded it. */
  ele?: number;
  /** Milliseconds since the epoch. Only used for the start date; not stored. */
  time?: number;
}

export interface ParsedTrack {
  format: TrackFormat;
  name?: string;
  sport?: Sport;
  startedAt?: Date;
  /** Separate pieces of the recording. Gaps between segments are not drawn. */
  segments: TrackPoint[][];
}

export class TrackParseError extends Error {
  constructor(
    public readonly code: "unsupported_format" | "unreadable" | "no_gps_points",
    message: string,
  ) {
    super(message);
    this.name = "TrackParseError";
  }
}

/** Two consecutive points further apart than this are a GPS dropout or a train ride, not a line to draw. */
export const MAX_GAP_METRES = 2000;

export function detectFormat(buf: Buffer): TrackFormat {
  // FIT: header size byte, then ".FIT" at bytes 8-11.
  if (buf.length >= 12 && buf.toString("ascii", 8, 12) === ".FIT") return "fit";

  const head = buf.subarray(0, 4096).toString("utf8").replace(/^\uFEFF/, "");
  if (/<(\w+:)?gpx[\s>]/.test(head)) return "gpx";
  if (/<(\w+:)?TrainingCenterDatabase[\s>]/.test(head)) return "tcx";
  if (/<kml[\s>]/i.test(head)) {
    throw new TrackParseError("unsupported_format", "KML files are not supported. Export the activity as GPX instead.");
  }
  if (/^\s*[{[]/.test(head)) {
    throw new TrackParseError("unsupported_format", "GeoJSON is not supported. Export the activity as GPX instead.");
  }
  throw new TrackParseError("unsupported_format", "This does not look like a GPX, TCX or FIT file.");
}

export async function parseTrack(buf: Buffer): Promise<ParsedTrack> {
  const format = detectFormat(buf);
  const track = format === "fit" ? await parseFit(buf) : format === "gpx" ? parseGpx(buf) : parseTcx(buf);

  track.startedAt ??= firstTime(track.segments);
  track.segments = cleanSegments(track.segments);
  if (track.segments.length === 0) {
    throw new TrackParseError(
      "no_gps_points",
      "The file has no GPS positions. Indoor, treadmill and trainer recordings cannot be drawn.",
    );
  }
  return track;
}

/**
 * Drops impossible points and the (0, 0) positions some watches write before
 * they have a fix, removes repeated points, and splits a segment wherever two
 * points are more than MAX_GAP_METRES apart.
 */
export function cleanSegments(segments: TrackPoint[][]): TrackPoint[][] {
  const out: TrackPoint[][] = [];
  for (const seg of segments) {
    let current: TrackPoint[] = [];
    for (const p of seg) {
      if (!Number.isFinite(p.lat) || !Number.isFinite(p.lon)) continue;
      if (Math.abs(p.lat) > 90 || Math.abs(p.lon) > 180) continue;
      if (Math.abs(p.lat) < 1e-6 && Math.abs(p.lon) < 1e-6) continue;

      const prev = current[current.length - 1];
      if (prev && prev.lat === p.lat && prev.lon === p.lon) continue;
      if (prev && distanceMetres(prev, p) > MAX_GAP_METRES) {
        if (current.length >= 2) out.push(current);
        current = [];
      }
      current.push(p);
    }
    if (current.length >= 2) out.push(current);
  }
  return out;
}

const ARRAY_TAGS = new Set(["trk", "trkseg", "trkpt", "rte", "rtept", "Activity", "Lap", "Track", "Trackpoint", "Course"]);

function parseXml(buf: Buffer): Record<string, any> {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    removeNSPrefix: true,
    parseTagValue: false,
    isArray: (name) => ARRAY_TAGS.has(name),
  });
  try {
    return parser.parse(buf.toString("utf8").replace(/^\uFEFF/, ""));
  } catch {
    throw new TrackParseError("unreadable", "The file could not be read. It may be cut off or damaged.");
  }
}

function parseGpx(buf: Buffer): ParsedTrack {
  const gpx = parseXml(buf).gpx;
  if (!gpx) throw new TrackParseError("unreadable", "The GPX file has no <gpx> element.");

  const segments: TrackPoint[][] = [];
  let name = text(gpx.metadata?.name);
  let sport: string | undefined;

  for (const trk of gpx.trk ?? []) {
    name ??= text(trk.name);
    sport ??= text(trk.type);
    for (const seg of trk.trkseg ?? []) segments.push((seg.trkpt ?? []).map(gpxPoint));
  }
  // Planned routes exported from route planners come as <rte>, not <trk>.
  if (segments.length === 0) {
    for (const rte of gpx.rte ?? []) {
      name ??= text(rte.name);
      segments.push((rte.rtept ?? []).map(gpxPoint));
    }
  }
  return { format: "gpx", name, sport: normaliseSport(sport), segments };
}

function gpxPoint(p: any): TrackPoint {
  return { lat: Number(p["@_lat"]), lon: Number(p["@_lon"]), ele: optNumber(p.ele), time: optTime(p.time) };
}

function parseTcx(buf: Buffer): ParsedTrack {
  const db = parseXml(buf).TrainingCenterDatabase;
  if (!db) throw new TrackParseError("unreadable", "The TCX file has no TrainingCenterDatabase element.");

  const segments: TrackPoint[][] = [];
  let name: string | undefined;
  let sport: string | undefined;

  // Laps are split points, not pauses, so all laps of one activity become one segment.
  for (const activity of db.Activities?.Activity ?? []) {
    sport ??= activity["@_Sport"];
    const points: TrackPoint[] = [];
    for (const lap of activity.Lap ?? []) for (const trk of lap.Track ?? []) points.push(...tcxPoints(trk));
    segments.push(points);
  }
  for (const course of db.Courses?.Course ?? []) {
    name ??= text(course.Name);
    for (const trk of course.Track ?? []) segments.push(tcxPoints(trk));
  }
  return { format: "tcx", name, sport: normaliseSport(sport), segments };
}

function tcxPoints(trk: any): TrackPoint[] {
  return (trk.Trackpoint ?? [])
    .filter((tp: any) => tp.Position)
    .map((tp: any) => ({
      lat: Number(tp.Position.LatitudeDegrees),
      lon: Number(tp.Position.LongitudeDegrees),
      ele: optNumber(tp.AltitudeMeters),
      time: optTime(tp.Time),
    }));
}

function parseFit(buf: Buffer): Promise<ParsedTrack> {
  const parser = new FitParser({
    force: true,
    mode: "list",
    lengthUnit: "m",
    speedUnit: "m/s",
    elapsedRecordField: false,
  });
  return new Promise((resolve, reject) => {
    parser.parse(buf, (err, data) => {
      if (err || !data) {
        reject(new TrackParseError("unreadable", "The FIT file could not be read. It may be cut off or damaged."));
        return;
      }
      const points: TrackPoint[] = (data.records ?? [])
        .filter((r) => typeof r.position_lat === "number" && typeof r.position_long === "number")
        .map((r) => ({
          lat: r.position_lat!,
          lon: r.position_long!,
          ele: r.enhanced_altitude ?? r.altitude,
          time: r.timestamp ? new Date(r.timestamp).getTime() : undefined,
        }));
      resolve({ format: "fit", sport: normaliseSport(data.sessions?.[0]?.sport), segments: [points] });
    });
  });
}

const SPORTS: Record<string, Sport> = {
  run: "run",
  running: "run",
  trail_running: "run",
  ride: "ride",
  biking: "ride",
  cycling: "ride",
  road_biking: "ride",
  mountain_biking: "ride",
  gravel_cycling: "ride",
  hike: "hike",
  hiking: "hike",
  walking: "hike",
};

function normaliseSport(value: string | undefined): Sport | undefined {
  return value ? SPORTS[value.trim().toLowerCase().replace(/[\s-]+/g, "_")] : undefined;
}

function text(value: unknown): string | undefined {
  if (typeof value === "string") return value.trim() || undefined;
  if (value && typeof value === "object" && "#text" in value) return text((value as { "#text": unknown })["#text"]);
  return undefined;
}

function optNumber(value: unknown): number | undefined {
  const n = Number(text(value));
  return text(value) !== undefined && Number.isFinite(n) ? n : undefined;
}

function optTime(value: unknown): number | undefined {
  const s = text(value);
  if (!s) return undefined;
  const t = Date.parse(s);
  return Number.isNaN(t) ? undefined : t;
}

function firstTime(segments: TrackPoint[][]): Date | undefined {
  for (const seg of segments) for (const p of seg) if (p.time !== undefined) return new Date(p.time);
  return undefined;
}

/**
 * What goes in tracks.geometry: [lon, lat, ele] per point, six decimals
 * (about 10 cm), whole metres. Timestamps are deliberately not stored.
 */
export type StoredGeometry = [number, number, number | null][][];

export function encodeGeometry(segments: TrackPoint[][]): StoredGeometry {
  const r6 = (n: number) => Math.round(n * 1e6) / 1e6;
  return segments.map((s) => s.map((p) => [r6(p.lon), r6(p.lat), p.ele === undefined ? null : Math.round(p.ele)]));
}

export function decodeGeometry(geometry: StoredGeometry): TrackPoint[][] {
  return geometry.map((s) => s.map(([lon, lat, ele]) => ({ lon, lat, ele: ele ?? undefined })));
}
