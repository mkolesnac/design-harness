import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, test } from 'vitest';

import { filterFreshFindings, Parts, runContext } from './context.mjs';
import { extractPlatform, kebab, localeCompare, parseTargetPath, resolveProject } from './project.mjs';

/** A scratch project from { path: text }; a path ending in / is a folder. */
function project(files) {
  const root = mkdtempSync(join(tmpdir(), 'ctx-'));
  for (const [p, text] of Object.entries(files)) {
    if (p.endsWith('/')) mkdirSync(join(root, p), { recursive: true });
    else {
      mkdirSync(dirname(join(root, p)), { recursive: true });
      writeFileSync(join(root, p), text);
    }
  }
  return root;
}

async function context(cwd, args = [], env = {}) {
  let out = '';
  let err = '';
  const home = mkdtempSync(join(tmpdir(), 'ctx-home-'));
  const code = await runContext(args, {
    cwd,
    env: { HOME: home, IMPECCABLE_STALENESS_CACHE: join(home, 'stale.json'), PATH: '', ...env },
    out: (t) => (out += t),
    err: (t) => (err += t),
    probe: () => [],
  });
  return { code, out, err, home };
}

const STAMP = '<!-- impeccable:product-schema 1 -->';

describe('the records and the directives', () => {
  test('a project with PRODUCT.md and DESIGN.md: both inlined, then the resolved context and the standing directives, in order', async () => {
    const root = project({ '.git/': '', 'PRODUCT.md': `# P\n\n${STAMP}\n`, 'DESIGN.md': '# D\n' });
    const r = await context(root, ['--target', 'src']);
    expect(r.code).toBe(0);
    const heads = r.out.split('\n\n---\n\n').map((p) => p.split(/[\n:]/)[0]);
    expect(heads).toEqual(['# PRODUCT.md', '# DESIGN.md', 'RESOLVED_CONTEXT', 'MANUAL_DETECTOR_REQUIRED', 'AUTONOMY_DIRECTIVE_CHECK', 'SUBAGENT_AUTHORIZATION', 'IMAGE_TOOLS']);
    const resolved = JSON.parse(r.out.split('RESOLVED_CONTEXT:\n')[1].split('\n\n---')[0]);
    expect(resolved).toMatchObject({ targetPath: 'src', targetExists: false, projectRoot: root, repoRoot: root, productPath: 'PRODUCT.md', designPath: 'DESIGN.md', surfaceBriefReason: 'not-found', platform: null });
    expect(r.out).toContain('IMAGE_TOOLS: no image converter found');
    expect(r.out.endsWith('\n')).toBe(true);
  });

  test('an OpenAI key adds IMAGE_GEN_AVAILABLE naming the plugin\'s command; no line ever names an update', async () => {
    const root = project({ '.git/': '', 'PRODUCT.md': `# P\n\n${STAMP}\n` });
    const r = await context(root, [], { OPENAI_API_KEY: 'sk-test' });
    expect(r.out).toContain('`design-harness impeccable generate-image --prompt "..." --out <file>` (gpt-image-2.5-flare');
    expect(r.out).toContain('NO_LOOK_YET: PRODUCT.md exists, but there is no DESIGN.md and no look in code yet');
    expect(r.out).not.toMatch(/reference\/|BUILD_PATH|buildPath/);
    expect(r.out).not.toContain('UPDATE_AVAILABLE');
  });

  test('no PRODUCT.md: the plugin\'s line first, pointing at the setup, not at Impeccable\'s init', async () => {
    const r = await context(project({ '.git/': '' }));
    expect(r.out.startsWith('NO_PRODUCT_MD: This folder has no PRODUCT.md, so there is no product truth to judge against.')).toBe(true);
    expect(r.out).not.toMatch(/reference\/|INIT_REQUIRED/);
  });

  test('a native platform drops the detector line', async () => {
    const r = await context(project({ '.git/': '', 'PRODUCT.md': `# P\n\n${STAMP}\n\n## Platform\niOS and Android\n` }));
    expect(r.out).not.toContain('MANUAL_DETECTOR_REQUIRED');
    expect(r.out).toContain('"platform": "adaptive"');
  });

  test('a bare --target is refused', async () => {
    const r = await context(project({}), ['--target']);
    expect(r).toMatchObject({ code: 1, out: '', err: '--target requires a path value.\n' });
  });

  test('a monorepo root without --target asks which workspace', async () => {
    const root = project({ '.git/': '', 'pnpm-workspace.yaml': 'packages:\n  - apps/*\n', 'apps/portal/package.json': '{"dependencies":{"astro":"1"}}', 'apps/api/package.json': '{}' });
    const r = await context(root);
    expect(r.out.startsWith('TARGET_SELECTION_REQUIRED:\n')).toBe(true);
    expect(r.out).toContain('"skippedNonUiWorkspaces": 1');
    expect(r.out).toContain('1 workspace without a UI signal');
  });

  test('stale records are reported once a week per project', async () => {
    const root = project({ '.git/': '', 'PRODUCT.md': '# P\n\n## Register\nbrand\n' });
    const first = await context(root);
    expect(first.out).toContain('CONTEXT_STALE:');
    expect(first.out).toContain('"id": "product-deprecated-register"');
    const cache = JSON.parse(readFileSync(join(first.home, 'stale.json'), 'utf8'));
    expect(Object.keys(cache.projects[root]).sort()).toEqual(['product-deprecated-register', 'product-schema-legacy']);
    const env = { IMPECCABLE_STALENESS_CACHE: join(first.home, 'stale.json') };
    expect((await context(root, [], env)).out).not.toContain('CONTEXT_STALE');
    expect((await context(root, [], { IMPECCABLE_NO_STALENESS_CHECK: '1' })).out).not.toContain('CONTEXT_STALE');
  });

  test('over the output budget, the largest document is replaced by a pointer', () => {
    const parts = new Parts();
    parts.doc('# PRODUCT.md', 'PRODUCT.md', 'short product');
    parts.doc('# DESIGN.md', 'DESIGN.md', 'd'.repeat(24000));
    parts.push('DIRECTIVE_TAIL');
    const out = parts.render();
    expect(out).toContain('# DESIGN.md\n\nDOCUMENT_NOT_INLINED: DESIGN.md (24000 characters)');
    expect(out.startsWith('# PRODUCT.md\n\nshort product\n\n---\n\n')).toBe(true);
    expect(out.endsWith('\n\n---\n\nDIRECTIVE_TAIL\n')).toBe(true);
  });

  test('a finding is fresh again after a week', () => {
    const home = mkdtempSync(join(tmpdir(), 'st-'));
    const env = { IMPECCABLE_STALENESS_CACHE: join(home, 's.json') };
    const f = [{ id: 'a', severity: 'mention' }, { id: 'b', severity: 'auto' }];
    expect(filterFreshFindings(env, f, '/p', 1000).map((x) => x.id)).toEqual(['b', 'a']);
    expect(filterFreshFindings(env, f, '/p', 2000).map((x) => x.id)).toEqual(['b']);
    expect(filterFreshFindings(env, f, '/p', 1000 + 7 * 86400000).map((x) => x.id)).toEqual(['b', 'a']);
  });
});

