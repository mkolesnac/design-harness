import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { FIXTURE_PROFILE } from './helpers.mjs';
import { argumentPages, assignLabels, BARS, commitLine, comparePage, compareSheets, copyName, fixtureSets, identityFor, KINDS, kindEntry, parseArgs, PICKS, readmeProductForTrial, restamp, sampleName, samplePrompt, sessionArgs, sessionEnd, sessionEnv, misplacedTrial, scratchDir, textToHtml, trialFolder, UsageError, verdict, wireframePage } from './trialLib.mjs';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'trial.mjs');

describe('the scratch folder', () => {
  test('a trial given no --out goes under the scratch folder, named for its kind and second', () => {
    expect(scratchDir('/Users/m')).toBe('/Users/m/.cache/design-harness/scratch');
    expect(scratchDir('/Users/m/')).toBe('/Users/m/.cache/design-harness/scratch');
    expect(misplacedTrial('/Users/m/repos/dh/trial', '/Users/m/repos/dh')).toMatch(/in the repository/);
    expect(misplacedTrial('/Users/m/repos/dh', '/Users/m/repos/dh')).toMatch(/in the repository/);
    expect(misplacedTrial('/Users/m/repos/dh-trial-look', '/Users/m/repos/dh')).toMatch(/beside the repository/);
    expect(misplacedTrial('/Users/m/.cache/design-harness/scratch/t', '/Users/m/dh')).toBeNull();
    expect(misplacedTrial('/Users/m/repos', '/Users/m/repos/dh')).toMatch(/beside the repository/);
    expect(misplacedTrial('/tmp/t', '/Users/m/repos/dh')).toBeNull();
    expect(trialFolder('/Users/m', 'look', new Date('2026-12-21T09:05:59Z'))).toBe('/Users/m/.cache/design-harness/scratch/trial-look-2026-12-21-09-05-59');
  });
});

describe('parseArgs', () => {
  test('prepare takes the kind, the base, the intent and a folder; two samples by default, one for look', () => {
    expect(parseArgs(['prepare', '--kind', 'look', '--base', 'main', '--intent', 'improves', '--out', '/tmp/t'])).toMatchObject({
      command: 'prepare', kind: 'look', base: 'main', intent: 'improves', out: '/tmp/t', samples: 1,
    });
    expect(parseArgs(['prepare', '--kind', 'look', '--base', 'main', '--intent', 'improves', '--out', 'd', '--samples', '2']).samples).toBe(2);
    expect(parseArgs(['prepare', '--kind', 'page', '--base', 'main', '--intent', 'improves', '--out', 'd']).samples).toBe(2);
    expect(parseArgs(['prepare', '--kind', 'picture', '--base', 'HEAD', '--intent', 'no-harm', '--out', 'd', '--samples', '3']).samples).toBe(3);
    expect(parseArgs(['prepare', '--kind', 'readme', '--base', 'main', '--intent', 'improves', '--out', 'd']).kind).toBe('readme');
    expect(parseArgs(['prepare', '--kind', 'arguments', '--base', 'main', '--intent', 'improves', '--out', 'd']).kind).toBe('arguments');
  });
  test('prepare refuses an unknown kind or intent, a missing base or folder', () => {
    expect(() => parseArgs(['prepare', '--kind', 'ui', '--base', 'main', '--intent', 'improves', '--out', 'd'])).toThrow(/--kind is one of/);
    expect(() => parseArgs(['prepare', '--kind', 'hero', '--base', 'main', '--intent', 'improves', '--out', 'd'])).toThrow(UsageError);
    expect(() => parseArgs(['prepare', '--kind', 'look', '--base', 'main', '--intent', 'better', '--out', 'd'])).toThrow(UsageError);
    expect(() => parseArgs(['prepare', '--kind', 'look', '--intent', 'improves', '--out', 'd'])).toThrow(/--base/);
    expect(parseArgs(['prepare', '--kind', 'look', '--base', 'main', '--intent', 'improves']).out).toBeUndefined();
    expect(() => parseArgs(['prepare', '--kind', 'look', '--base', 'main', '--intent', 'improves', '--out', 'd', '--samples', '0'])).toThrow(/--samples/);
  });
  test('run, blind and reveal take the folder; run takes the model and the effort, reveal the pick', () => {
    expect(parseArgs(['run', 'd', '--model', 'm', '--effort', 'high'])).toMatchObject({ command: 'run', out: 'd', model: 'm', effort: 'high' });
    expect(() => parseArgs(['run', 'd', '--effort', 'high'])).toThrow(/run takes --model/);
    expect(() => parseArgs(['run', 'd', '--model', 'm'])).toThrow(/run takes --effort/);
    expect(() => parseArgs(['run', 'd', '--model', 'm', '--effort', 'hard'])).toThrow(/run takes --effort/);
    expect(() => parseArgs(['blind', 'd', '--effort', 'high'])).toThrow(/blind takes no --effort/);
    expect(() => parseArgs(['blind', 'd', '--model', 'm'])).toThrow(/blind takes no --model/);
    expect(parseArgs(['blind', 'd'])).toMatchObject({ command: 'blind', out: 'd' });
    expect(parseArgs(['reveal', 'd', '--pick', 'same'])).toMatchObject({ command: 'reveal', pick: 'same' });
    expect(() => parseArgs(['reveal', 'd', '--pick', 'Z'])).toThrow(UsageError);
    expect(() => parseArgs(['run', '--model', 'm', '--effort', 'high'])).toThrow(UsageError);
    expect(() => parseArgs(['judge', 'd'])).toThrow(UsageError);
  });
  test('reveal takes --bar with a picked side, and only there', () => {
    expect(parseArgs(['reveal', 'd', '--pick', 'X', '--bar', 'good'])).toMatchObject({ pick: 'X', bar: 'good' });
    expect(parseArgs(['reveal', 'd', '--pick', 'Y', '--bar', 'less-bad'])).toMatchObject({ pick: 'Y', bar: 'less-bad' });
    expect(parseArgs(['reveal', 'd', '--pick', 'bad'])).toMatchObject({ pick: 'bad' });
    for (const pick of ['X', 'Y']) {
      expect(() => parseArgs(['reveal', 'd', '--pick', pick])).toThrow(UsageError);
      expect(() => parseArgs(['reveal', 'd', '--pick', pick])).toThrow(/takes --bar good\|less-bad/);
      expect(() => parseArgs(['reveal', 'd', '--pick', pick, '--bar', 'great'])).toThrow(UsageError);
    }
    for (const pick of ['same', 'bad']) {
      for (const bar of BARS) expect(() => parseArgs(['reveal', 'd', '--pick', pick, '--bar', bar])).toThrow(UsageError);
      expect(() => parseArgs(['reveal', 'd', '--pick', pick, '--bar', 'good'])).toThrow(/picked no side/);
    }
  });
  test('the other commands refuse --bar', () => {
    expect(() => parseArgs(['blind', 'd', '--bar', 'good'])).toThrow(/blind takes no --bar/);
    expect(() => parseArgs(['run', 'd', '--model', 'm', '--effort', 'high', '--bar', 'good'])).toThrow(/run takes no --bar/);
    expect(() => parseArgs(['prepare', '--kind', 'look', '--base', 'main', '--intent', 'improves', '--out', 'd', '--bar', 'good'])).toThrow(/prepare takes no --bar/);
  });
});

