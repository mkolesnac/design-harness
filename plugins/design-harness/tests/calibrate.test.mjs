import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { dueLine, faultsOf, lastResult, lookScript, mixedKey, outcome, overview, parseArgs, PLAIN_SENTENCE, plainPrompt, pluginPrompt, sessionArgs, sessionEnv, shareMoved } from './calibrateLib.mjs';
import { PLUGIN_ROOT } from './helpers.mjs';
import { bare, standalone, unnamed } from './standalonePage.mjs';

const SCRIPT = join(PLUGIN_ROOT, 'tests', 'calibrate.mjs');
const REPO_ROOT = join(PLUGIN_ROOT, '..', '..');
const LOG = join(REPO_ROOT, 'calibration', 'log.json');
const PRODUCTS = ['driftlatch', 'marrowby', 'ridgewick'];

describe('the arguments', () => {
  test('each command takes its own, and reveal an answer for every product', () => {
    expect(parseArgs(['prepare', '--commit', 'HEAD'], PRODUCTS)).toMatchObject({ command: 'prepare', commit: 'HEAD' });
    expect(parseArgs(['reveal', 'f', '--picks', 'A,same,bad', '--why', 'It moves.'], PRODUCTS)).toMatchObject({ folder: 'f', picks: ['A', 'same', 'bad'], why: 'It moves.' });
    for (const bad of [[], ['show'], ['due', 'f'], ['run'], ['run', 'f', '--effort', 'most'], ['blind', 'f', '--model', 'm'], ['reveal', 'f'], ['reveal', 'f', '--picks', 'A,B'], ['reveal', 'f', '--picks', 'A,B,C']]) {
      expect(() => parseArgs(bad, PRODUCTS), bad.join(' ')).toThrow();
    }
  });
});

describe('the letters and the picks', () => {
  test('no side is A for every product, and every other order is as likely', () => {
    const drawn = Array.from({ length: 600 }, (_, i) => Object.values(mixedKey(PRODUCTS, (i + 0.5) / 600)).map((k) => k.A).join());
    const counts = Object.values(Object.groupBy(drawn, (d) => d)).map((d) => d.length);
    expect(counts).toEqual([100, 100, 100, 100, 100, 100]);
    expect(drawn).not.toContain('plugin,plugin,plugin');
    expect(drawn).not.toContain('plain,plain,plain');
    for (const r of [0, 0.999999]) for (const k of Object.values(mixedKey(PRODUCTS, r))) expect(Object.values(k).sort()).toEqual(['plain', 'plugin']);
  });
  test('only a side picked for most products, with the other picked for none, is clearly better', () => {
    const key = Object.fromEntries(PRODUCTS.map((p) => [p, { A: 'plugin', B: 'plain' }]));
    expect(outcome(PRODUCTS, ['B', 'B', 'B'], key).follows).toMatch(/^the plain sentence is clearly better: .*take out/);
    expect(outcome(PRODUCTS, ['B', 'bad', 'B'], key)).toMatchObject({ better: { driftlatch: 'plain', marrowby: 'bad', ridgewick: 'plain' }, plugin: 0, plain: 2, follows: expect.stringContaining('take out') });
    expect(outcome(PRODUCTS, ['A', 'A', 'same'], key).follows).toMatch(/^the plugin is clearly better/);
    for (const unclear of [['B', 'B', 'A'], ['A', 'A', 'B'], ['B', 'same', 'same'], ['same', 'same', 'same']]) expect(outcome(PRODUCTS, unclear, key).follows).toMatch(/^no side/);
  });
});

describe('when it is due', () => {
  const last = { date: '2027-01-01' };
  test('from five changes, or once more than a third of the text moved', () => {
    expect(dueLine({ changes: 4, share: 0.2, last })).toMatch(/^not due: since the comparison of 2027-01-01, 4 changes/);
    expect(dueLine({ changes: 5, share: 0.01, last })).toMatch(/^due: /);
    expect(dueLine({ changes: 1, share: 0.4, last })).toMatch(/^due: .* 1 change to .* 40 % of it new or gone/);
  });
  test('a line broken elsewhere moves nothing, a sentence rewritten counts on both sides', () => {
    expect(shareMoved('One thing. Another\nthing.', 'One\nthing. Another thing.')).toBe(0);
    expect(shareMoved('Same text. Old words.', 'Same text. New words.')).toBeCloseTo(0.5, 1);
    expect(shareMoved('All old.', 'All new.')).toBe(1);
    expect(shareMoved('', 'All new.')).toBe(1);
  });
  test('the log holds each comparison with what the next one is measured from', () => {
    const log = JSON.parse(readFileSync(LOG, 'utf8'));
    expect(log.length).toBeGreaterThan(0);
    for (const entry of log) {
      expect(entry).toMatchObject({ date: expect.stringMatching(/^\d{4}-\d\d-\d\d$/), commit: expect.stringMatching(/^[0-9a-f]{40}$/), model: expect.any(String), effort: expect.any(String) });
      expect(Object.keys(entry.better).sort()).toEqual(PRODUCTS);
      for (const b of Object.values(entry.better)) expect(['plugin', 'plain', 'same', 'bad']).toContain(b);
    }
  });
});

