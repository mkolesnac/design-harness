/**
 * Poster styles. Widths are millimetres on a 50×70 cm poster and scale with
 * the short side of the paper (see layout() in poster.ts).
 *
 * Rules, because posters that have been sold must re-render the same:
 *  - Never change the values of a style that has shipped. Add a new id.
 *  - Never delete a style. Set `retired` so it leaves the picker but old
 *    posters and re-downloads still work.
 *  - Polygons are never stroked: tiles are drawn one by one and a stroke
 *    would show every tile edge.
 * The checklist for adding a style is in docs/rendering.md.
 */

export const ROAD_KINDS = ["path", "minor_road", "major_road", "highway"] as const; // drawn in this order
export type RoadKind = (typeof ROAD_KINDS)[number];

export const FONT_FAMILIES = {
  sans: "IBM Plex Sans",
  serif: "Source Serif 4",
  mono: "IBM Plex Mono",
} as const;
export type FontId = keyof typeof FONT_FAMILIES;

/** Files in assets/fonts, all under the SIL Open Font License. */
export const FONT_FILES = [
  { file: "IBMPlexSans-Regular.ttf", family: "IBM Plex Sans", bold: false },
  { file: "IBMPlexSans-SemiBold.ttf", family: "IBM Plex Sans", bold: true },
  { file: "SourceSerif4-Regular.ttf", family: "Source Serif 4", bold: false },
  { file: "SourceSerif4-Semibold.ttf", family: "Source Serif 4", bold: true },
  { file: "IBMPlexMono-Regular.ttf", family: "IBM Plex Mono", bold: false },
] as const;

interface Stroke {
  colour: string;
  width: number;
}

export interface PosterStyle {
  id: string;
  name: string;
  /** One line under the name in the style picker: what is on the map. */
  summary: string;
  paper: string;
  /** Fill for parks, forests and nature reserves. Omit to leave paper showing. */
  land?: string;
  /** Fill for lakes and sea, and the stroke for rivers. Omit to draw no water. */
  water?: string;
  contours?: { minor: Stroke; index: Stroke };
  roads: Partial<Record<RoadKind, Stroke>>;
  track: Stroke & { casing?: Stroke };
  endpoints: "none" | "dots";
  text: { colour: string; titleFont: FontId; bodyFont: FontId; titleBold: boolean; titleUpper: boolean };
  since: string;
  retired?: string;
}

