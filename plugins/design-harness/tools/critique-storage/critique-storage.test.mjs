import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { legacySlugFromTarget, slugFromTarget } from '../../lib/target/project.mjs';
import {
  insertClosedFlag,
  isReadySlug,
  isSnapshotName,
  jsNumber,
  nowFilenameStamp,
  parseFrontmatter,
  parseSerdeJson,
  resolveTargetIdentity,
  runCritiqueStorage,
} from './critique-storage.mjs';

const CLOCK = Date.UTC(2026, 4, 12, 18, 30, 0, 123); // 2026-05-12T18:30:00.123Z
const roots = [];
afterEach(() => {
  while (roots.length) rmSync(roots.pop(), { recursive: true, force: true });
});

function project(files = {}) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'dh-critique-')));
  roots.push(root);
  mkdirSync(join(root, '.git'));
  for (const [rel, body] of Object.entries({ 'PRODUCT.md': '# P\n', 'src/App.tsx': 'x\n', 'body.md': '\n# Critique\n\n', ...files })) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), body);
  }
  return root;
}
const critiqueDir = (root) => join(root, '.design-harness', 'critique');
const snapshot = (root, name, body) => {
  mkdirSync(critiqueDir(root), { recursive: true });
  writeFileSync(join(critiqueDir(root), name), body);
};

async function run(cwd, args, { env = {}, now = CLOCK } = {}) {
  let out = '';
  let err = '';
  const code = await runCritiqueStorage(args, { cwd, env: { HOME: '/nonexistent-home', ...env }, out: (s) => (out += s), err: (s) => (err += s), now: () => now });
  return { code, out, err };
}

describe('pure helpers', () => {
  it('names snapshots with an optional fixed-width collision suffix', () => {
    expect(isSnapshotName('2026-05-12T18-30-00Z__slug.md')).toBe(true);
    expect(isSnapshotName('2026-05-12T18-30-00Z~0001__slug.md')).toBe(true);
    expect(isSnapshotName('2026-05-12T18-30-00Z~001__slug.md')).toBe(false);
    expect(isSnapshotName('2026-05-12T18-30-00Z__slug.txt')).toBe(false);
    expect(isSnapshotName('2026-05-12T18-30-00Z__.md')).toBe(false);
  });

  it('stamps file names to the second, in UTC', () => {
    expect(nowFilenameStamp(CLOCK)).toBe('2026-05-12T18-30-00Z');
  });

  it('identifies files by absolute path and URLs by origin and path', () => {
    expect(resolveTargetIdentity('src/App.tsx', '/work')).toBe(`file:${resolve('/work', 'src/App.tsx')}`);
    expect(resolveTargetIdentity('http://example.com/pricing/', '/work')).toBe('url:http://example.com/pricing');
    expect(resolveTargetIdentity('http://example.com', '/work')).toBe('url:http://example.com/');
    expect(resolveTargetIdentity('HTTPS://Example.COM:443/a/./b/', '/work')).toBe('url:https://example.com/a/b');
    expect(resolveTargetIdentity('http://ex ample.com/', '/work')).toBe(null);
    expect(resolveTargetIdentity('', '/work')).toBe(null);
  });

  it('knows a ready slug', () => {
    expect(isReadySlug('foo-bar')).toBe(true);
    expect(isReadySlug('src/App.tsx')).toBe(false);
    expect(isReadySlug('')).toBe(false);
  });

  it('inserts the closed flag only into a frontmatter block', () => {
    expect(insertClosedFlag('---\nslug: x\n---\nbody\n')).toBe('---\nslug: x\nclosed: true\n---\nbody\n');
    expect(insertClosedFlag('---\r\nslug: x\r\n---\r\n')).toBe('---\r\nslug: x\nclosed: true\r\n---\r\n');
    expect(insertClosedFlag('no frontmatter here\n')).toBe('no frontmatter here\n');
  });

  it('reads frontmatter as the engine does', () => {
    const m = parseFrontmatter('---\r\na: "x: y"\nb: 007\nc: true\nd: "\\x"\ne\nf: plain: text\n---\nbody');
    expect(m.get('a')).toBe('x: y');
    expect(m.get('b').toJson()).toBe('7');
    expect(m.get('c')).toBe(true);
    expect(m.get('d')).toBe('"\\x"');
    expect(m.has('e')).toBe(false);
    expect(m.get('f')).toBe('plain: text');
    expect(parseFrontmatter('no block').size).toBe(0);
  });

  it('parses JSON strictly, keeping key order', () => {
    expect([...parseSerdeJson('{"b":1,"2":2,"b":3}').keys()]).toEqual(['b', '2']);
    expect(() => parseSerdeJson('{"a":1e400}')).toThrow();
    expect(() => parseSerdeJson('"\\ud800"')).toThrow();
    expect(() => parseSerdeJson('[01]')).toThrow();
  });

  it('reads a limit as Number() does, within the engine', () => {
    expect(jsNumber(' 3 ')).toBe(3);
    expect(jsNumber('')).toBe(0);
    expect(jsNumber('0x10')).toBe(16);
    expect(jsNumber('abc')).toBeNaN();
    expect(jsNumber('-Infinity')).toBe(-Infinity);
  });
});

