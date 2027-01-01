import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import type { FastifyInstance, FastifyRequest } from "fastify";
import type pg from "pg";
import { z } from "zod";
import { limits, mapSources } from "../config.js";
import { QUEUES, type Deps, type RenderOrderJob } from "../deps.js";
import { SIZES, formatMoney, getSize, quote, shipCountriesFor } from "../orders/pricing.js";
import { svgToPng } from "../render/export.js";
import { buildPosterInput, pageSize, renderPosterSvg, RENDER_VERSION, type PosterSettings } from "../render/poster.js";
import { crossesAntimeridian, boundsOf, extentKm } from "../render/project.js";
import { DEFAULT_STYLE_ID, STYLES, pickerStyles } from "../render/styles.js";
import { decodeGeometry, encodeGeometry, parseTrack, TrackParseError, type StoredGeometry, type TrackFormat, type TrackPoint } from "../track/parse.js";
import { elevationGain, simplifyToBudget, totalLength } from "../track/simplify.js";
import * as pages from "../web/pages.js";
import { UserFacingError } from "../web/pages.js";

export interface PosterRow extends PosterSettings {
  id: string;
  edit_token: string;
  created_at: Date;
  updated_at: Date;
  delete_after: Date;
}

export interface TrackRow {
  id: string;
  poster_id: string;
  position: number;
  original_key: string;
  format: TrackFormat;
  name: string | null;
  sport: string | null;
  started_at: Date | null;
  distance_m: number;
  elevation_gain_m: number | null;
  point_count: number;
  geometry: StoredGeometry;
}

interface Upload {
  name: string;
  buf: Buffer;
}

