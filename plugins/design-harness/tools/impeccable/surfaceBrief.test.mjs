import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

import { runSurfaceBrief } from './surfaceBrief.mjs';

function project() {
  const root = mkdtempSync(join(tmpdir(), 'sb-'));
  mkdirSync(join(root, '.git'));
  mkdirSync(join(root, '.impeccable', 'surfaces'), { recursive: true });
  mkdirSync(join(root, 'src', 'pages'), { recursive: true });
  writeFileSync(join(root, 'src/pages/index.astro'), '');
  writeFileSync(join(root, '.impeccable/surfaces/src-pages-index-astro.md'), '---\nslug: "src-pages-index-astro"\nprimary_target: "src/pages/index.astro"\nrelated_targets: []\n---\n\nThe home brief.\n');
  writeFileSync(join(root, '.impeccable/surfaces/pricing.md'), '---\nslug: "pricing"\nprimary_target: "src/pages/pricing.astro"\nrelated_targets: ["route:/pricing"]\n---\n\nThe pricing brief.\n');
  return root;
}

async function run(cwd, args) {
  let out = '';
  let err = '';
  const code = await runSurfaceBrief(args, { cwd, env: { HOME: '/nowhere' }, out: (t) => (out += t), err: (t) => (err += t) });
  return { code, out, err };
}

describe('surface-brief, read only', () => {
  test('list names every brief; read finds one by its file or a mapped target', async () => {
    const root = project();
    const list = JSON.parse((await run(root, ['list'])).out);
    expect(list).toEqual([
      { slug: 'pricing', path: '.impeccable/surfaces/pricing.md', primaryTarget: 'src/pages/pricing.astro', relatedTargets: ['route:/pricing'] },
      { slug: 'src-pages-index-astro', path: '.impeccable/surfaces/src-pages-index-astro.md', primaryTarget: 'src/pages/index.astro', relatedTargets: [] },
    ]);
    expect((await run(root, ['read', 'src/pages/index.astro'])).out).toContain('The home brief.');
    expect((await run(root, ['read', 'route:/pricing'])).out).toContain('The pricing brief.');
    expect((await run(root, ['path', 'src/pages/index.astro'])).out).toBe('.impeccable/surfaces/src-pages-index-astro.md\n');
  });

  test('an unresolved read exits 2 with the candidates; write is refused; a bad command shows the usage', async () => {
    const root = project();
    const amb = await run(root, ['read']);
    expect(amb.code).toBe(2);
    expect(JSON.parse(amb.err)).toHaveLength(2);
    expect((await run(root, ['write', 'src/x.astro', 'b.md'])).code).toBe(2);
    expect(await run(root, ['path'])).toEqual({ code: 1, out: '', err: 'surface brief path requires a concrete target\n' });
    expect((await run(root, ['nope'])).err).toBe('usage: design-harness impeccable surface-brief <path|list|read> [target]\n');
  });
});