describe('slug', () => {
  it('prints a slug, or fails with no stable slug', async () => {
    const root = project();
    expect(await run(root, ['slug', 'src/App.tsx'])).toEqual({ code: 0, out: 'src-app-tsx\n', err: '' });
    expect(await run(root, ['slug', 'https://Example.com/Pricing/'])).toEqual({ code: 0, out: 'example-com-pricing\n', err: '' });
    expect(await run(root, ['slug', ''])).toEqual({ code: 1, out: '', err: 'no stable slug for input\n' });
    expect((await run(root, ['slug'])).code).toBe(1);
  });
});

describe('write', () => {
  it('writes the frontmatter, the trimmed body and prints the path', async () => {
    const root = project();
    const meta = '{"score":31,"note":"a: b","tag":"#x","ok":true,"none":null,"list":[1,"a",null],"obj":{"a":1},"target_path":"/forged","timestamp":"first"}';
    const r = await run(root, ['write', 'src/App.tsx', 'body.md'], { env: { DESIGN_HARNESS_CRITIQUE_META: meta } });
    const file = join(critiqueDir(root), '2026-05-12T18-30-00Z__src-app-tsx.md');
    expect(r).toEqual({ code: 0, out: `${file}\n`, err: '' });
    const hash = 'sha256:' + (await import('node:crypto')).createHash('sha256').update('x\n').digest('hex');
    expect(readFileSync(file, 'utf8')).toBe(
      [
        '---',
        'score: 31',
        'note: "a: b"',
        'tag: "#x"',
        'ok: true',
        'list: 1,a,',
        'obj: [object Object]',
        'timestamp: 2026-05-12T18-30-00Z',
        `target_identity: "file:${join(root, 'src/App.tsx')}"`,
        `target_fingerprint: "${hash}"`,
        `target_path: ${join(root, 'src/App.tsx')}`,
        'slug: src-app-tsx',
        '---',
        '# Critique',
        '',
      ].join('\n'),
    );
  });

  it('keeps a second critique in the same second beside the first', async () => {
    const root = project();
    await run(root, ['write', 'home', 'body.md']);
    const r = await run(root, ['write', 'home', 'body.md']);
    expect(r.out).toBe(`${join(critiqueDir(root), '2026-05-12T18-30-00Z~0001__home.md')}\n`);
    expect(readdirSync(critiqueDir(root)).sort()).toEqual(['2026-05-12T18-30-00Z__home.md', '2026-05-12T18-30-00Z~0001__home.md']);
  });

  it('ignores metadata that is not a JSON object', async () => {
    const root = project();
    await run(root, ['write', 'home', 'body.md'], { env: { DESIGN_HARNESS_CRITIQUE_META: '[1,2]' } });
    expect(readFileSync(join(critiqueDir(root), '2026-05-12T18-30-00Z__home.md'), 'utf8')).toBe(`---\ntarget_identity: "file:${join(root, 'home')}"\ntimestamp: 2026-05-12T18-30-00Z\nslug: home\n---\n# Critique\n`);
  });

  it('fails on missing arguments and an unreadable body', async () => {
    const root = project();
    const usage = { code: 1, out: '', err: 'usage: write <slug-or-target> <body-file>\n' };
    expect(await run(root, ['write'])).toEqual(usage);
    expect(await run(root, ['write', 'home'])).toEqual(usage);
    expect(await run(root, ['write', 'home', 'nope.md'])).toEqual({ code: 1, out: '', err: "Error: ENOENT: no such file or directory, open 'nope.md'\n" });
    expect(await run(root, ['write', 'home', 'src'])).toEqual({ code: 1, out: '', err: 'Error: EISDIR: illegal operation on a directory, read\n' });
    expect(await run(root, ['write', 'home', 'body.md/x'])).toEqual({ code: 1, out: '', err: 'Error: Not a directory (os error 20)\n' });
  });

  it('writes under the workspace in a monorepo', async () => {
    const root = project({ 'package.json': '{"workspaces":["apps/*"]}', 'apps/portal/package.json': '{}', 'apps/portal/src/App.tsx': 'x' });
    const r = await run(join(root, 'apps/portal/src'), ['write', 'App.tsx', '../../../body.md']);
    expect(r.out).toBe(`${join(root, 'apps/portal/.design-harness/critique/2026-05-12T18-30-00Z__app-tsx.md')}\n`);
  });
});

