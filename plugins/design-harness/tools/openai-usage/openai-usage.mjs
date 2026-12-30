#!/usr/bin/env node
/**
 * openai-usage — what the project's OpenAI calls have spent, from the ledger they append
 * to (`<main tree>/.design-harness/openai-usage.jsonl`): every image `design-harness
 * generate-image` made, as images by size, quality and reference count — the units OpenAI
 * prices an image by, since generate-image does not pass the image tokens on. Prices are not
 * applied.
 *
 * Usage:
 *   design-harness openai-usage [--since 2026-12-01] [--ledger <file>]
 *
 * `--ledger` reads another ledger file (a copy, a sample) instead of the project's.
 *
 * Exit codes: 0 printed (or no ledger yet) · 1 bad arguments or not inside a project.
 *
 * The pure half is `openaiUsageLib.mjs`, tested by `openai-usage.test.mjs`.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { runMain } from '../../lib/browser/surface.mjs';
import { projectContext } from '../../lib/projectRoot.mjs';
import { formatImageDay, formatImages, ledgerFile, parseUsageArgs, summarizeLedger } from './openaiUsageLib.mjs';

/** The total's kinds, one per line, so a long list stays readable. */
function imagesLine(n, k) {
  const [head, list] = formatImages(n, k).split(/ \((.*)\)$/s);
  return list ? `${head}\n${list.split(', gpt').map((x, i) => `  ${i ? 'gpt' : ''}${x}`).join('\n')}` : head;
}

function main() {
  const opts = parseUsageArgs(process.argv.slice(2));
  if (opts.error) {
    console.error(`openai-usage: ${opts.error}`);
    return 1;
  }
  const file = opts.ledger ? resolve(opts.ledger) : ledgerFile(projectContext().stateDir);
  if (!existsSync(file)) {
    console.log(`No ledger yet (${file}): no generated image has been recorded.`);
    return 0;
  }
  const rows = summarizeLedger(readFileSync(file, 'utf8')).filter((r) => !opts.since || r.day >= opts.since);
  let images = 0;
  const kinds = {};
  for (const r of rows) {
    console.log(`${r.day}  ${formatImageDay(r.images, r.qualities)}`);
    images += r.images;
    for (const [kind, n] of Object.entries(r.kinds)) kinds[kind] = (kinds[kind] ?? 0) + n;
  }
  console.log(`\nLedger: ${file}`);
  console.log(`Images: ${imagesLine(images, kinds)}`);
  return 0;
}

runMain('openai-usage', main);