describe('project resolution', () => {
  test('the target flag forms', () => {
    expect(parseTargetPath(['--target', 'a'], true)).toBe('a');
    expect(parseTargetPath(['-t', 'b'], true)).toBe('b');
    expect(parseTargetPath(['--target=c'], true)).toBe('c');
    expect(parseTargetPath(['--target', '--x'], false)).toBe(null);
    expect(() => parseTargetPath(['--target='], true)).toThrow('--target requires a path value.');
  });

  test('a target inside a workspace resolves to that workspace', () => {
    const root = project({ '.git/': '', 'package.json': '{"workspaces":["apps/*"]}', 'apps/portal/src/x.tsx': '' });
    expect(resolveProject(root, { targetPath: 'apps/portal/src' }, { HOME: '/nowhere' })).toMatchObject({ projectRoot: join(root, 'apps/portal'), repoRoot: root, isMonorepo: true });
  });

  test('the platform field, the slugs and the engine\'s path order', () => {
    expect(extractPlatform('## Platform\n\niOS + Android\n')).toBe('adaptive');
    expect(extractPlatform('## Platform\nwindows\n')).toBe(null);
    expect(kebab('src/pages/Index.astro')).toBe('src-pages-index-astro');
    expect(kebab('a/'.repeat(40))).toMatch(/^[a-z-]+-[0-9a-f]{8}$/);
    expect(['b', 'A', '_x', 'a'].sort(localeCompare)).toEqual(['_x', 'a', 'A', 'b']);
  });
});
