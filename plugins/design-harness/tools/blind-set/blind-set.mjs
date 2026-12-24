#!/usr/bin/env node
/**
 * blind-set — no design run uses it any more: it is kept until the next major release for
 * projects that call it. It makes the picture sets for a blind ranking of ours,
 * the craft bar's crops and a random draw of the owner's rejected anchors, each picture
 * at its own size, re-encoded as PNG so no format tells a side, under neutral names
 * (p01.png …) in a shuffled order of each reading's own — one folder per reading, the
 * key kept outside them. It prints each reading as a `blind-read` label, ready to run.
 *
 * Usage:
 *   design-harness blind-set --ours a.png,b.png --craft c.png,d.png,… \
 *     --out <scratchpad>/blind/set-1 --key <scratchpad>/blind-keys/set-1.json \
 *     [--sections] [--anchors 4] [--anchors-dir <folder>] [--readings r1,r2] [--surface NAME]
 *
 * The anchors are drawn from the surface's calibration gallery, its `anchors/` folder
 * (`surfaces.<s>.records.calibration`; `--surface`, else the first `site` surface), unless
 * `--anchors-dir` names another folder. Where it holds fewer than asked for, or there is no
 * project, the pictures the plugin ships in `rejected/` beside this file make up the number.
 * `--sections` makes a set of sections — ours and the craft bar's section crops — whose
 * anchors are the gallery's rejected sections, `anchors/sections/`, alone (none are shipped),
 * and whose readings take `--question section-rank` (a set of pictures takes `--question rank`).
 * A reading the anchors say cannot be trusted is taken once more in a new order: run it
 * again with reading names of its own (`--readings r3`) and a key file of its own.
 *
 * It refuses an --out whose path names a side (ours, craft, anchors, reference …) or whose
 * own folder name carries a word only some pictures' names hold (a site's name, a
 * composition's), an --out that already holds a reading folder with files in it, and a
 * --key inside --out. It warns, and still makes the set, where the procedure says the
 * readings place nothing: under `defaults.craftBar.minCrops` craft-bar pictures, or no
 * anchors filed. Whether each crop shows a whole object stays the agent's
 * check, made before this runs. sharp comes from the plugin's own dependencies.
 *
 * Exit codes: 0 made · 1 bad arguments, an invalid settings file, a missing picture or a
 * refused path.
 *
 * The pure half is `blindSetLib.mjs`, tested by `blind-set.test.mjs`.
 */
import { randomInt } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { loadSharp } from '../../lib/deps.mjs';
import {
  anchorsDirFor,
  isImageFile,
  MIN_CRAFT_PICTURES,
  outPathLeak,
  parseBlindSetArgs,
  planBlindSet,
  questionFor,
  SHIPPED_FOLDER,
} from './blindSetLib.mjs';

async function main() {
  const fail = (message) => {
    console.error(`blind-set: ${message}`);
    return 1;
  };
  const { surface, rest } = takeSurfaceOption(process.argv.slice(2));
  const opts = parseBlindSetArgs(rest);
  if (opts.error) return fail(opts.error);

  const missing = [...opts.ours, ...opts.craft].filter((p) => !existsSync(p));
  if (missing.length > 0) return fail(`no such picture: ${missing.join(', ')}`);

  const found = await resolveSurface({ surface });
  const anchorsDir = anchorsDirFor(opts, found ? found.surface.records.calibration : null);
  const minCraft = MIN_CRAFT_PICTURES;
  const picturesIn = (dir) => (dir && existsSync(dir) ? readdirSync(dir).filter(isImageFile).sort().map((f) => join(dir, f)) : []);
  const anchorsPool = picturesIn(anchorsDir);
  const shippedPool = opts.sections ? [] : picturesIn(join(dirname(fileURLToPath(import.meta.url)), SHIPPED_FOLDER));

  const leak = outPathLeak(opts.out, { ours: opts.ours, craft: opts.craft, anchors: [...anchorsPool, ...shippedPool] });
  if (leak) return fail(`${leak} — a reader is given each picture's full path; name the folder neutrally (set-1, blind/a)`);

  for (const reading of opts.readings) {
    const folder = join(opts.out, reading);
    if (existsSync(folder) && readdirSync(folder).length > 0) return fail(`${folder} already holds files — a new reading takes a new name`);
  }

  // A cryptographic source, so no caller can reproduce or lean on the order.
  const rng = () => randomInt(0, 2 ** 32) / 2 ** 32;
  const { plan, warnings } = planBlindSet({
    ours: opts.ours,
    craft: opts.craft,
    anchorsPool,
    shippedPool,
    anchorCount: opts.anchorCount,
    readings: opts.readings,
    rng,
    minCraft,
  });

  const sharp = loadSharp();
  const key = { made: new Date().toISOString(), out: opts.out, readings: [] };
  for (const { reading, pictures } of plan) {
    const folder = join(opts.out, reading);
    mkdirSync(folder, { recursive: true });
    for (const p of pictures) {
      // Re-encoded without metadata, so a JPEG crop and a PNG piece arrive alike.
      await sharp(p.source).png().toFile(join(folder, p.name));
    }
    key.readings.push({ reading, folder, pictures: pictures.map((p) => ({ name: p.name, role: p.role, source: p.source })) });
  }
  mkdirSync(dirname(opts.key), { recursive: true });
  writeFileSync(opts.key, `${JSON.stringify(key, null, 2)}\n`);

  for (const w of warnings) console.log(`warning: ${w}`);
  if (!anchorsDir && opts.sections) console.log('warning: no settings file and no --anchors-dir: no anchors were looked for');
  for (const { reading, folder, pictures } of key.readings) {
    const counts = ['ours', 'craft', 'anchor'].map((r) => `${pictures.filter((p) => p.role === r).length} ${r}`).join(', ');
    console.log(`${reading}: ${folder} (${pictures.length} pictures: ${counts})`);
  }
  console.log(`key: ${opts.key}`);
  console.log(`read each with: design-harness blind-read --question ${questionFor(opts)} --concurrency 2 \\`);
  console.log(
    key.readings.map(({ reading, folder, pictures }) => `  "${reading}=${pictures.map((p) => join(folder, p.name)).join(',')}"`).join(' \\\n'),
  );
  return 0;
}

runMain('blind-set', main);