describe('what each side is told', () => {
  const create = readFileSync(join(PLUGIN_ROOT, 'docs', 'site', 'create.md'), 'utf8');
  test("the plugin's side is sent to steps of create.md that are there, and departs from words that are", () => {
    const three = create.indexOf('\n## 3 — The product, and the starter');
    const four = create.indexOf('\n## 4 — Three homepages');
    const part = create.slice(four, create.indexOf('\n## 5 — '));
    expect(three).toBeGreaterThan(0);
    expect(four).toBeGreaterThan(three);
    expect(part).toContain('Three are drawn by lot');
    expect(part).toContain('`home-1`, `home-2`, `home-3`');
    expect(part.replace(/\s+/g, ' ')).toContain('up to 10 images');
    const prompt = pluginPrompt({ pluginRoot: '/p', work: '/w', page: 'home-2', images: 3, finished: '/f/finished' });
    expect(prompt).toContain('only the one of home-2 is built');
    expect(prompt).toContain('"up to 3 images" in place of "up to 10 images"');
    expect(prompt).not.toMatch(/undefined|comparison|calibrat|plain/i);
  });
  test('the plain side gets one sentence, and nothing of how the plugin designs', () => {
    const prompt = plainPrompt({ pluginRoot: '/p', name: 'n584', images: 3 });
    expect(prompt.startsWith(`${PLAIN_SENTENCE}\n`)).toBe(true);
    expect(prompt).not.toMatch(/undefined|docs\/|comparison|calibrat|create-site/i);
  });
  test('only the plugin\'s side loads the plugin, and neither what the owner has installed or noted', () => {
    const given = { pluginRoot: '/p', work: '/w', model: 'm', effort: 'high', deny: ['/home/o/repos/**'] };
    const plugin = sessionArgs({ ...given, side: 'plugin' });
    const plain = sessionArgs({ ...given, side: 'plain' });
    expect(plugin[plugin.indexOf('--plugin-dir') + 1]).toBe('/p');
    expect(plain).not.toContain('--plugin-dir');
    expect(plain).toContain('--safe-mode');
    for (const args of [plugin, plain]) {
      expect(args[args.indexOf('--setting-sources') + 1]).toBe('project,local');
      expect(args).toContain('--strict-mcp-config');
      expect(args.at(-1)).toBe('Read(//home/o/repos/**)');
    }
    const env = sessionEnv({ PATH: '/bin:/x/.claude/plugins/cache/d/bin:/usr/bin', HOME: '/home/o', CLAUDE_EFFORT: 'max', DESIGN_HARNESS_ROOT: '/r', OPENAI_API_KEY: 'k' }, { short: '/tmp/s', cap: '/c.mjs', pictures: '/pics', images: 3 });
    expect(env).toMatchObject({ PATH: '/bin:/usr/bin', HOME: '/home/o', CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1', PWTEST_DAEMON_SESSION_DIR: '/tmp/s/d', NODE_OPTIONS: '--import=/c.mjs', PICTURE_CAP: '3' });
    for (const gone of ['CLAUDE_EFFORT', 'DESIGN_HARNESS_ROOT', 'OPENAI_API_KEY']) expect(env).not.toHaveProperty(gone);
  });
  test('the cap lets a page make its pictures and no more, and a failed call costs none', () => {
    const dir = mkdtempSync(join(tmpdir(), 'picture-cap-'));
    const pictures = join(dir, 'pictures');
    mkdirSync(pictures);
    const before = join(dir, 'before.mjs');
    writeFileSync(before, 'let n = 0; globalThis.fetch = async (u) => ({ ok: !String(u).includes("images") || ++n !== 1 });');
    const script = `const said = []; for (let i = 0; i < 5; i++) { try { said.push((await fetch('https://api.openai.com/v1/images/generations')).ok); } catch (e) { said.push(e.message); } } said.push((await fetch('https://example.com/')).ok); console.log(JSON.stringify(said));`;
    const r = spawnSync('node', [`--import=${before}`, `--import=${join(PLUGIN_ROOT, 'tests', 'imageCap.mjs')}`, '--input-type=module', '-e', script], { encoding: 'utf8', env: { ...process.env, PICTURE_CAP_FOLDER: pictures, PICTURE_CAP: '3' } });
    expect(JSON.parse(r.stdout)).toEqual([false, true, true, true, 'up to 3 images: all 3 are made', true]);
    rmSync(dir, { recursive: true });
  });
});

describe('a session\'s end', () => {
  test('the last result counts, with the most it cost; a line half written does not', () => {
    const line = (v) => JSON.stringify({ type: 'result', is_error: false, ...v });
    expect(lastResult('{"type":"system"}\n')).toBe(null);
    expect(lastResult(`${line({ total_cost_usd: 1 })}\n${line({ total_cost_usd: 3 })}\n{"type":"result","is_er`)).toEqual({ error: false, cost: 3 });
    expect(lastResult(line({ is_error: true, total_cost_usd: 2 }))).toEqual({ error: true, cost: 2 });
  });
});

describe('the page in one form', () => {
  const made = async (files, options = {}) => {
    const dir = mkdtempSync(join(tmpdir(), 'standalone-'));
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(join(dir, 'site', name, '..'), { recursive: true });
      writeFileSync(join(dir, 'site', name), text);
    }
    const out = join(dir, 'out');
    const missing = await standalone({ page: join(dir, 'site', options.page ?? 'index.html'), root: join(dir, 'site'), out, ...options.with });
    const html = readFileSync(join(out, 'index.html'), 'utf8');
    const names = readdirSync(join(out, 'a'));
    const texts = Object.fromEntries(names.map((n) => [n, readFileSync(join(out, 'a', n), 'utf8')]));
    const read = (ext) => names.filter((n) => n.endsWith(ext)).map((n) => texts[n]).join('\n');
    rmSync(dir, { recursive: true });
    return { missing, html, names, read };
  };
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"><!-- by astro --><path d="M0 0"/></svg>';

  test("a site's build and a folder of files both come out as index.html and a/, every address relative and nothing said of the maker", async () => {
    const { missing, html, names, read } = await made({
      'home-2/index.html': '<!doctype html><html><head><meta name="generator" content="Astro v7"><!-- made --><link rel="stylesheet" href="/_astro/home-2.x.css"><script type="module" src="/_astro/m.js"></script></head>'
        + '<body data-astro-cid-abcdefgh><img src="/_astro/p.svg" srcset="/_astro/p.svg 1x"><div style="background:url(/_astro/p.svg)"></div><a href="/pricing">Prices</a><a href="/home-2/#how">How</a><a href="https://example.com/">Out</a><form action="/send"></form></body></html>',
      '_astro/home-2.x.css': '/* the builder */ .a { background: url("./p.svg"); --tw-ring: 1px }',
      '_astro/m.js': 'import { b } from "./n.js"; /* why */ b("/_astro/p.svg");',
      '_astro/n.js': 'export const b = (x) => console.log(x);',
      '_astro/p.svg': svg,
    }, { page: 'home-2/index.html', with: { last: '<i>back</i>' } });
    expect(missing).toEqual([]);
    expect(html).not.toMatch(/astro|home-2|made|generator/i);
    expect(html).toMatch(/<a href="#not-built">Prices<\/a><a href="#how">How<\/a><a href="https:\/\/example\.com\/">/);
    expect(html).toMatch(/<form><\/form><i>back<\/i><\/body>/);
    expect(html).toMatch(/<script src="a\/[0-9a-f]{10}\.js" defer>/);
    expect(names.filter((n) => n.endsWith('.svg'))).toHaveLength(1);
    expect(read('.svg')).not.toContain('astro');
    expect(read('.css')).not.toMatch(/the builder|--tw-/);
    expect(read('.css')).toMatch(/url\("[0-9a-f]{10}\.svg"\)/);
    expect(read('.js')).toMatch(/"a\/[0-9a-f]{10}\.svg"/);
    expect(read('.js')).not.toMatch(/import|why/);
  });
  test("another host's stylesheet and its fonts are kept beside the page, and what nothing holds is named", async () => {
    const asked = [];
    const fetch = async (url) => {
      asked.push(url);
      if (url.endsWith('.woff2')) return new Response('wOF2 font', { headers: { 'content-type': 'font/woff2' } });
      return new Response('@font-face{font-family:F;src:url(https://fonts.example/f.woff2)}');
    };
    const { missing, html, names } = await made({ 'index.html': '<head><link rel="stylesheet" href="https://fonts.example/css?family=F&amp;display=swap"></head><body><img src="gone.png"></body>' }, { with: { fetch } });
    expect(asked).toEqual(['https://fonts.example/css?family=F&display=swap', 'https://fonts.example/f.woff2']);
    expect(names.map((n) => n.split('.')[1]).sort()).toEqual(['css', 'woff2']);
    expect(html).not.toContain('fonts.example');
    expect(missing).toEqual(['gone.png']);
  });
  test('a picture loses the words in it, and another file stays as it is', () => {
    const chunk = (type, data) => {
      const b = Buffer.alloc(12 + data.length);
      b.writeUInt32BE(data.length, 0);
      b.write(type, 4, 'latin1');
      b.write(data, 8, 'latin1');
      return b;
    };
    const head = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(bare(Buffer.concat([head, chunk('IHDR', 'x'), chunk('tEXt', 'the prompt'), chunk('IEND', '')]))).toEqual(Buffer.concat([head, chunk('IHDR', 'x'), chunk('IEND', '')]));
    expect(bare(Buffer.from('words'))).toEqual(Buffer.from('words'));
    expect(unnamed('.c[data-astro-cid-abcdefgh] .astro-abcdefgh home-1')).toBe('.c[data-c-abcdefgh] .c-abcdefgh page');
  });
});

describe('what is broken', () => {
  const at = (faults, words = 100) => [{ width: 1440, words, faults }];
  const look = (built, copy, missing = []) => ({ product: 'marrowby', letter: 'A', built, copy, missing });
  test("a fault of the page as built is the page's own, one of the copy alone is the copying's", () => {
    expect(faultsOf([look(at([]), at([]))])).toEqual({ own: [], copied: [] });
    expect(faultsOf([look(at(['404: http://localhost:1/x.png']), at(['404: http://localhost:2/y.png']))])).toEqual({ own: ['Marrowby, page A, 1440 px wide: 404: http://localhost:2/y.png'], copied: [] });
    expect(faultsOf([look(at([]), at(['script error: x is not defined']))]).copied).toHaveLength(1);
    expect(faultsOf([look(at([]), at([], 60))]).copied).toEqual(['Marrowby, page A, 1440 px wide: 60 words, 100 as built']);
    expect(faultsOf([look(at([]), at([]), ['/a.css'])]).copied).toEqual(['Marrowby, page A: 1 file it names not found']);
  });
  test("the browser's script and the overview parse, and the overview names no side", () => {
    expect(() => new Function(`return ${lookScript([{ id: 'x', url: 'http://localhost/', shot: '/s.png' }])}`)).not.toThrow();
    const html = overview(PRODUCTS, Object.fromEntries(PRODUCTS.map((p) => [p, 'What it is.'])));
    expect(html.match(/href="(driftlatch|marrowby|ridgewick)\/[ab]\/index\.html"/g)).toHaveLength(6);
    expect(html).not.toMatch(/plugin|plain/);
  });
});

test('from prepare to reveal: six clean sessions, one left open and one failed, the letters kept, the key told only after the picks', () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'calibrate-')));
  const bin = join(dir, 'bin');
  const log = join(dir, 'log.json');
  const broken = join(dir, 'broken');
  mkdirSync(bin);
  writeFileSync(log, readFileSync(LOG));
  const program = (name, text) => {
    writeFileSync(join(bin, name), `#!/usr/bin/env node\n${text}`);
    chmodSync(join(bin, name), 0o755);
  };
  program('claude', `
const fs = require('node:fs');
const prompt = fs.readFileSync(0, 'utf8');
const result = { type: 'result', is_error: false, total_cost_usd: 1 };
if (prompt.startsWith('You are the session')) {
  const home = /the one of (home-\\d)/.exec(prompt)[1];
  fs.mkdirSync('site/src/pages', { recursive: true });
  fs.writeFileSync('site/src/pages/' + home + '.astro', 'page');
  fs.writeFileSync('site/build.js', "const fs = require('node:fs'); fs.mkdirSync('dist/" + home + "', { recursive: true }); fs.writeFileSync('dist/" + home + "/index.html', '<meta name=\\"generator\\" content=\\"Astro\\"><body>made</body>');");
  fs.writeFileSync('site/package.json', JSON.stringify({ scripts: { build: 'node build.js' } }));
  console.log(JSON.stringify(result));
  fs.writeFileSync(/the word done into (\\S+)\\.\\n/.exec(prompt)[1], 'done');
  setTimeout(() => {}, 1e8);
} else {
  const fails = /marrowby$/.test(process.cwd()) && fs.existsSync(${JSON.stringify(broken)});
  fs.mkdirSync('homepage');
  fs.writeFileSync('homepage/index.html', '<body>made</body>');
  console.log(JSON.stringify({ ...result, is_error: fails }));
}
`);
  program('playwright-cli', `
if (process.argv[4] === 'run-code') {
  const script = require('node:fs').readFileSync(process.argv[5].split('=')[1], 'utf8');
  const jobs = JSON.parse(/const job of (\\[.*\\])\\) \\{/.exec(script)[1]);
  Promise.all(jobs.map(async (j) => ({ id: j.id, width: 1440, words: 1, faults: (await fetch(j.url)).ok ? [] : ['404: ' + j.url] })))
    .then((found) => console.log('### Result\\n' + JSON.stringify(JSON.stringify(found))));
}
`);
  const env = { ...process.env, HOME: dir, PATH: `${bin}:${process.env.PATH}`, CALIBRATION_LOG: log, CALIBRATION_QUIET_MS: '300' };
  const calibrate = (...args) => spawnSync('node', [SCRIPT, ...args], { encoding: 'utf8', env });

  const prepared = calibrate('prepare', '--commit', 'HEAD');
  expect(prepared.stderr).toBe('');
  const folder = /^folder: (.*)$/m.exec(prepared.stdout)[1];
  expect(folder.startsWith(join(dir, '.cache', 'design-harness', 'scratch', 'calibration-'))).toBe(true);
  expect(existsSync(join(folder, 'plugin', 'docs', 'site', 'create.md'))).toBe(true);
  expect(existsSync(join(folder, 'plugin', 'tests'))).toBe(false);
  const { pages } = JSON.parse(readFileSync(join(folder, '.pages.json'), 'utf8'));
  for (const p of pages) {
    expect(existsSync(join(p.cwd, 'README.md'))).toBe(true);
    expect(prepared.stdout).not.toContain(p.name);
  }

  writeFileSync(broken, '');
  const first = calibrate('run', folder);
  expect(first.status).toBe(1);
  expect(first.stdout).toMatch(/^5 of 6 done on claude-opus-5-5, high effort: \d min, \$6\nnot done: [a-z]\d{3} /);
  expect(calibrate('blind', folder).stderr).toContain('1 of the pages are not done');
  rmSync(broken);
  expect(calibrate('run', folder).stdout).toMatch(/^6 of 6 done .*\$7\n$/);

  const shown = calibrate('blind', folder);
  expect(shown.stderr).toBe('');
  expect(shown.stdout).toBe(`${join(folder, 'blind', 'index.html')}\nnothing is broken on the pages\n`);
  const key = readFileSync(join(folder, '.key.json'), 'utf8');
  for (const p of PRODUCTS) for (const l of ['a', 'b']) expect(readFileSync(join(folder, 'blind', p, l, 'index.html'), 'utf8')).toMatch(/^<body>made<a id="all-pages"/);
  calibrate('blind', folder);
  expect(readFileSync(join(folder, '.key.json'), 'utf8')).toBe(key);
  expect(calibrate('run', folder).stderr).toContain('judged as they are');

  const before = JSON.parse(readFileSync(log, 'utf8'));
  const told = calibrate('reveal', folder, '--picks', 'A,B,same', '--why', 'It moves.');
  expect(told.stdout).toContain('ridgewick: A the ');
  const after = JSON.parse(readFileSync(log, 'utf8'));
  expect(after.slice(0, -1)).toEqual(before);
  expect(after.at(-1)).toMatchObject({ model: 'claude-opus-5-5', effort: 'high', images: 3, cost: 7, why: 'It moves.', better: { driftlatch: JSON.parse(key).driftlatch.A, marrowby: JSON.parse(key).marrowby.B, ridgewick: 'same' } });
  expect(calibrate('reveal', folder, '--picks', 'A,B,same').stderr).toContain('already');
  rmSync(dir, { recursive: true });
}, 120_000);