interface PreparedTrack {
  id: string;
  file: Upload;
  format: TrackFormat;
  name?: string;
  sport?: string;
  startedAt?: Date;
  distanceM: number;
  gainM: number | null;
  pointCount: number;
  segments: TrackPoint[][];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY_MS = 24 * 3600 * 1000;

export const newToken = () => randomBytes(24).toString("base64url");
export const editorUrl = (id: string, token: string) => `/p/${id}?t=${encodeURIComponent(token)}`;

const notFound = () => new UserFacingError("This poster link is not valid, or the poster has been deleted.", 404);

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function loadPoster(db: pg.Pool, id: string, token: unknown): Promise<PosterRow> {
  if (!UUID.test(id) || typeof token !== "string") throw notFound();
  const { rows } = await db.query<PosterRow>("select * from posters where id = $1", [id]);
  const poster = rows[0];
  if (!poster || !safeEqual(poster.edit_token, token)) throw notFound();
  return poster;
}

async function loadTracks(db: pg.Pool, posterId: string): Promise<TrackRow[]> {
  const { rows } = await db.query<TrackRow>("select * from tracks where poster_id = $1 order by position", [posterId]);
  return rows;
}

/**
 * After the first purchase the poster is what was paid for: only the title
 * and subtitle can change, and only for a week. Refunded orders don't count.
 */
async function purchaseState(db: pg.Pool, posterId: string) {
  const { rows } = await db.query<{ first_paid: Date | null }>(
    `select min(paid_at) as first_paid from orders
      where poster_id = $1 and paid_at is not null and status <> 'refunded'`,
    [posterId],
  );
  const firstPaid = rows[0]?.first_paid ?? null;
  const textEditableUntil = firstPaid ? new Date(firstPaid.getTime() + limits.textEditDaysAfterPurchase * DAY_MS) : null;
  return {
    purchased: firstPaid !== null,
    textEditableUntil,
    textEditable: !textEditableUntil || textEditableUntil > new Date(),
  };
}

async function readUploads(req: FastifyRequest): Promise<Upload[]> {
  const files: Upload[] = [];
  // Over-size files and too many files throw here; server.ts turns those into messages.
  for await (const part of req.files()) {
    const buf = await part.toBuffer();
    if (buf.length > 0) files.push({ name: part.filename || "file", buf });
  }
  if (files.length === 0) throw new UserFacingError("Choose at least one GPX, TCX or FIT file.");
  return files;
}

async function prepare(files: Upload[], pointsPerTrack: number): Promise<PreparedTrack[]> {
  const out: PreparedTrack[] = [];
  for (const file of files) {
    let parsed;
    try {
      parsed = await parseTrack(file.buf);
    } catch (err) {
      if (err instanceof TrackParseError) throw new UserFacingError(`${file.name}: ${err.message}`);
      throw err;
    }
    const distanceM = totalLength(parsed.segments);
    if (distanceM < limits.minTrackMetres) {
      throw new UserFacingError(
        `${file.name}: the recording is only ${Math.round(distanceM)} m long. Tracks need to be at least ${limits.minTrackMetres} m.`,
      );
    }
    if (crossesAntimeridian(parsed.segments)) {
      throw new UserFacingError(`${file.name}: tracks that cross the 180° line of longitude cannot be drawn.`);
    }
    out.push({
      id: randomUUID(),
      file,
      format: parsed.format,
      name: parsed.name,
      sport: parsed.sport,
      startedAt: parsed.startedAt,
      distanceM,
      gainM: elevationGain(parsed.segments),
      pointCount: parsed.segments.reduce((n, s) => n + s.length, 0),
      segments: simplifyToBudget(parsed.segments, pointsPerTrack).segments,
    });
  }
  return out;
}

function checkExtent(tracks: TrackPoint[][][]): void {
  const km = extentKm(boundsOf(tracks));
  if (km > limits.maxExtentKm) {
    throw new UserFacingError(
      `These tracks cover ${Math.round(km)} km from edge to edge. One poster can show at most ${limits.maxExtentKm} km.`,
    );
  }
}

async function insertTracks(client: pg.PoolClient, posterId: string, tracks: PreparedTrack[], firstPosition: number) {
  for (const [i, t] of tracks.entries()) {
    await client.query(
      `insert into tracks (id, poster_id, position, original_key, format, name, sport, started_at,
                           distance_m, elevation_gain_m, point_count, geometry)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        t.id, posterId, firstPosition + i, originalKey(posterId, t), t.format, t.name ?? null, t.sport ?? null,
        t.startedAt ?? null, Math.round(t.distanceM), t.gainM, t.pointCount, JSON.stringify(encodeGeometry(t.segments)),
      ],
    );
  }
}

const originalKey = (posterId: string, t: PreparedTrack) => `uploads/${posterId}/${t.id}.${t.format}`;

async function storeOriginals(deps: Deps, posterId: string, tracks: PreparedTrack[]) {
  // After commit. An orphan from a failed put goes with the poster at cleanup.
  await Promise.all(tracks.map((t) => deps.storage.put(originalKey(posterId, t), t.file.buf, "application/octet-stream")));
}

async function inTransaction<T>(db: pg.Pool, fn: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await db.connect();
  try {
    await client.query("begin");
    const result = await fn(client);
    await client.query("commit");
    return result;
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
}

function defaultSubtitle(t: PreparedTrack): string {
  if (!t.startedAt) return "";
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(t.startedAt);
}

/** Everything that changes the picture. Cached previews are keyed on it. */
function previewHash(poster: PosterRow, tracks: TrackRow[]): string {
  const key = [
    RENDER_VERSION, poster.style_id, poster.size_id, poster.orientation, poster.title, poster.subtitle,
    poster.units, poster.show_stats, poster.trim_start_m, poster.trim_end_m, tracks.map((t) => t.id),
  ];
  return createHash("sha1").update(JSON.stringify(key)).digest("hex").slice(0, 16);
}

/** Limits preview renders in the web process; order renders run in the worker. */
function semaphore(max: number) {
  let active = 0;
  const waiting: Array<() => void> = [];
  return {
    async run<T>(fn: () => Promise<T>): Promise<T> {
      if (active >= max) await new Promise<void>((resolve) => waiting.push(resolve));
      else active++;
      try {
        return await fn();
      } finally {
        const next = waiting.shift();
        if (next) next(); // hand the slot over
        else active--;
      }
    },
  };
}

const Settings = z.object({
  style: z.string().refine((id) => STYLES.some((s) => s.id === id && !s.retired), "unknown style"),
  size: z.string().refine((id) => SIZES.some((s) => s.id === id), "unknown size"),
  orientation: z.enum(["portrait", "landscape"]),
  units: z.enum(["km", "mi"]),
  show_stats: z.literal("on").optional(),
  trim_start_m: z.coerce.number().int().min(0).max(limits.privacyTrimMaxMetres),
  trim_end_m: z.coerce.number().int().min(0).max(limits.privacyTrimMaxMetres),
});

const Text = z.object({
  title: z.string().trim().max(limits.titleChars).default(""),
  subtitle: z.string().trim().max(limits.subtitleChars).default(""),
});

export async function posterRoutes(app: FastifyInstance, deps: Deps): Promise<void> {
  const { db } = deps;
  const previewSlots = semaphore(deps.config.RENDER_CONCURRENCY);

  app.post("/posters", async (req, reply) => {
    const files = await readUploads(req);
    const tracks = await prepare(files, Math.floor(limits.maxDrawnPoints / files.length));
    checkExtent(tracks.map((t) => t.segments));

    const posterId = randomUUID();
    const editToken = newToken();
    // The only guess we make about the person: US English browsers start on inches and miles.
    const american = /\ben-US\b/i.test(String(req.headers["accept-language"] ?? ""));
    const first = tracks[0]!;

    await inTransaction(db, async (client) => {
      await client.query(
        `insert into posters (id, edit_token, style_id, size_id, units, title, subtitle, trim_start_m, trim_end_m, delete_after)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $8, now() + make_interval(days => $9))`,
        [
          posterId, editToken, DEFAULT_STYLE_ID, american ? "18x24" : "50x70", american ? "mi" : "km",
          (first.name ?? "").slice(0, limits.titleChars), defaultSubtitle(first).slice(0, limits.subtitleChars),
          limits.privacyTrimDefaultMetres, limits.unorderedRetentionDays,
        ],
      );
      await insertTracks(client, posterId, tracks, 0);
    });
    await storeOriginals(deps, posterId, tracks);
    req.log.info({ posterId, tracks: tracks.length, formats: tracks.map((t) => t.format) }, "poster created");
    return reply.redirect(editorUrl(posterId, editToken), 303);
  });

  app.get<{ Params: { id: string }; Querystring: { t?: string; saved?: string } }>("/p/:id", async (req, reply) => {
    const poster = await loadPoster(db, req.params.id, req.query.t);
    const tracks = await loadTracks(db, poster.id);
    const state = await purchaseState(db, poster.id);
    const size = getSize(poster.size_id);
    const digital = quote("digital", size.id);
    const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
    const { rows: orders } = await db.query<{ access_token: string; kind: string; size_id: string }>(
      `select access_token, kind, size_id from orders where poster_id = $1 and paid_at is not null order by paid_at`,
      [poster.id],
    );
    const fmtDate = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(d);

    const view: pages.EditorView = {
      posterId: poster.id,
      editToken: poster.edit_token,
      previewUrl: `/p/${poster.id}/preview.png?t=${encodeURIComponent(poster.edit_token)}&v=${previewHash(poster, tracks)}`,
      saved: req.query.saved === "1",
      settings: {
        styleId: poster.style_id,
        sizeId: poster.size_id,
        orientation: poster.orientation,
        title: poster.title,
        subtitle: poster.subtitle,
        units: poster.units,
        showStats: poster.show_stats,
        trimStartM: poster.trim_start_m,
        trimEndM: poster.trim_end_m,
      },
      styles: pickerStyles(poster.style_id).map(({ id, name, summary }) => ({ id, name, summary })),
      sizes: SIZES.map(({ id, label, region }) => ({ id, label, region })),
      tracks: tracks.map((t, i) => ({
        id: t.id,
        label: t.name ?? `Track ${i + 1}`,
        distance: poster.units === "mi" ? `${(t.distance_m / 1609.344).toFixed(1)} mi` : `${(t.distance_m / 1000).toFixed(1)} km`,
      })),
      purchased: state.purchased,
      textEditableUntil: state.textEditableUntil ? fmtDate(state.textEditableUntil) : null,
      textEditable: state.textEditable,
      sizeLabel: size.label,
      digitalPrice: formatMoney(digital.itemCents, digital.currency),
      printPrice: formatMoney(size.printCents, size.currency),
      printCountries: shipCountriesFor(size)
        .map((code) => {
          const q = quote("print", size.id, code);
          return {
            code,
            name: regionNames.of(code) ?? code,
            shipping: formatMoney(q.shippingCents, q.currency),
            total: formatMoney(q.itemCents + q.shippingCents, q.currency),
          };
        })
        .sort((a, b) => a.name.localeCompare(b.name)),
      orderLinks: orders.map((o, i) => ({
        href: `/o/${o.access_token}`,
        label: `${i + 1}: ${o.kind === "print" ? "print" : "files"}, ${getSize(o.size_id).label}`,
      })),
    };
    return reply.type("text/html").send(pages.editorPage(view));
  });

  app.post<{ Params: { id: string }; Querystring: { t?: string } }>("/p/:id", async (req, reply) => {
    const poster = await loadPoster(db, req.params.id, req.query.t);
    const state = await purchaseState(db, poster.id);
    const text = Text.safeParse(req.body ?? {});
    if (!text.success) throw new UserFacingError("The title or subtitle is too long.", 400);

    let settings: z.infer<typeof Settings>;
    if (state.purchased) {
      // Locked fields are disabled in the form and not submitted; keep what was bought.
      if (!state.textEditable) {
        throw new UserFacingError(
          `The text on a bought poster can be changed for ${limits.textEditDaysAfterPurchase} days. Email ${pages.SUPPORT_EMAIL} if something is wrong.`,
          409,
        );
      }
      settings = {
        style: poster.style_id,
        size: poster.size_id,
        orientation: poster.orientation,
        units: poster.units,
        show_stats: poster.show_stats ? "on" : undefined,
        trim_start_m: poster.trim_start_m,
        trim_end_m: poster.trim_end_m,
      };
    } else {
      const parsed = Settings.safeParse(req.body ?? {});
      if (!parsed.success) {
        throw new UserFacingError(`Some settings were not valid: ${parsed.error.issues.map((i) => i.path.join(".")).join(", ")}.`);
      }
      settings = parsed.data;
      const tracks = await loadTracks(db, poster.id);
      const shortest = Math.min(...tracks.map((t) => totalLength(decodeGeometry(t.geometry))));
      if (settings.trim_start_m + settings.trim_end_m > shortest - limits.minMetresAfterTrim) {
        throw new UserFacingError(
          `Hiding ${settings.trim_start_m + settings.trim_end_m} m would leave almost nothing of your shortest track (${Math.round(shortest)} m). Hide less.`,
        );
      }
    }

    const textChanged = text.data.title !== poster.title || text.data.subtitle !== poster.subtitle;
    await db.query(
      `update posters set style_id = $2, size_id = $3, orientation = $4, title = $5, subtitle = $6, units = $7,
              show_stats = $8, trim_start_m = $9, trim_end_m = $10, updated_at = now()
        where id = $1`,
      [
        poster.id, settings.style, settings.size, settings.orientation, text.data.title, text.data.subtitle,
        settings.units, settings.show_stats === "on", settings.trim_start_m, settings.trim_end_m,
      ],
    );

    if (state.purchased && textChanged) {
      const { rows } = await db.query<{ id: string }>(
        `select id from orders where poster_id = $1 and paid_at is not null and status <> 'refunded'`,
        [poster.id],
      );
      for (const { id } of rows) {
        const job: RenderOrderJob = { orderId: id, rerender: true };
        await deps.boss.send(QUEUES.renderOrder, job, { retryLimit: 5, retryDelay: 60, retryBackoff: true });
      }
    }
    return reply.redirect(`${editorUrl(poster.id, poster.edit_token)}&saved=1`, 303);
  });

  app.get<{ Params: { id: string }; Querystring: { t?: string } }>("/p/:id/preview.png", async (req, reply) => {
    const poster = await loadPoster(db, req.params.id, req.query.t);
    const tracks = await loadTracks(db, poster.id);
    const key = `previews/${poster.id}/${previewHash(poster, tracks)}.png`;

    let png = await deps.storage.get(key);
    if (!png) {
      png = await previewSlots.run(async () => {
        const input = buildPosterInput(poster, tracks, { watermark: true });
        const svg = await renderPosterSvg(input, mapSources(deps.config));
        const page = pageSize(input.size, input.orientation);
        return svgToPng(svg, Math.round((limits.previewLongEdgePx * page.width) / Math.max(page.width, page.height)));
      });
      await deps.storage.put(key, png, "image/png");
    }
    return reply.type("image/png").header("cache-control", "private, max-age=86400").send(png);
  });

  app.post<{ Params: { id: string }; Querystring: { t?: string } }>("/p/:id/tracks", async (req, reply) => {
    const poster = await loadPoster(db, req.params.id, req.query.t);
    if ((await purchaseState(db, poster.id)).purchased) throw new UserFacingError("Tracks cannot be added to a poster that has been bought.", 409);
    const existing = await loadTracks(db, poster.id);
    const files = await readUploads(req);
    const total = existing.length + files.length;
    if (total > limits.tracksPerPoster) throw new UserFacingError(`A poster can have at most ${limits.tracksPerPoster} tracks.`);

    // New tracks get the budget for the new count. Existing ones are not
    // re-simplified, so the total can end slightly over maxDrawnPoints.
    const added = await prepare(files, Math.floor(limits.maxDrawnPoints / total));
    checkExtent([...existing.map((t) => decodeGeometry(t.geometry)), ...added.map((t) => t.segments)]);
    const nextPosition = Math.max(-1, ...existing.map((t) => t.position)) + 1;
    await inTransaction(db, (client) => insertTracks(client, poster.id, added, nextPosition));
    await storeOriginals(deps, poster.id, added);
    return reply.redirect(editorUrl(poster.id, poster.edit_token), 303);
  });

  app.post<{ Params: { id: string; trackId: string }; Querystring: { t?: string } }>(
    "/p/:id/tracks/:trackId/delete",
    async (req, reply) => {
      const poster = await loadPoster(db, req.params.id, req.query.t);
      if ((await purchaseState(db, poster.id)).purchased) throw new UserFacingError("Tracks cannot be removed from a poster that has been bought.", 409);
      const tracks = await loadTracks(db, poster.id);
      const track = tracks.find((t) => t.id === req.params.trackId);
      if (!track) throw notFound();
      if (tracks.length === 1) throw new UserFacingError("A poster needs at least one track. Delete the poster instead.");
      await db.query("delete from tracks where id = $1", [track.id]);
      await deps.storage.remove([track.original_key]);
      return reply.redirect(editorUrl(poster.id, poster.edit_token), 303);
    },
  );

  app.post<{ Params: { id: string }; Querystring: { t?: string } }>("/p/:id/delete", async (req, reply) => {
    const poster = await loadPoster(db, req.params.id, req.query.t);
    if ((await purchaseState(db, poster.id)).purchased) {
      throw new UserFacingError(`Posters with an order cannot be deleted here. Email ${pages.SUPPORT_EMAIL} and we will delete it.`, 409);
    }
    await deps.storage.removePrefix(`uploads/${poster.id}/`);
    await deps.storage.removePrefix(`previews/${poster.id}/`);
    await db.query("delete from posters where id = $1", [poster.id]);
    return reply.type("text/html").send(pages.messagePage("Poster deleted", "The poster and the files you uploaded have been deleted."));
  });
}
