#!/usr/bin/env node
/**
 * depth — a map of what is near and what is far in a picture, so a page can draw
 * the picture with depth: its near parts shift more than its far ones as the
 * pointer moves (`docs/site/pictures.md` → „Depth pictures").
 *
 * Usage:
 *   design-harness depth <picture> --out <depth.png> [--soften <px>] [--json]
 *
 * Sends the picture (PNG, JPEG or WebP) to fal.ai's Depth Anything v2, billed to
 * the user's FAL_KEY (a few cents a picture; the dispatcher fills the key from
 * the user's key file), and writes a one-channel PNG the picture's own size:
 * near is light, far is dark. Each near edge is grown by `--soften` pixels and
 * blurred by half as much (default about 0.4% of the picture's width), so a near
 * object's rim moves with it instead of smearing over what lies behind it.
 *
 * Prints:
 *   DEPTH: <out> (<W>x<H>, near light, far dark; edges grown <n> px; fal request <id>)
 *     top tenth <a> · bottom tenth <b>
 * and, where the top reads nearer than the bottom, a ✗ line asking for a look at
 * the map beside the picture (a reading, not a failure: a picture may look up).
 * `--json` prints the same as one JSON object.
 *
 * With DESIGN_HARNESS_IMAGE_FAKE set it calls nothing and writes a synthetic map
 * (far sky, near ground, one near block low on the left), for tests and dry runs.
 *
 * Exit codes: 0 written · 1 bad arguments, no key, or fal.ai failed · 2 the
 * picture could not be read.
 *
 * sharp comes from the plugin's own dependencies (`lib/deps.mjs`). The pure half
 * is `depthLib.mjs`, tested by `depth.test.mjs`.
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';

import { runMain } from '../../lib/browser/surface.mjs';
import { loadSharp } from '../../lib/deps.mjs';
import { keysFile } from '../../lib/keys.mjs';
import {
  MIME,
  buildDepthRequest,
  defaultSoften,
  depthImageUrl,
  fakeDepth,
  formatDepth,
  growNear,
  parseDepthArgs,
  readDepth,
} from './depthLib.mjs';

const POLL_MS = 1500;
const TIMEOUT_MS = 5 * 60 * 1000;

async function falFetch(url, key, init = {}) {
  const response = await fetch(url, {
    ...init,
    headers: { Authorization: `Key ${key}`, 'Content-Type': 'application/json', ...init.headers },
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`fal.ai ${response.status} on ${url}\n${text.slice(0, 2000)}`);
  return JSON.parse(text);
}

async function runQueued(endpoint, body, key) {
  const submitted = await falFetch(`https://queue.fal.run/${endpoint}`, key, { method: 'POST', body: JSON.stringify(body) });
  const started = Date.now();
  for (;;) {
    const status = await falFetch(submitted.status_url, key);
    if (status.status === 'COMPLETED') {
      if (status.error) throw new Error(`fal.ai request ${submitted.request_id} failed: ${status.error}`);
      break;
    }
    if (Date.now() - started > TIMEOUT_MS) throw new Error(`fal.ai request ${submitted.request_id} still ${status.status} after 5 min: gave up`);
    await new Promise((done) => setTimeout(done, POLL_MS));
  }
  return { requestId: submitted.request_id, result: await falFetch(submitted.response_url, key) };
}

async function main() {
  const opts = parseDepthArgs(process.argv.slice(2));
  if (opts.error) {
    console.error(`depth: ${opts.error}`);
    console.error('usage: design-harness depth <picture> --out <depth.png> [--soften <px>] [--json]');
    return 1;
  }
  const sharp = loadSharp();
  const input = resolve(opts.input);
  const out = resolve(opts.out);
  let meta;
  try {
    meta = await sharp(input).metadata();
  } catch (err) {
    console.error(`depth: ${input} could not be read: ${err.message}`);
    return 2;
  }
  const { width, height } = meta;
  const soften = opts.soften ?? defaultSoften(width);
  const fake = Boolean(process.env.DESIGN_HARNESS_IMAGE_FAKE);

  let map; // a one-channel sharp pipeline the picture's size
  let requestId = null;
  if (fake) {
    map = sharp(Buffer.from(fakeDepth(width, height)), { raw: { width, height, channels: 1 } });
  } else {
    const key = process.env.FAL_KEY?.trim();
    if (!key) {
      console.error(`depth: no fal.ai key. FAL_KEY is in neither the environment nor ${keysFile()}.`);
      console.error('Create one at https://fal.ai/dashboard/keys and paste it after FAL_KEY= in that file (never in a repository).');
      return 1;
    }
    const mime = MIME[extname(input).toLowerCase()];
    if (!mime) {
      console.error('depth: the picture must be PNG, JPEG or WebP');
      return 1;
    }
    const request = buildDepthRequest(`data:${mime};base64,${readFileSync(input).toString('base64')}`);
    let answer;
    try {
      answer = await runQueued(request.endpoint, request.body, key);
    } catch (err) {
      console.error(`depth: ${err.message}`);
      return 1;
    }
    requestId = answer.requestId;
    const url = depthImageUrl(answer.result);
    if (!url) {
      console.error(`depth: fal.ai returned no depth picture:\n${JSON.stringify(answer.result, null, 2).slice(0, 2000)}`);
      return 1;
    }
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`depth: could not download ${url} (${response.status})`);
      return 1;
    }
    const raw = Buffer.from(await response.arrayBuffer());
    map = sharp(raw).greyscale().resize({ width, height, fit: 'fill' }).normalise();
  }

  // One channel, the picture's size: near light, far dark.
  const flat = await map.toColourspace('b-w').raw().toBuffer({ resolveWithObject: true });
  const grey = flat.info.channels === 1 ? flat.data : Uint8Array.from({ length: width * height }, (_, i) => flat.data[i * flat.info.channels]);
  const grown = growNear(grey, width, height, soften);
  let pipeline = sharp(Buffer.from(grown), { raw: { width, height, channels: 1 } });
  if (soften > 0) pipeline = pipeline.blur(Math.max(0.3, soften / 2));
  const { data, info } = await pipeline.toColourspace('b-w').raw().toBuffer({ resolveWithObject: true });
  const one = info.channels === 1 ? data : Uint8Array.from({ length: info.width * info.height }, (_, i) => data[i * info.channels]);
  mkdirSync(dirname(out), { recursive: true });
  await sharp(Buffer.from(one), { raw: { width: info.width, height: info.height, channels: 1 } }).toColourspace('b-w').png().toFile(out);

  const reading = readDepth(one, { width: info.width, height: info.height });
  if (opts.json) {
    console.log(JSON.stringify({ out, width, height, soften, ...reading, requestId, fake }, null, 2));
  } else {
    for (const line of formatDepth({ out, width, height, soften, reading, requestId, fake })) console.log(line);
  }
  return 0;
}

runMain('depth', main);
