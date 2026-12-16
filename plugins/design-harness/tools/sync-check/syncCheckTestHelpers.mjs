/**
 * What sync-check's test files share: the fixture project in a throwaway repository. The tests
 * are in two files because vitest runs files side by side and the tests of one file one after
 * another, and each of these starts git many times.
 */
import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { BIN, git, makeRepo } from '../../tests/helpers.mjs';
import { readSites } from './syncState.mjs';
import { projectContext } from '../../lib/projectRoot.mjs';

export const FACTS = 'docs/product-facts.md';

/** The fixture project with the facts' stamp on its first commit, and the site's line where given. */
export function project({ stamped = '2026-12-01', checked } = {}) {
  const repo = makeRepo({ fixture: true });
  const sha = git(['rev-parse', '--short', 'HEAD'], repo);
  const path = join(repo, FACTS);
  const line = checked ? `\n\nSite web checked against these facts: ${checked}, at commit ${sha}.` : '';
  writeFileSync(path, readFileSync(path, 'utf8').replace(/\*\*Verified .*\*\*/, `**Verified against the code: ${stamped}, at commit ${sha}.**${line}`));
  commit(repo, 'facts');
  return { repo, sha };
}

export function commit(repo, message) {
  git(['add', '-A'], repo);
  git(['commit', '-q', '-m', message], repo);
}

export function change(repo, file, message = 'change') {
  appendFileSync(join(repo, file), '\n<!-- changed -->\n');
  commit(repo, message);
}

export const site = (repo, date = '2026-12-10') => readSites(projectContext(repo), { date })[0];
export const run = (repo, ...args) => spawnSync(process.execPath, [BIN, 'sync-check', ...args], { cwd: repo, encoding: 'utf8' });