describe('latest', () => {
  it('prints the newest open snapshot, plain or as JSON', async () => {
    const root = project();
    await run(root, ['write', 'src/App.tsx', 'body.md'], { now: CLOCK - 60000 });
    await run(root, ['write', 'src/App.tsx', 'body.md']);
    const file = join(critiqueDir(root), '2026-05-12T18-30-00Z__src-app-tsx.md');
    const body = readFileSync(file, 'utf8');
    expect(await run(root, ['latest', 'src/App.tsx'])).toEqual({ code: 0, out: body, err: '' });
    const json = await run(root, ['latest', 'src/App.tsx', '--json']);
    expect(json.out).toBe(`${JSON.stringify({ snapshot_file: '2026-05-12T18-30-00Z__src-app-tsx.md', body }, null, 2)}\n`);
  });

  it('exits 2 with no snapshot, and 1 on bad arguments', async () => {
    const root = project();
    expect(await run(root, ['latest', 'home'])).toEqual({ code: 2, out: '', err: '' });
    const usage = { code: 1, out: '', err: 'usage: latest <slug-or-target> [--json]\n' };
    expect(await run(root, ['latest'])).toEqual(usage);
    expect(await run(root, ['latest', 'home', '--yaml'])).toEqual(usage);
  });

  it('closes a snapshot whose file has changed since', async () => {
    const root = project();
    await run(root, ['write', 'src/App.tsx', 'body.md']);
    appendFileSync(join(root, 'src/App.tsx'), 'changed\n');
    expect((await run(root, ['latest', 'src/App.tsx'])).code).toBe(2);
    expect(readFileSync(join(critiqueDir(root), '2026-05-12T18-30-00Z__src-app-tsx.md'), 'utf8')).toContain('\nclosed: true\n---');
  });

  it('refuses a ready slug that is also a local file of another target', async () => {
    const root = project({ home: 'x' });
    snapshot(root, '2026-05-12T18-30-00Z__home.md', '---\ntarget_identity: "url:https://example.com/home"\nslug: home\n---\n# Critique\n');
    expect(await run(root, ['latest', 'home'])).toEqual({ code: 2, out: '', err: 'ambiguous snapshot slug; use an explicit ./path or remove the local name collision\n' });
  });

  it('reads a URL snapshot as JSON', async () => {
    const root = project();
    snapshot(root, '2026-05-12T18-30-00Z__example-com-pricing.md', '---\ntarget_identity: "url:http://example.com/pricing"\nslug: example-com-pricing\n---\n# Critique\n');
    const r = await run(root, ['latest', 'http://example.com/pricing', '--json']);
    expect(r.code).toBe(0);
    expect(r.out).toContain('"snapshot_file": "2026-05-12T18-30-00Z__example-com-pricing.md"');
  });
});

describe('trend', () => {
  it('prints the last snapshots’ frontmatter as JSON', async () => {
    const root = project();
    for (let i = 0; i < 4; i++) snapshot(root, `2026-05-1${i}T10-00-00Z__home.md`, `---\nscore: ${i}\nbig: 123456789012345678901234\nslug: home\n---\n`);
    snapshot(root, 'notes__home.md', '---\nslug: home\n---\n');
    const r = await run(root, ['trend', 'home', '2']);
    expect(r).toEqual({ code: 0, out: '[\n  {\n    "score": 2,\n    "big": 1.2345678901234569e+23,\n    "slug": "home"\n  },\n  {\n    "score": 3,\n    "big": 1.2345678901234569e+23,\n    "slug": "home"\n  }\n]\n', err: '' });
    expect(JSON.parse((await run(root, ['trend', 'home'])).out)).toHaveLength(4);
    expect(JSON.parse((await run(root, ['trend', 'home', 'abc'])).out)).toHaveLength(4);
    expect(JSON.parse((await run(root, ['trend', 'home', '-1'])).out)).toHaveLength(3);
  });

  it('prints an empty list with no snapshots', async () => {
    expect(await run(project(), ['trend'])).toEqual({ code: 0, out: '[]\n', err: '' });
  });
});

