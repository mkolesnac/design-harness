/**
 * Renders a sheet for the owner to one picture: what `option-sheet` and `copy-sheet`
 * share. Writes the HTML beside `out` as `_<name>.html`, captures it whole with
 * `mock-shots` (its own server and named playwright session; no browser window is
 * shown), saves the capture as `out` and prints that absolute path. Returns the exit
 * code: 0, or 2 where the render failed.
 *
 * `forOwner` marks a sheet the owner chooses from (`option-sheet --numbered`, every
 * `copy-sheet`): it is noted for the session with its `title` (`lib/sheets.mjs`), and the
 * `require-sheet-link` hook refuses the question that carries that title until
 * `design-harness show` has opened it.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { noteSheet } from '../../lib/sheets.mjs';
import { renderCall } from './optionSheetLib.mjs';

export function renderSheet({ tool, html, out: target, session, width, forOwner = false, title = '' }) {
  const out = resolve(target);
  const dir = dirname(out);
  const htmlFile = `_${basename(out).replace(/\.png$/i, '')}.html`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, htmlFile), html);

  const shotsDir = mkdtempSync(join(dir, `_${tool}-`));
  const { args, capture } = renderCall({ dir, htmlFile, shotsDir, session, width });
  const mockShots = join(dirname(fileURLToPath(import.meta.url)), '..', 'mock-shots', 'mock-shots.mjs');
  const run = spawnSync(process.execPath, [mockShots, ...args], { encoding: 'utf8' });
  let rendered = run.status === 0;
  if (rendered) {
    try {
      renameSync(join(shotsDir, capture), out);
    } catch {
      rendered = false;
    }
  }
  rmSync(shotsDir, { recursive: true, force: true });
  if (!rendered) {
    console.error(run.stdout, run.stderr);
    console.error(`${tool}: rendering the sheet failed`);
    return 2;
  }
  console.log(out);
  if (forOwner) {
    noteSheet(out, { title });
    console.error(`${tool}: noted as a sheet for the owner's question; the session that asks that question shows it right before asking (design-harness show ${out}), an agent that only makes it opens nothing`);
  }
  return 0;
}