describe('the scratch project', () => {
  test('restamp moves the fixture facts\' stamp to the scratch commit', () => {
    const facts = readFileSync(join(FIXTURE_PROFILE, 'docs', 'product-facts.md'), 'utf8');
    const out = restamp(facts, '2026-12-11', 'abcdef123');
    expect(out).toContain('Verified against the code: 2026-12-11, at commit abcdef123');
    expect(out).not.toContain('0a1b2c3d4');
    expect(() => restamp('# Facts\n', '2026-12-11', 'abc')).toThrow(/stamp/);
  });
  test('identityFor empties the identity of its pages and its look for a look or an arguments trial, and leaves it as built for a page trial', () => {
    const identity = readFileSync(join(FIXTURE_PROFILE, 'site', 'IDENTITY.md'), 'utf8');
    const headings = (t) => t.split('\n').filter((l) => /^#{1,2} /.test(l));
    expect(identity).toContain('| Homepage | `/` |');
    for (const kind of ['look', 'arguments']) {
      const opened = identityFor(kind, identity);
      expect(headings(opened)).toEqual(headings(identity));
      expect(opened).not.toContain('| Homepage |');
      expect(opened).toMatch(/^- \*\*Fixed\*\* — nothing yet\.$/m);
      expect(opened).toMatch(/## Built so far\n\nNothing built in a look yet\.\n$/);
    }
    expect(identityFor('page', identity)).toBe(identity);
    expect(() => identityFor('look', '# The site\n')).toThrow(/no „Pages" section/);
  });
  test("a README trial opens the fixture README's top picture, so the stage renders two directions; the diagram and the rest stay", () => {
    const product = readFileSync(join(FIXTURE_PROFILE, 'docs', 'readme', 'PRODUCT.md'), 'utf8');
    const out = readmeProductForTrial(product);
    expect(product).toMatch(/top picture/);
    expect(out).not.toMatch(/top picture/);
    expect(out).not.toContain('demo@example.com');
    expect(out).toMatch(/^## Pictures\n\n- One diagram: the two packages/m);
    expect(out).toContain('## Design-run instructions');
    expect(out.split('\n').filter((l) => /^## /.test(l))).toEqual(product.split('\n').filter((l) => /^## /.test(l)));
    expect(() => readmeProductForTrial(out)).toThrow(/nothing to open/);
    expect(() => readmeProductForTrial('# The README\n')).toThrow(/no „## Pictures"/);
  });
  test('fixtureSets serves the fixture site from the arm\'s own plugin root for both surfaces', () => {
    const sets = fixtureSets('/r');
    expect(sets).toContain('web.start=/r/bin/design-harness static-server /r/tests/fixtures/site --port {port}');
    expect(sets).toContain('app.start=/r/bin/design-harness static-server /r/tests/fixtures/site --port {port}');
    expect(sets).toContain('app.urlCommand=null');
  });
});

describe('a sample\'s session', () => {
  const maintaining = readFileSync(join(dirname(SCRIPT), '..', 'docs', 'maintaining.md'), 'utf8');
  test('no folder a sample sees is named for its arm', () => {
    const names = ['base', 'change'].flatMap((arm) => [copyName(arm), sampleName(arm, 1), sampleName(arm, 2)]);
    expect(new Set(names).size).toBe(6);
    expect(names.join(' ')).not.toMatch(/base|change/);
  });
  test('every kind has its entry in docs/maintaining.md, and takes no other kind\'s', () => {
    for (const kind of KINDS) {
      const entry = kindEntry(maintaining, kind);
      expect(entry.startsWith(`\`${kind}\`,`)).toBe(true);
      expect(entry.split('\n').filter((l) => /^(- )?`\w+`, a change/.test(l))).toHaveLength(1);
      expect(entry).not.toContain('The commit message carries');
    }
    expect(() => kindEntry(maintaining, 'hero')).toThrow(/no entry for hero/);
  });
  test('the prompt names the sample\'s own paths, the input and its kind\'s entry', () => {
    const prompt = samplePrompt({ name: 's3', label: 'trial-look', dir: '/t/s3', project: '/t/s3/project', pluginRoot: '/t/plugin-1', input: '/t/input/input.md', entry: 'THE ENTRY' });
    for (const part of ['/t/s3/project', '/t/plugin-1/bin/design-harness', '/t/input/input.md', 'THE ENTRY', 'trial-look-s3']) expect(prompt).toContain(part);
    expect(prompt).not.toContain('undefined');
  });
  test('a sample waits on its agents with wait-files, by a passage its copy of the plugin has, and never with sleep', () => {
    const prompt = samplePrompt({ name: 's1', label: 't', dir: '/t/s1', project: '/t/s1/project', pluginRoot: '/t/plugin-1', input: '/t/input/input.md', entry: 'E' });
    expect(prompt).toContain('/t/plugin-1/bin/design-harness wait-files');
    expect(prompt).toContain('Never wait with `sleep`');
    expect(prompt).toContain('ROOT/docs/engine/deputy.md → „Waiting on your agents"');
    expect(readFileSync(join(dirname(SCRIPT), '..', 'docs', 'engine', 'deputy.md'), 'utf8')).toContain('**Waiting on your agents.**');
  });
  test('the session loads no settings and no MCP server, runs on the model and at the effort given, and reaches its own folders', () => {
    const args = sessionArgs({ dir: '/t/s1', pluginRoot: '/t/plugin-1', inputDir: '/t/input', model: 'm', effort: 'high' });
    expect(args[args.indexOf('--model') + 1]).toBe('m');
    expect(args[args.indexOf('--effort') + 1]).toBe('high');
    expect(args[args.indexOf('--setting-sources') + 1]).toBe('');
    expect(args).toContain('--strict-mcp-config');
    expect(args.slice(args.indexOf('--add-dir'))).toEqual(['--add-dir', '/t/s1', '/t/plugin-1', '/t/input']);
  });
  test('sessionEnd takes „done" with a filled sheet, and nothing else, for a finished sample', () => {
    const json = (v) => JSON.stringify({ is_error: false, total_cost_usd: 1.5, permission_denials: [], ...v });
    expect(sessionEnd(json({ result: 'done' }), 2)).toEqual({ done: true, say: '', cost: 1.5, denials: 0 });
    expect(sessionEnd(json({ result: '„Done." Ask for less' }), 1)).toMatchObject({ done: true, say: 'Ask for less' });
    expect(sessionEnd(json({ result: 'Yes, it returned earlier: nothing is still running.\n\n„done"' }), 1)).toMatchObject({ done: true, say: '' });
    expect(sessionEnd(json({ result: 'It returned earlier.\n\n„done" — Changed section: Pricing' }), 1)).toMatchObject({ done: true, say: 'Changed section: Pricing' });
    expect(sessionEnd(json({ result: 'Done with the late notice: the hero is blue.\n\ndone' }), 1)).toMatchObject({ done: true, say: '' });
    expect(sessionEnd(json({ result: 'I could not finish.\nfailed: the render\n\ndone' }), 1).done).toBe(false);
    expect(sessionEnd(json({ result: 'failed: the render\n\ndone' }), 1).done).toBe(false);
    expect(sessionEnd(json({ result: 'The sheet is not done' }), 1).done).toBe(false);
    expect(sessionEnd(json({ result: 'done' }), 0)).toMatchObject({ done: false, say: 'it said done, and its sheet is empty' });
    expect(sessionEnd(json({ result: 'failed: the render' }), 3)).toMatchObject({ done: false, say: 'failed: the render' });
    expect(sessionEnd(json({ result: 'done', is_error: true }), 3).done).toBe(false);
    expect(sessionEnd('', 3).done).toBe(false);
  });

  test('prepare, run and blind: every sample in a clean session of its own, a failed one again from a clean folder, and no more than twice', () => {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), 'trial-run-')));
    const bin = join(dir, 'bin');
    const out = join(dir, 't');
    mkdirSync(bin);
    writeFileSync(join(bin, 'claude'), `#!/usr/bin/env node
const fs = require('node:fs');
const prompt = fs.readFileSync(0, 'utf8');
const s = process.cwd() + '/..';
fs.writeFileSync(s + '/seen.json', JSON.stringify({ args: process.argv.slice(2), prompt, memory: process.env.CLAUDE_CODE_DISABLE_AUTO_MEMORY, work: fs.readdirSync(s + '/work'), left: fs.existsSync('left.txt') }));
fs.writeFileSync(s + '/work/notes.txt', 'x');
fs.writeFileSync('left.txt', 'x');
const fails = /s2\\/project$/.test(process.cwd()) && fs.existsSync(${JSON.stringify(join(dir, 'fail'))});
fs.writeFileSync(s + '/sheet/arguments.md', 'words');
console.log(JSON.stringify({ is_error: false, result: fails ? 'failed: the hooks' : 'done', total_cost_usd: 1 }));
`);
    chmodSync(join(bin, 'claude'), 0o755);
    const trial = (...args) => spawnSync('node', [SCRIPT, ...args], { encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });
    const prepared = trial('prepare', '--kind', 'arguments', '--base', 'HEAD', '--intent', 'no-harm', '--samples', '1', '--out', out);
    expect(prepared.stderr).toBe('');
    for (const copy of ['plugin-1', 'plugin-2']) {
      expect(existsSync(join(out, copy, 'bin', 'design-harness'))).toBe(true);
      expect(existsSync(join(out, copy, '.git'))).toBe(false);
    }
    expect(readFileSync(join(out, 'plugin-2', 'tests', 'trial.mjs'), 'utf8')).toBe(readFileSync(SCRIPT, 'utf8'));
    expect(existsSync(join(out, 's1', 'project', 'site', 'DESIGN.md'))).toBe(false);
    expect(readFileSync(join(out, 's1', 'project', 'site', 'IDENTITY.md'), 'utf8')).toContain('Nothing built in a look yet.');

    expect(trial('run', out, '--model', 'm', '--effort', 'high').stderr).toContain('holds no input yet');
    writeFileSync(join(out, 'input', 'input.md'), 'The homepage.');
    expect(trial('blind', out).stderr).toContain('s1, s2 did not finish');
    writeFileSync(join(dir, 'fail'), '');
    const first = trial('run', out, '--model', 'm', '--effort', 'high');
    expect(first.status).toBe(1);
    expect(first.stdout.trim().split('\n')).toEqual(['s1\tdone\t0 min, $1.00', 's2\tfailed\t0 min, $1.00\tfailed: the hooks']);
    const seen = JSON.parse(readFileSync(join(out, 's1', 'seen.json'), 'utf8'));
    expect(seen.memory).toBe('1');
    expect(seen.args).toEqual(sessionArgs({ dir: join(out, 's1'), pluginRoot: join(out, 'plugin-1'), inputDir: join(out, 'input'), model: 'm', effort: 'high' }));
    expect(seen.prompt).toContain(kindEntry(maintaining, 'arguments'));
    expect(trial('blind', out).stderr).toContain('s2 did not finish');

    rmSync(join(out, 's1', 'seen.json'));
    rmSync(join(dir, 'fail'));
    const second = trial('run', out, '--model', 'm', '--effort', 'high');
    expect(second.stdout.trim().split('\n')[1]).toBe('s2\tdone\t0 min, $1.00');
    expect(existsSync(join(out, 's1', 'seen.json'))).toBe(false);
    expect(JSON.parse(readFileSync(join(out, 's2', 'seen.json'), 'utf8'))).toMatchObject({ work: [], left: false });
    expect(readdirSync(join(out, 'failed', 's2'))).toContain('sheet');

    writeFileSync(join(out, 's2', 'session.json'), '');
    expect(trial('run', out, '--model', 'm', '--effort', 'high').stderr).toContain('s2 failed twice');
    rmSync(dir, { recursive: true });
  });

  test("prepare on a project: one sample per arm for look, each a clone holding the project's craft-bar store, which a failed attempt's clean-up keeps", () => {
    const dir = realpathSync(mkdtempSync(join(tmpdir(), 'trial-project-')));
    const project = join(dir, 'project');
    const out = join(dir, 't');
    mkdirSync(project);
    const git = (...args) => execFileSync('git', ['-c', 'user.name=T', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: project });
    git('init', '-q', '-b', 'main');
    writeFileSync(join(project, 'README.md'), 'A project.');
    git('add', '-A');
    git('commit', '-q', '-m', 'A project');
    const capture = join('.design-harness', 'craft-bar', 'example.com', '2026-12-01', 'home');
    mkdirSync(join(project, capture), { recursive: true });
    writeFileSync(join(project, capture, 'done.md'), 'taken');
    const prepared = spawnSync('node', [SCRIPT, 'prepare', '--kind', 'look', '--base', 'HEAD', '--intent', 'improves', '--project', project, '--out', out], { encoding: 'utf8' });
    expect(prepared.stderr).toBe('');
    expect(prepared.stdout).toContain('1 per arm');
    expect(prepared.stdout).toContain(`craft-bar store: ${join(project, '.design-harness', 'craft-bar')}, copied into each project`);
    expect(readdirSync(out).filter((f) => /^s\d+$/.test(f)).sort()).toEqual(['s1', 's2']);
    for (const s of ['s1', 's2']) expect(readFileSync(join(out, s, 'project', capture, 'done.md'), 'utf8')).toBe('taken');

    const bin = join(dir, 'bin');
    mkdirSync(bin);
    writeFileSync(join(bin, 'claude'), `#!/usr/bin/env node
require('node:fs').writeFileSync('left.txt', 'x');
console.log(JSON.stringify({ is_error: false, result: 'failed: the renders', total_cost_usd: 1 }));
`);
    chmodSync(join(bin, 'claude'), 0o755);
    const run = () => spawnSync('node', [SCRIPT, 'run', out, '--model', 'm', '--effort', 'high'], { encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });
    writeFileSync(join(out, 'input', 'input.md'), 'The argument.');
    expect(run().status).toBe(1);
    expect(run().status).toBe(1);
    expect(existsSync(join(out, 's1', 'project', 'left.txt'))).toBe(true);
    expect(readdirSync(join(out, 'failed'))).toEqual(['s1', 's2']);
    expect(readFileSync(join(out, 's1', 'project', capture, 'done.md'), 'utf8')).toBe('taken');
    rmSync(dir, { recursive: true });
  });
});

describe("a sample session's environment", () => {
  test('waits on its helper agents however long they take, and never loads the saved notes', () => {
    const env = sessionEnv({ PATH: '/bin' }, { onFixture: false });
    expect(env).toMatchObject({ PATH: '/bin', CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1', CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: '0' });
  });

  test("on the fixture, holds every password variable the app's records name, and on a project none", () => {
    const named = new Set(readFileSync(join(FIXTURE_PROFILE, 'app', 'PRODUCT.md'), 'utf8').match(/WORDBILL_[A-Z_]+_PASSWORD/g));
    expect(named.size).toBeGreaterThan(0);
    const env = sessionEnv({}, { onFixture: true });
    for (const name of named) expect(env[name], name).toBe('demo');
    expect(Object.keys(sessionEnv({}, { onFixture: false })).some((k) => k.startsWith('WORDBILL_'))).toBe(false);
  });

  test("the password is the one the fixture's sign-in page takes", () => {
    const page = readFileSync(join(FIXTURE_PROFILE, '..', 'site', 'login', 'index.html'), 'utf8');
    expect(page).toContain("password !== 'demo'");
  });
});

describe('the blind pick', () => {
  test('assignLabels gives each arm one label, either way round', () => {
    expect(assignLabels(0.1)).toEqual({ X: 'base', Y: 'change' });
    expect(assignLabels(0.9)).toEqual({ X: 'change', Y: 'base' });
  });
  const key = { X: 'change', Y: 'base' };
  test('a change meant to improve passes only when the owner picks it and calls it good enough', () => {
    expect(verdict('improves', 'X', key, 'good').pass).toBe(true);
    expect(verdict('improves', 'X', key, 'less-bad')).toEqual({ pass: false, why: 'the owner picked the change blind, and called it only less bad' });
    for (const bar of BARS) expect(verdict('improves', 'Y', key, bar)).toEqual({ pass: false, why: 'the owner picked the base blind' });
    expect(verdict('improves', 'same', key).pass).toBe(false);
  });
  test('a change meant to do no harm passes unless the owner picks the base, however good the better side is called', () => {
    for (const bar of BARS) {
      expect(verdict('no-harm', 'X', key, bar).pass).toBe(true);
      expect(verdict('no-harm', 'Y', key, bar).pass).toBe(false);
    }
    expect(verdict('no-harm', 'same', key).pass).toBe(true);
  });
  test('a no-harm verdict keeps in its reason that the better side was called only less bad', () => {
    for (const pick of ['X', 'Y']) {
      expect(verdict('no-harm', pick, key, 'less-bad').why).toContain('called it only less bad');
      expect(verdict('no-harm', pick, key, 'good').why).not.toContain('less bad');
    }
  });
  test('both arms called bad fails either intent', () => {
    for (const intent of ['improves', 'no-harm']) expect(verdict(intent, 'bad', key)).toEqual({ pass: false, why: 'the owner called both arms bad' });
  });
  test('the commit message\'s line says in a plain sentence what the owner answered, whatever it was', () => {
    const line = (pick, bar) => {
      const trial = { kind: 'look', intent: 'improves', base: 'HEAD', baseSha: 'abcdef1234567890', samples: [{ n: 1 }, { n: 2 }], pick, bar };
      return commitLine(trial, key, verdict(trial.intent, pick, key, bar));
    };
    const start = 'Tried as look, intent improves, 2 samples per arm against HEAD (abcdef123): the owner';
    expect(line('X', 'good')).toBe(`${start} picked X blind and called it good enough (X the change, Y the base); passed, because the owner picked the change blind, and called it good enough.`);
    expect(line('Y', 'less-bad')).toBe(`${start} picked Y blind and called it only less bad (X the change, Y the base); failed, because the owner picked the base blind.`);
    expect(line('same')).toBe(`${start} judged the two blind and saw no difference (X the change, Y the base); failed, because the owner saw no difference, and the change was meant to improve the output.`);
    expect(line('bad')).toBe(`${start} judged the two blind and called both bad (X the change, Y the base); failed, because the owner called both arms bad.`);
    expect(PICKS).toEqual(['X', 'Y', 'same', 'bad']);
  });
  test('reveal fails a change meant to improve that the owner picked and called only less bad, and keeps the first answer', () => {
    const dir = mkdtempSync(join(tmpdir(), 'trial-reveal-'));
    const trialFile = join(dir, 'trial.json');
    writeFileSync(trialFile, JSON.stringify({ kind: 'look', intent: 'improves', base: 'main', baseSha: 'abcdef1234567890', samples: [{ arm: 'base', n: 1 }, { arm: 'change', n: 1 }] }));
    writeFileSync(join(dir, '.key.json'), JSON.stringify(key));
    const reveal = (...args) => spawnSync('node', [SCRIPT, 'reveal', dir, ...args], { encoding: 'utf8' });
    const first = reveal('--pick', 'X', '--bar', 'less-bad');
    expect(first.status).toBe(3);
    expect(first.stdout.trim().split('\n')).toEqual([
      'X was the change, Y the base.',
      'fail: the owner picked the change blind, and called it only less bad.',
      'Commit message: Tried as look, intent improves, 1 sample per arm against main (abcdef123): the owner picked X blind and called it only less bad (X the change, Y the base); failed, because the owner picked the change blind, and called it only less bad.',
    ]);
    expect(JSON.parse(readFileSync(trialFile, 'utf8'))).toMatchObject({ pick: 'X', bar: 'less-bad' });
    expect(reveal('--pick', 'X', '--bar', 'less-bad').status).toBe(3);
    const changed = reveal('--pick', 'X', '--bar', 'good');
    expect(changed.status).toBe(1);
    expect(changed.stderr).toContain('the owner called it less-bad already');
    expect(JSON.parse(readFileSync(trialFile, 'utf8')).bar).toBe('less-bad');
    rmSync(dir, { recursive: true });
  });
});

describe('the page two texts are judged on', () => {
  test('textToHtml draws headings, lists, rules, tables and paragraphs, and shows HTML as text', () => {
    expect(textToHtml('# The arguments\n\n**Headline:** Bill a *whole* job\n\n- one\n- two\n  goes on\n\n1. first\n\n---\n')).toBe(
      '<h2>The arguments</h2>\n<p><strong>Headline:</strong> Bill a <em>whole</em> job</p>\n<ul><li>one</li><li>two goes on</li></ul>\n<ol><li>first</li></ol>\n<hr>',
    );
    expect(textToHtml('| a | b |\n|---|---|')).toBe('<pre>| a | b |\n|---|---|</pre>');
    expect(textToHtml('<script>x</script> & `a < b`')).toBe('<p>&lt;script&gt;x&lt;/script&gt; &amp; <code>a &lt; b</code></p>');
  });
  test('comparePage sets X beside Y, a row per sample', () => {
    const page = comparePage({ X: ['x one', 'x two'], Y: ['y one', 'y two'] });
    const at = ['Version X</h1>', 'Version Y</h1>', 'x one', 'y one', 'x two', 'y two'].map((t) => page.indexOf(t));
    expect(at.every((i) => i > 0)).toBe(true);
    expect(at).toEqual([...at].sort((a, b) => a - b));
  });

  const version = (n, headline, ...sections) =>
    [`## Version ${n}`, `**${headline}**`, 'Other headlines: One / Two', 'The lead.', 'Button: Try it', 'Free for a month', ...sections.flatMap((h) => [`**${h}**`, `About ${h}.`])].join('\n\n');
  test('argumentPages reads each version as the page a visitor would read', () => {
    const text = `# Arguments\n\n${version('1 (Recommended)', 'Bill a job', 'The end')}\n\n\`/add it\`\n\n\`/run it\`\n\n---\n\n## Version 2\n\nKeep today's argument\n`;
    const [first, second] = argumentPages(text);
    expect(first).toEqual({
      title: 'Version 1 (Recommended)', other: 'One / Two', keep: [],
      sections: [
        { heading: 'Bill a job', parts: [{ kind: 'text', text: 'The lead.' }, { kind: 'button', text: 'Try it' }, { kind: 'note', text: 'Free for a month' }] },
        { heading: 'The end', parts: [{ kind: 'text', text: 'About The end.' }, { kind: 'code', text: '/add it\n/run it' }] },
      ],
    });
    expect(argumentPages("## Version 1 (Recommended)\n\nKeep today's argument")).toHaveLength(1);
    expect(argumentPages(version(1, 'A').replace('Button:', '**Button:**'))).toEqual(argumentPages(version(1, 'A')));
    expect(second).toMatchObject({ keep: ["Keep today's argument"], sections: [] });
    expect(argumentPages(`${version(1, 'A')}\n\n\`\`\`\n# one\ntwo\n\`\`\``)[0].sections[0].parts.at(-1)).toEqual({ kind: 'code', text: '# one\ntwo' });
  });
  test('argumentPages refuses a text whose lines a wireframe would lose', () => {
    expect(argumentPages('words')).toBeNull();
    expect(argumentPages('')).toBeNull();
    expect(argumentPages('## Hero\n**Headline:** Bill a job\n**Lead:** At once.')).toBeNull();
    expect(argumentPages(`${version(1, 'A')}\n## Version 2\nA stray line\n**B**`)).toBeNull();
  });
  /** The cells of each version's pair, as [label, kind, heading], X's before Y's in each row. */
  const cellsIn = (html) =>
    html.split('<div class="pair">').slice(1).map((pair) => [...pair.matchAll(/<div class="cell (\w+)" data-l="([XY])">(.*?)(?=<div class="cell|<\/section>)/gs)].map(([, kind, l, body]) => [l, kind, /<h3>(.*?)<\/h3>/.exec(body)?.[1] ?? '']));
  test('wireframePage draws X and Y alike, each section beside the one in its place, the closing ones level', () => {
    const html = wireframePage({ X: [version(1, 'X top', 'X pain', 'X end')], Y: [version(1, 'Y top', 'Y pain', 'Y third', 'Y fourth', 'Y end')] });
    expect(cellsIn(html)).toEqual([[
      ['X', 'about', ''], ['Y', 'about', ''],
      ['X', 'top', 'X top'], ['Y', 'top', 'Y top'],
      ['X', 'plain', 'X pain'], ['Y', 'plain', 'Y pain'],
      ['X', 'none', ''], ['Y', 'right', 'Y third'],
      ['X', 'none', ''], ['Y', 'left', 'Y fourth'],
      ['X', 'closing', 'X end'], ['Y', 'closing', 'Y end'],
    ]]);
  });
  test('wireframePage pairs the versions of each sample, first screens alone and a kept argument too', () => {
    const html = wireframePage({ X: [`${version(1, 'X1')}\n## Version 2\nKeep today's argument`, version(1, 'X2')], Y: [version(1, 'Y1'), version(1, 'Y2 <b>')] });
    expect(cellsIn(html).map((cells) => cells.slice(2))).toEqual([
      [['X', 'top', 'X1'], ['Y', 'top', 'Y1']],
      [['X', 'plain', "Keep today's argument"], ['Y', 'none', '']],
      [['X', 'top', 'X2'], ['Y', 'top', 'Y2 &lt;b&gt;']],
    ]);
    const ids = [...html.matchAll(/<section id="(\w+)"/g)].map((m) => m[1]);
    expect(ids).toEqual(['s1v1', 's1v2', 's2v1']);
    expect([...html.matchAll(/href="#(\w+)"/g)].map((m) => m[1])).toEqual(ids);
    expect(wireframePage({ X: [version(1, 'X1')], Y: ['words'] })).toBeNull();
  });

  /** A trial of two samples per arm, each sheet holding `files` (a path with a folder makes that folder). */
  const blindTrial = (...files) => {
    const dir = mkdtempSync(join(tmpdir(), 'trial-blind-'));
    const samples = [];
    for (const arm of ['base', 'change']) {
      for (const n of [1, 2]) {
        const name = sampleName(arm, n);
        mkdirSync(join(dir, name, 'sheet'), { recursive: true });
        for (const file of files) {
          mkdirSync(dirname(join(dir, name, 'sheet', file)), { recursive: true });
          writeFileSync(join(dir, name, 'sheet', file), `words of ${n}`);
        }
        writeFileSync(join(dir, name, 'session.json'), JSON.stringify({ is_error: false, result: 'done' }));
        samples.push({ arm, n, name, dir: join(dir, name) });
      }
    }
    writeFileSync(join(dir, 'trial.json'), JSON.stringify({ samples }));
    const printed = execFileSync('node', [SCRIPT, 'blind', dir], { encoding: 'utf8' }).trim().split('\n');
    return { dir, printed };
  };
  test('blind draws a trial of arguments as wireframes, and says so where a text cannot be drawn', () => {
    const { dir } = blindTrial('arguments.md');
    const page = join(dir, 'blind', 'compare.html');
    const again = (words) => {
      rmSync(join(dir, 'blind'), { recursive: true });
      rmSync(join(dir, '.key.json'));
      const trial = JSON.parse(readFileSync(join(dir, 'trial.json'), 'utf8'));
      writeFileSync(join(dir, 'trial.json'), JSON.stringify({ ...trial, kind: 'arguments' }));
      for (const s of trial.samples) writeFileSync(join(s.dir, 'sheet', 'arguments.md'), words);
      const { stdout, stderr } = spawnSync('node', [SCRIPT, 'blind', dir], { encoding: 'utf8' });
      expect(stdout.trim().split('\n').at(-1)).toBe(page);
      return { stderr, html: readFileSync(page, 'utf8') };
    };
    const drawn = again(version(1, 'Bill a job', 'The end'));
    expect(drawn.stderr).toBe('');
    expect(cellsIn(drawn.html)).toHaveLength(2);
    expect(drawn.html).not.toMatch(/base|change/);
    const asText = again('words');
    expect(asText.stderr).toContain('not wireframes');
    expect(asText.html).toContain('<p>words</p>');
    rmSync(dir, { recursive: true });
  });
  const shownIn = (html) => JSON.parse(/const shown = (.*);/.exec(html)[1]);
  test('blind writes the page for texts, prints it last, and it does not say which arm is which', () => {
    const { dir, printed } = blindTrial('arguments.md');
    const page = join(dir, 'blind', 'compare.html');
    expect(printed).toHaveLength(5);
    expect(printed.at(-1)).toBe(page);
    expect(readFileSync(page, 'utf8')).not.toMatch(/base|change/);
    rmSync(dir, { recursive: true });
  });
  test('blind writes a page that switches between live pages, and it does not say which arm is which', () => {
    const { dir, printed } = blindTrial('page.html');
    const page = join(dir, 'blind', 'compare.html');
    expect(printed.at(-1)).toBe(page);
    expect(existsSync(join(dir, 'blind', 'X-2', '01.html'))).toBe(true);
    const html = readFileSync(page, 'utf8');
    expect(shownIn(html)).toEqual({ 'X-1': ['01.html'], 'X-2': ['01.html'], 'Y-1': ['01.html'], 'Y-2': ['01.html'] });
    expect(html).not.toMatch(/base|change|still|interactive/);
    expect(html.match(/data-n=/g)).toHaveLength(2);
    expect(html).toMatch(/<div hidden>Item/);
    rmSync(dir, { recursive: true });
  });
  test('blind shows pictures and a moving piece\'s live page together, the page\'s folder copied whole', () => {
    const { dir, printed } = blindTrial('1-hero.png', '2-section.png', '3-motion/index.html', '3-motion/loop.mp4');
    const page = join(dir, 'blind', 'compare.html');
    expect(printed.at(-1)).toBe(page);
    expect(existsSync(join(dir, 'blind', 'Y-1', '03', 'loop.mp4'))).toBe(true);
    const html = readFileSync(page, 'utf8');
    expect(shownIn(html)['Y-1']).toEqual(['01.png', '02.png', '03/index.html']);
    expect(html.match(/data-i=/g)).toHaveLength(3);
    expect(html).not.toMatch(/base|change|motion|hero/);
    rmSync(dir, { recursive: true });
  });
  test('blind refuses a folder in a sheet that holds no page', () => {
    expect(() => blindTrial('1-hero.png', 'frames/01.png')).toThrow(/folder with no index.html/);
  });
  test('compareSheets parses, and offers each sample and entry once', () => {
    const html = compareSheets({ 'X-1': ['01.png', '02/index.html'], 'Y-1': ['01.png'] });
    expect(() => new Function(/<script>([\s\S]*)<\/script>/.exec(html)[1])).not.toThrow();
    expect(html.match(/data-n=/g)).toHaveLength(1);
    expect(html.match(/data-i=/g)).toHaveLength(2);
  });
  test('blind writes no page where the sheets hold pictures', () => {
    const { dir, printed } = blindTrial('hero.png');
    expect(printed).toHaveLength(4);
    expect(existsSync(join(dir, 'blind', 'compare.html'))).toBe(false);
    rmSync(dir, { recursive: true });
  });
});
