import { open } from "node:fs/promises";
import { PMTiles, type RangeResponse, type Source } from "pmtiles";
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";
import { tilesCovering, type Box } from "./project.js";

export type GeomType = "line" | "polygon";

export interface MapFeature {
  layer: string;
  /** The `kind` property from the basemap schema, e.g. "major_road", "lake", "forest", or "index" for contours. */
  kind: string;
  type: GeomType;
  /** Rings or lines as flat [x0, y0, x1, y1, ...] arrays in world coordinates. */
  rings: number[][];
}

/**
 * Reads a local .pmtiles file by byte range, for development. Production
 * reads from object storage over HTTP with the library's FetchSource.
 */
class FileSource implements Source {
  constructor(private readonly path: string) {}

  getKey(): string {
    return this.path;
  }

  async getBytes(offset: number, length: number): Promise<RangeResponse> {
    const fh = await open(this.path, "r");
    try {
      const buf = Buffer.alloc(length);
      const { bytesRead } = await fh.read(buf, 0, length, offset);
      return { data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + bytesRead) };
    } finally {
      await fh.close();
    }
  }
}

const archives = new Map<string, PMTiles>();

function archive(url: string): PMTiles {
  let a = archives.get(url);
  if (!a) {
    a = url.startsWith("file:") ? new PMTiles(new FileSource(url.slice("file:".length))) : new PMTiles(url);
    archives.set(url, a);
  }
  return a;
}

// Decoded tiles, oldest evicted first. Neighbouring posters (same park run,
// same pass) hit the same tiles, and a preview re-render after a title
// change should not go back to storage at all.
const CACHE_MAX_TILES = 4000;
const cache = new Map<string, MapFeature[]>();

function remember(key: string, features: MapFeature[]): void {
  if (cache.size >= CACHE_MAX_TILES) cache.delete(cache.keys().next().value!);
  cache.set(key, features);
}

export async function loadFeatures(
  url: string,
  box: Box,
  z: number,
  layers: ReadonlySet<string>,
): Promise<MapFeature[]> {
  const tiles = tilesCovering(box, z);
  const results = await Promise.all(tiles.map((t) => loadTile(url, t.z, t.x, t.y)));
  return results.flat().filter((f) => layers.has(f.layer));
}

async function loadTile(url: string, z: number, x: number, y: number): Promise<MapFeature[]> {
  const key = `${url}#${z}/${x}/${y}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const res = await archive(url).getZxy(z, x, y);
  const features: MapFeature[] = [];
  if (res?.data) {
    const tile = new VectorTile(new Pbf(new Uint8Array(res.data)));
    const scale = 2 ** z;
    for (const [name, layer] of Object.entries(tile.layers)) {
      for (let i = 0; i < layer.length; i++) {
        const f = layer.feature(i);
        // 1 = point. We draw no labels, peaks or POIs.
        if (f.type === 1) continue;
        const rings = f.loadGeometry().map((ring) => {
          const flat = new Array<number>(ring.length * 2);
          for (let j = 0; j < ring.length; j++) {
            flat[2 * j] = (x + ring[j]!.x / layer.extent) / scale;
            flat[2 * j + 1] = (y + ring[j]!.y / layer.extent) / scale;
          }
          return flat;
        });
        features.push({
          layer: name,
          kind: String(f.properties.kind ?? ""),
          type: f.type === 2 ? "line" : "polygon",
          rings,
        });
      }
    }
  }
  remember(key, features);
  return features;
}
