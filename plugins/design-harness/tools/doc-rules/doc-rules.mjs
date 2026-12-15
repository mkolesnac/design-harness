#!/usr/bin/env node
/**
 * doc-rules — check a Markdown doc written for people (a README, an owner's guide)
 * against the mechanical rules a reader should never trip on, one line per finding.
 *
 *   design-harness doc-rules <file.md>... [--language en] [--max-kb 500] [--skip rule,…]
 *
 * The rules, by the name each finding carries:
 *   quotes         low quotes („…") in an English doc
 *   dash-aside     an aside between two dashes in mid-sentence, in an English doc
 *   diagram        a Mermaid block a page shrinks (a left-to-right chain of more than six
 *                  boxes), a subgraph, a label that starts like a list, a marking colour
 *                  that does not read on a light page and a dark one
 *   alt-text       an image with no text description
 *   missing-file   a local link or image that is not in the repository, or points out of it
 *   anchor         a jump link (#…) that lands on no heading of the doc
 *   dark-version   a light picture (…-light.png) shown outside a <picture>, or a <picture>
 *                  with no dark-mode source or no <img>
 *   heading-level  a second top-level heading, or a heading that skips a level
 *   picture-size   a local picture over --max-kb (defaults.readme.maxPictureKB)
 *   table-row      a table row cut off from its table, which shows as plain text
 *
 * Paths resolve from each doc's folder, a leading `/` from the repository's root (the
 * git work tree the doc is in), as GitHub resolves them. Prints `<file>:<line>: <rule>:
 * <message>` for each finding, or nothing.
 *
 * Exit codes: 0 no finding · 1 a finding · 2 bad arguments or no such file.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

import { DEFAULTS } from '../../lib/defaults.mjs';
import { docRules, formatFinding, parseArgs } from './docRulesLib.mjs';

const USAGE = 'usage: design-harness doc-rules <file.md>... [--language en] [--max-kb 500] [--skip rule,…]';

const opts = parseArgs(process.argv.slice(2));
if (opts.error) {
  console.error(`doc-rules: ${opts.error}\n${USAGE}`);
  process.exit(2);
}
if (opts.help) {
  console.log(USAGE);
  process.exit(0);
}

let found = 0;
for (const name of opts.files) {
  const file = resolve(name);
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    console.error(`doc-rules: no such file: ${file}`);
    process.exit(2);
  }
  const top = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: dirname(file), encoding: 'utf8' });
  const root = top.status === 0 ? top.stdout.trim() : dirname(file);
  const docDir = relative(root, dirname(file)).split(sep).join('/');
  const findings = docRules(text, {
    language: opts.language,
    docDir,
    exists: (p) => existsSync(join(root, p)),
    sizeKB: (p) => statSync(join(root, p)).size / 1024,
    maxKB: opts.maxKB ?? DEFAULTS.readme.maxPictureKB,
    skip: opts.skip,
  });
  for (const f of findings) console.log(formatFinding(name, f));
  found += findings.length;
}
process.exit(found ? 1 : 0);
