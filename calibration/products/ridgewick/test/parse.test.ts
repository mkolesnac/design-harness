import { describe, expect, it } from "vitest";
import { decodeGeometry, detectFormat, encodeGeometry, parseTrack, TrackParseError } from "../src/track/parse.js";

const trkpts = (n: number, lat0: number, lon0: number, step = 0.0005) =>
  Array.from(
    { length: n },
    (_, i) => `<trkpt lat="${(lat0 + i * step).toFixed(6)}" lon="${lon0}"><ele>${600 + i}</ele><time>2026-06-07T07:${String(i % 60).padStart(2, "0")}:00Z</time></trkpt>`,
  ).join("");

const gpx = (inner: string) =>
  Buffer.from(
    `\uFEFF<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="test" xmlns="http://www.topografix.com/GPX/1/1">
  <trk><name>Morning run</name><type>running</type>${inner}</trk>
</gpx>`,
  );

const tcx = Buffer.from(`<?xml version="1.0" encoding="UTF-8"?>
<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2">
  <Activities><Activity Sport="Biking">
    <Lap><Track>
      <Trackpoint><Time>2026-05-01T06:00:00Z</Time><Position><LatitudeDegrees>46.5</LatitudeDegrees><LongitudeDegrees>8.0</LongitudeDegrees></Position><AltitudeMeters>1200</AltitudeMeters></Trackpoint>
      <Trackpoint><Time>2026-05-01T06:01:00Z</Time><Position><LatitudeDegrees>46.502</LatitudeDegrees><LongitudeDegrees>8.0</LongitudeDegrees></Position></Trackpoint>
    </Track></Lap>
    <Lap><Track>
      <Trackpoint><Time>2026-05-01T06:02:00Z</Time></Trackpoint>
      <Trackpoint><Time>2026-05-01T06:03:00Z</Time><Position><LatitudeDegrees>46.504</LatitudeDegrees><LongitudeDegrees>8.0</LongitudeDegrees></Position></Trackpoint>
    </Track></Lap>
  </Activity></Activities>
</TrainingCenterDatabase>`);

describe("detectFormat", () => {
  it("recognises FIT by its header", () => {
    const header = Buffer.alloc(14);
    header[0] = 14;
    header.write(".FIT", 8, "ascii");
    expect(detectFormat(header)).toBe("fit");
  });

  it("recognises GPX with a byte order mark", () => {
    expect(detectFormat(gpx(""))).toBe("gpx");
  });

  it("turns KML away with a useful message", () => {
    const kml = Buffer.from('<?xml version="1.0"?><kml xmlns="http://www.opengis.net/kml/2.2"></kml>');
    expect(() => detectFormat(kml)).toThrow(/KML files are not supported/);
  });
});

describe("parseTrack", () => {
  it("reads name, sport, points, elevation and start time from GPX", async () => {
    const track = await parseTrack(gpx(`<trkseg>${trkpts(20, 47, 11)}</trkseg>`));
    expect(track.format).toBe("gpx");
    expect(track.name).toBe("Morning run");
    expect(track.sport).toBe("run");
    expect(track.segments).toHaveLength(1);
    expect(track.segments[0]).toHaveLength(20);
    expect(track.segments[0]![0]!.ele).toBe(600);
    expect(track.startedAt?.toISOString()).toBe("2026-06-07T07:00:00.000Z");
  });

  it("drops the (0, 0) points watches write before they have a fix", async () => {
    const track = await parseTrack(gpx(`<trkseg><trkpt lat="0" lon="0"></trkpt>${trkpts(5, 47, 11)}</trkseg>`));
    expect(track.segments[0]).toHaveLength(5);
  });

  it("splits a segment where the recording jumps more than 2 km", async () => {
    const track = await parseTrack(gpx(`<trkseg>${trkpts(5, 47, 11)}${trkpts(5, 47.1, 11)}</trkseg>`));
    expect(track.segments).toHaveLength(2);
  });

  it("joins TCX laps into one segment and skips points without a position", async () => {
    const track = await parseTrack(tcx);
    expect(track.format).toBe("tcx");
    expect(track.sport).toBe("ride");
    expect(track.segments).toHaveLength(1);
    expect(track.segments[0]).toHaveLength(3);
  });

  it("reads planned routes exported as <rte>", async () => {
    const buf = Buffer.from(
      `<gpx version="1.1"><rte><name>Loop</name><rtept lat="47.0" lon="11.0"/><rtept lat="47.01" lon="11.0"/></rte></gpx>`,
    );
    const track = await parseTrack(buf);
    expect(track.name).toBe("Loop");
    expect(track.segments[0]).toHaveLength(2);
  });

  it("says so when there are no GPS positions", async () => {
    const err = await parseTrack(gpx("<trkseg></trkseg>")).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(TrackParseError);
    expect((err as TrackParseError).code).toBe("no_gps_points");
  });
});

describe("stored geometry", () => {
  it("round-trips without timestamps", async () => {
    const track = await parseTrack(gpx(`<trkseg>${trkpts(3, 47, 11)}</trkseg>`));
    const back = decodeGeometry(encodeGeometry(track.segments));
    expect(back[0]![0]).toEqual({ lat: 47, lon: 11, ele: 600 });
  });
});