describe('close', () => {
  it('closes only for the owning target, once', async () => {
    const root = project({ 'App.tsx': 'x' });
    const name = '2026-05-12T18-30-00Z__app-tsx.md';
    snapshot(root, name, `---\ntarget_identity: ${JSON.stringify(resolveTargetIdentity('App.tsx', root))}\nslug: app-tsx\n---\n# Critique\n`);
    expect((await run(root, ['close', 'Other.tsx', name])).code).toBe(2);
    expect(readFileSync(join(critiqueDir(root), name), 'utf8')).not.toContain('closed: true');
    expect(await run(root, ['close', 'App.tsx', name])).toEqual({ code: 0, out: `${join(critiqueDir(root), name)}\n`, err: '' });
    expect(readFileSync(join(critiqueDir(root), name), 'utf8')).toContain('closed: true');
    expect((await run(root, ['close', 'App.tsx', name])).code).toBe(2);
    expect((await run(root, ['latest', 'App.tsx'])).code).toBe(2);
  });

  it('fails on bad arguments, refuses a foreign file name, errors on a file without frontmatter', async () => {
    const root = project();
    const usage = { code: 1, out: '', err: 'usage: close <resolved-target> <snapshot-file>\n' };
    expect(await run(root, ['close'])).toEqual(usage);
    expect(await run(root, ['close', 'home', 'a', 'b'])).toEqual(usage);
    expect((await run(root, ['close', 'home', '../2026-05-12T10-00-00Z__home.md'])).code).toBe(2);
    expect((await run(root, ['close', 'home', '2026-05-12T10-00-00Z__home.md'])).code).toBe(2);
    snapshot(root, '2026-05-12T10-00-00Z__home.md', 'no frontmatter\n');
    expect(await run(root, ['close', 'home', '2026-05-12T10-00-00Z__home.md'])).toEqual({
      code: 1,
      out: '',
      err: `Error: Cannot close snapshot without frontmatter: ${join(critiqueDir(root), '2026-05-12T10-00-00Z__home.md')}\n`,
    });
  });
});

describe('long targets and their pre-hash slugs', () => {
  it('finds, trends and closes a legacy snapshot that records the target', async () => {
    const root = project();
    const target = 'https://example.com/a-very-long-directory-structure-with-many-segments/component-name';
    const legacy = legacySlugFromTarget(target, root);
    expect(legacy).not.toBe(slugFromTarget(target, root));
    const name = `2026-05-12T18-30-00Z__${legacy}.md`;
    snapshot(root, name, `---\ntarget_identity: ${JSON.stringify(resolveTargetIdentity(target, root))}\nslug: ${legacy}\n---\n# Legacy critique\n`);
    expect((await run(root, ['latest', target, '--json'])).out).toContain(name);
    expect((await run(root, ['trend', target, '5'])).out).toContain(legacy);
    expect((await run(root, ['close', target, name])).code).toBe(0);
    expect(readFileSync(join(critiqueDir(root), name), 'utf8')).toContain('closed: true');
  });

  it('needs a matching identity when two long targets share a legacy slug', async () => {
    const root = project();
    const target = 'https://example.com/first-prefix-that-is-long-enough/a-very-long-shared-tail/component-name';
    const collision = 'https://example.com/second-prefix-that-is-long-enough/a-very-long-shared-tail/component-name';
    const legacy = legacySlugFromTarget(target, root);
    expect(legacySlugFromTarget(collision, root)).toBe(legacy);
    const unidentified = `2026-05-12T18-30-00Z__${legacy}.md`;
    snapshot(root, unidentified, `---\nslug: ${legacy}\n---\n# Ambiguous legacy critique\n`);
    expect((await run(root, ['latest', target])).code).toBe(2);
    expect((await run(root, ['latest', collision])).code).toBe(2);
    expect((await run(root, ['trend', target, '5'])).out.trim()).toBe('[]');
    expect((await run(root, ['close', target, unidentified])).code).toBe(2);
    expect((await run(root, ['latest', legacy])).out).toContain('# Ambiguous legacy critique');
    expect((await run(root, ['close', legacy, unidentified])).code).toBe(0);

    const identified = `2026-05-12T18-31-00Z__${legacy}.md`;
    snapshot(root, identified, `---\ntarget_identity: ${JSON.stringify(resolveTargetIdentity(target, root))}\nslug: ${legacy}\n---\n# Identified\n`);
    expect((await run(root, ['latest', target])).code).toBe(0);
    expect((await run(root, ['latest', collision])).code).toBe(2);
    expect((await run(root, ['trend', collision, '5'])).out.trim()).toBe('[]');
    expect((await run(root, ['close', collision, identified])).code).toBe(2);
    expect((await run(root, ['close', target, identified])).code).toBe(0);
  });
});

it('prints its usage for no or an unknown subcommand', async () => {
  const usage = { code: 1, out: '', err: 'usage: design-harness critique-storage <slug|write|latest|trend|close> [args]\n' };
  expect(await run(project(), [])).toEqual(usage);
  expect(await run(project(), ['nope'])).toEqual(usage);
});