export const STYLES: readonly PosterStyle[] = [
  {
    id: "linework",
    name: "Linework",
    summary: "Roads and paths in fine grey lines, track in black.",
    paper: "#ffffff",
    roads: {
      path: { colour: "#c4c4c4", width: 0.18 },
      minor_road: { colour: "#b0b0b0", width: 0.25 },
      major_road: { colour: "#9a9a9a", width: 0.4 },
      highway: { colour: "#8a8a8a", width: 0.5 },
    },
    track: { colour: "#111111", width: 1.6 },
    endpoints: "dots",
    text: { colour: "#111111", titleFont: "sans", bodyFont: "sans", titleBold: true, titleUpper: true },
    since: "1.0",
  },
  {
    id: "contour",
    name: "Contour",
    summary: "Elevation contours only, no roads. Best for hikes and climbs.",
    paper: "#fbfaf7",
    contours: {
      minor: { colour: "#cfc8bb", width: 0.15 },
      index: { colour: "#a89f8e", width: 0.3 },
    },
    roads: {},
    track: { colour: "#b4411c", width: 1.4 },
    endpoints: "dots",
    text: { colour: "#2b2b2b", titleFont: "serif", bodyFont: "sans", titleBold: false, titleUpper: false },
    since: "1.0",
  },
  {
    id: "track-only",
    name: "Track only",
    summary: "Just the line. No map underneath.",
    paper: "#ffffff",
    roads: {},
    track: { colour: "#111111", width: 2.2 },
    endpoints: "none",
    text: { colour: "#111111", titleFont: "sans", bodyFont: "sans", titleBold: true, titleUpper: true },
    since: "1.0",
  },
  {
    id: "night",
    name: "Night",
    summary: "Roads and water on a dark background, bright track.",
    paper: "#0f1419",
    water: "#1b2733",
    roads: {
      path: { colour: "#30373e", width: 0.18 },
      minor_road: { colour: "#3a434b", width: 0.25 },
      major_road: { colour: "#4a545d", width: 0.4 },
      highway: { colour: "#5b6670", width: 0.5 },
    },
    track: { colour: "#f5c542", width: 1.6 },
    endpoints: "dots",
    text: { colour: "#e6e6e6", titleFont: "sans", bodyFont: "sans", titleBold: true, titleUpper: true },
    since: "1.0",
  },
  {
    id: "blueprint",
    name: "Blueprint",
    summary: "Roads and water in pale lines on blue, monospaced text.",
    paper: "#1f3a5f",
    water: "#2a4b75",
    roads: {
      path: { colour: "#8fa6c4", width: 0.15 },
      minor_road: { colour: "#a9bcd5", width: 0.22 },
      major_road: { colour: "#c8d6e8", width: 0.35 },
      highway: { colour: "#c8d6e8", width: 0.45 },
    },
    track: { colour: "#ffffff", width: 1.8 },
    endpoints: "dots",
    text: { colour: "#ffffff", titleFont: "mono", bodyFont: "mono", titleBold: false, titleUpper: true },
    since: "1.1",
  },
  {
    id: "dusk",
    name: "Dusk",
    summary: "Roads on deep purple, pale track.",
    paper: "#2d2438",
    water: "#3a3048",
    roads: {
      minor_road: { colour: "#4d4160", width: 0.25 },
      major_road: { colour: "#5e5173", width: 0.4 },
      highway: { colour: "#6e6084", width: 0.5 },
    },
    track: { colour: "#f2d7c9", width: 1.6 },
    endpoints: "dots",
    text: { colour: "#f2d7c9", titleFont: "sans", bodyFont: "sans", titleBold: true, titleUpper: true },
    since: "1.2",
    // Lab proofs on matte paper came out too dark to read the roads.
    retired: "2.2",
  },
  {
    id: "topo",
    name: "Topo",
    summary: "Woods, water, contours and roads, like a walking map.",
    paper: "#f4f1ea",
    land: "#dfe6d3",
    water: "#bcd3e0",
    contours: {
      minor: { colour: "#d9ccb6", width: 0.12 },
      index: { colour: "#bfae92", width: 0.25 },
    },
    roads: {
      path: { colour: "#8c7f6a", width: 0.15 },
      minor_road: { colour: "#ffffff", width: 0.3 },
      major_road: { colour: "#ffffff", width: 0.5 },
      highway: { colour: "#ffffff", width: 0.7 },
    },
    track: { colour: "#b91c1c", width: 1.4, casing: { colour: "#ffffff", width: 2.4 } },
    endpoints: "dots",
    text: { colour: "#333333", titleFont: "sans", bodyFont: "sans", titleBold: true, titleUpper: false },
    since: "1.3",
  },
  {
    id: "ink",
    name: "Ink",
    summary: "Everything in black on white: hairline roads, heavy track, serif title.",
    paper: "#ffffff",
    roads: {
      path: { colour: "#000000", width: 0.08 },
      minor_road: { colour: "#000000", width: 0.12 },
      major_road: { colour: "#000000", width: 0.2 },
      highway: { colour: "#000000", width: 0.28 },
    },
    track: { colour: "#000000", width: 2.4 },
    endpoints: "none",
    text: { colour: "#000000", titleFont: "serif", bodyFont: "serif", titleBold: true, titleUpper: false },
    since: "1.5",
  },
  {
    id: "paper",
    name: "Paper",
    summary: "Roads and water in soft browns on off-white.",
    paper: "#f3ede2",
    water: "#d9d2c3",
    roads: {
      path: { colour: "#cfc5b3", width: 0.15 },
      minor_road: { colour: "#c2b7a3", width: 0.22 },
      major_road: { colour: "#b8ad99", width: 0.35 },
      highway: { colour: "#ab9f89", width: 0.45 },
    },
    track: { colour: "#3a3a3a", width: 1.5 },
    endpoints: "dots",
    text: { colour: "#3a3a3a", titleFont: "serif", bodyFont: "sans", titleBold: false, titleUpper: false },
    since: "2.0",
  },
];

export const DEFAULT_STYLE_ID = "linework";

export function getStyle(id: string): PosterStyle {
  const style = STYLES.find((s) => s.id === id);
  if (!style) throw new Error(`Unknown style ${id}`);
  return style;
}

/** Styles for the picker. A poster already on a retired style keeps it as an option. */
export function pickerStyles(currentId: string): PosterStyle[] {
  return STYLES.filter((s) => !s.retired || s.id === currentId);
}
