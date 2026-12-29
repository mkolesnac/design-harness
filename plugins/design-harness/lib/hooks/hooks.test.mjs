/**
 * The hooks' settings gate and the nbsp scoping: the pure halves, then each hook
 * script run as Claude Code runs it (a JSON payload on stdin) in a throwaway git
 * repository with and without design-harness.json (`gate.mjs`).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { PLUGIN_ROOT, cleanup, git, makeRepo, tempDir } from '../../tests/helpers.mjs';
import en from '../languages/en.mjs';
import { activeRoot, isCloudSession, onSavedRun, parsePayload, sessionRoot } from './gate.mjs';
import { approves } from './allowPlaywrightLib.mjs';
import { markShown, noteSheet } from '../sheets.mjs';
import { countNbsp, nbspWarning, relativeTo, surfaceForFile } from './nbspScope.mjs';

afterAll(cleanup);

const HOOKS = join(PLUGIN_ROOT, 'hooks');
const NBSP = ' ';

/** Runs a hook script with `payload` on stdin, as Claude Code does; no cloud marker unless given. */
function runHook(script, payload, { env = {}, cwd } = {}) {
  const base = { ...process.env };
  delete base.CLAUDE_CODE_REMOTE;
  delete base.CLAUDE_PROJECT_DIR;
  delete base.DESIGN_HARNESS_ALLOW_CHROME;
  const isShell = script.endsWith('.sh');
  const r = spawnSync(isShell ? 'bash' : process.execPath, [join(HOOKS, script)], {
    input: JSON.stringify(payload),
    encoding: 'utf8',
    cwd: cwd ?? payload.cwd,
    env: { ...base, ...env },
  });
  return { code: r.status, stdout: r.stdout, stderr: r.stderr };
}

const MEASURING = `async (page) => { await page.goto('http://localhost:4321/'); return page.evaluate(() => document.querySelector('h1').getBoundingClientRect().top); }`;

describe('the settings gate', () => {
  const files = new Set(['/p/design-harness.json']);
  const exists = (p) => files.has(p);

  test('a cloud session is off whatever the project', () => {
    expect(isCloudSession({ CLAUDE_CODE_REMOTE: 'true' })).toBe(true);
    expect(isCloudSession({ CLAUDE_CODE_REMOTE: 'false' })).toBe(false);
    expect(isCloudSession({})).toBe(false);
    expect(activeRoot({ cwd: '/p/src' }, { env: { CLAUDE_CODE_REMOTE: 'true' }, toplevel: () => '/p', exists })).toBeNull();
  });

  test("on only where the session's project root holds design-harness.json", () => {
    expect(activeRoot({ cwd: '/p/src' }, { env: {}, toplevel: () => '/p', exists })).toBe('/p');
    expect(activeRoot({ cwd: '/q' }, { env: {}, toplevel: () => '/q', exists })).toBeNull();
  });

  test('on without the file while the session is on a saved run: a new website has no settings', () => {
    const repo = makeRepo();
    const payload = { cwd: repo, session_id: 's-1' };
    expect(onSavedRun(payload, repo)).toBe(false);
    const r = spawnSync(process.execPath, [join(PLUGIN_ROOT, 'bin/design-harness'), 'run', 'start', '--command', 'create-site', '--scratch', tempDir()], {
      cwd: repo,
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_CODE_SESSION_ID: 's-1' },
    });
    expect(r.status, r.stderr).toBe(0);
    expect(activeRoot(payload, { env: {} })).toBe(sessionRoot(payload, { env: {} }));
    expect(activeRoot({ cwd: repo, session_id: 's-2' }, { env: {} })).toBeNull();
  });

  test("the payload's cwd first, the hook's own cwd next, CLAUDE_PROJECT_DIR outside a repository", () => {
    const seen = [];
    const toplevel = (d) => (seen.push(d), d === '/nogit' ? null : '/p');
    expect(sessionRoot({ cwd: '/p/a' }, { env: {}, cwd: '/x', toplevel })).toBe('/p');
    expect(sessionRoot({}, { env: {}, cwd: '/p/b', toplevel })).toBe('/p');
    expect(seen).toEqual(['/p/a', '/p/b']);
    expect(sessionRoot({ cwd: '/nogit' }, { env: { CLAUDE_PROJECT_DIR: '/p' }, toplevel })).toBe('/p');
    expect(sessionRoot({ cwd: '/nogit' }, { env: {}, toplevel })).toBeNull();
  });

  test('a payload that is not a JSON object is no payload', () => {
    expect(parsePayload('{"tool_name":"Bash"}')).toEqual({ tool_name: 'Bash' });
    expect(parsePayload('[1]')).toBeNull();
    expect(parsePayload('not json')).toBeNull();
  });

  test('every hook but require-sheet-link is silent in a repository without the settings file, and every hook in a cloud session', () => {
    const bare = makeRepo();
    const profiled = makeRepo({ fixture: true });
    const write = { hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path: join(bare, 'm.js'), content: MEASURING } };
    expect(runHook('refuse-hand-measure.mjs', { ...write, cwd: bare })).toEqual({ code: 0, stdout: '', stderr: '' });
    expect(runHook('refuse-hand-measure.mjs', { ...write, cwd: profiled }, { env: { CLAUDE_CODE_REMOTE: 'true' } })).toEqual({ code: 0, stdout: '', stderr: '' });
    expect(runHook('refuse-hand-measure.mjs', { ...write, cwd: profiled }).code).toBe(2);

    const pw = { hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command: 'playwright-cli goto http://localhost:4321/ && playwright-cli snapshot | grep -c "a|b"' } };
    expect(runHook('allow-playwright.mjs', { ...pw, cwd: bare }).stdout).toBe('');
    expect(runHook('allow-playwright.mjs', { ...pw, cwd: profiled }, { env: { CLAUDE_CODE_REMOTE: 'true' } }).stdout).toBe('');
    expect(JSON.parse(runHook('allow-playwright.mjs', { ...pw, cwd: profiled }).stdout).hookSpecificOutput.permissionDecision).toBe('allow');

    const chrome = { hook_event_name: 'PreToolUse', tool_name: 'mcp__claude-in-chrome__navigate', tool_input: { url: 'http://localhost:4321/' } };
    expect(runHook('refuse-chrome.mjs', { ...chrome, cwd: bare })).toEqual({ code: 0, stdout: '', stderr: '' });
    expect(runHook('refuse-chrome.mjs', { ...chrome, cwd: profiled }, { env: { CLAUDE_CODE_REMOTE: 'true' } })).toEqual({ code: 0, stdout: '', stderr: '' });
    expect(runHook('refuse-chrome.mjs', { ...chrome, cwd: profiled }).code).toBe(2);

    const image = {
      hook_event_name: 'PostToolUse',
      tool_name: 'Bash',
      tool_input: { command: 'design-harness generate-image --prompt x --out a.png' },
      tool_response: { stdout: 'IMAGE: a.png (1024x1024, high, gpt-image-2, billed to your OpenAI key)\n' },
    };
    expect(runHook('record-image-generation.sh', { ...image, cwd: bare }).code).toBe(0);
    expect(existsSync(join(bare, '.design-harness'))).toBe(false);
    expect(runHook('record-image-generation.sh', { ...image, cwd: profiled }, { env: { CLAUDE_CODE_REMOTE: 'true' } }).code).toBe(0);
    expect(existsSync(join(profiled, '.design-harness'))).toBe(false);
  });
});

describe('require-sheet-link', () => {
  test("refuses the question about a sheet made for the owner this session while it is unshown, in a project with no settings yet; silent otherwise", () => {
    const bare = makeRepo();
    const home = tempDir();
    const sheet = join(bare, 'looks.png');
    writeFileSync(sheet, '');
    const env = { HOME: home, CLAUDE_CODE_SESSION_ID: 'sess-hook' };
    const question = (session_id = 'sess-hook', text = 'Which look should your site have? Under Other you can combine two.') => ({
      hook_event_name: 'PreToolUse',
      cwd: bare,
      session_id,
      tool_name: 'AskUserQuestion',
      tool_input: { questions: [{ question: text, header: 'Look', multiSelect: false, options: [] }] },
    });
    const silent = { code: 0, stdout: '', stderr: '' };
    expect(runHook('require-sheet-link.mjs', question(), { env })).toEqual(silent);

    noteSheet(sheet, { title: 'Which look should your site have?', env, home });
    expect(runHook('require-sheet-link.mjs', question('sess-hook', 'Which of these proofs are real today?'), { env })).toEqual(silent);
    const refused = runHook('require-sheet-link.mjs', question(), { env });
    expect(refused.code).toBe(2);
    expect(refused.stderr).toContain(`design-harness show ${sheet}`);
    expect(runHook('require-sheet-link.mjs', question('another-session'), { env })).toEqual(silent);
    expect(runHook('require-sheet-link.mjs', question(), { env: { ...env, CLAUDE_CODE_REMOTE: 'true' } })).toEqual(silent);

    markShown(sheet, { env, home });
    expect(runHook('require-sheet-link.mjs', question(), { env })).toEqual(silent);
  });
});

describe('refuse-hand-measure', () => {
  test('refuses a hand-written measuring script with the dispatcher command, lets the exempt ones through', () => {
    const repo = makeRepo({ fixture: true });
    const write = (file_path) => ({ hook_event_name: 'PreToolUse', cwd: repo, tool_name: 'Write', tool_input: { file_path, content: MEASURING } });
    const refused = runHook('refuse-hand-measure.mjs', write('/tmp/scratch/m.js'));
    expect(refused.code).toBe(2);
    expect(refused.stderr).toContain('`design-harness measure --base <url>');
    expect(runHook('refuse-hand-measure.mjs', write(join(repo, 'scripts', 'm.mjs')))).toEqual({ code: 0, stdout: '', stderr: '' });
    expect(runHook('refuse-hand-measure.mjs', write(join(repo, 'site', 'm.test.mjs'))).code).toBe(0);
    const bash = { hook_event_name: 'PreToolUse', cwd: repo, tool_name: 'Bash', tool_input: { command: `playwright-cli run-code "${MEASURING}"` } };
    expect(runHook('refuse-hand-measure.mjs', bash).code).toBe(2);
    expect(runHook('refuse-hand-measure.mjs', { ...bash, tool_input: { command: 'ls' } }).code).toBe(0);
  });
});

describe('refuse-chrome', () => {
  test("refuses Claude in Chrome with playwright-cli and the capture tools; lets other tools and an allowed session through", () => {
    const repo = makeRepo({ fixture: true });
    const call = (tool_name) => ({ hook_event_name: 'PreToolUse', cwd: repo, tool_name, tool_input: {} });
    const refused = runHook('refuse-chrome.mjs', call('mcp__claude-in-chrome__computer'));
    expect(refused.code).toBe(2);
    expect(refused.stderr).toContain('playwright-cli -s=<name> open <url>');
    expect(refused.stderr).toContain('design-harness app-shots');
    expect(runHook('refuse-chrome.mjs', call('mcp__claude-in-chrome__tabs_context_mcp')).code).toBe(2);
    expect(runHook('refuse-chrome.mjs', call('Bash'))).toEqual({ code: 0, stdout: '', stderr: '' });
    expect(runHook('refuse-chrome.mjs', call('mcp__claude-in-chrome__navigate'), { env: { DESIGN_HARNESS_ALLOW_CHROME: '1' } })).toEqual({ code: 0, stdout: '', stderr: '' });
  });
});

describe('countNbsp', () => {
  test('counts the character, the JS escape and the HTML entity', () => {
    expect(countNbsp(`10${NBSP}GB`)).toBe(1);
    expect(countNbsp("{'10\\u00a0GB'} and {'5\\u00A0min'}")).toBe(2);
    expect(countNbsp('per&nbsp;word and per&NBSP;page')).toBe(2);
    expect(countNbsp('10 GB')).toBe(0);
    expect(countNbsp('')).toBe(0);
    expect(countNbsp(undefined)).toBe(0);
  });
});

describe('nbsp scoping', () => {
  const settings2 = { version: 2, surfaces: { web: { root: 'site' }, app: { root: './app' }, odd: {} } };

  test("a file is judged under the first surface whose source holds it, and only there", () => {
    expect(surfaceForFile('site/src/pages/index.astro', settings2)).toEqual({ name: 'web', srcGlob: 'site/src/**' });
    expect(surfaceForFile('app/src/routes/invoices.html', settings2)).toEqual({ name: 'app', srcGlob: 'app/src/**' });
    expect(surfaceForFile('site/PRODUCT.md', settings2)).toBeNull();
    expect(surfaceForFile('docs/site/src/x.md', settings2)).toBeNull();
    expect(surfaceForFile('site/src/a.astro', null)).toBeNull();
    expect(surfaceForFile('site/src/a.astro', { surfaces: 'no' })).toBeNull();
  });

  test('a version-2 surface is judged under <root>/src/**', () => {
    const settings = { version: 2, surfaces: { web: { root: 'site' }, app: { root: './app/' }, top: { root: '.' } } };
    expect(surfaceForFile('site/src/pages/index.astro', settings)).toEqual({ name: 'web', srcGlob: 'site/src/**' });
    expect(surfaceForFile('app/src/routes/x.html', settings)).toEqual({ name: 'app', srcGlob: 'app/src/**' });
    expect(surfaceForFile('site/PRODUCT.md', settings)).toBeNull();
    expect(surfaceForFile('src/main.ts', settings)).toEqual({ name: 'top', srcGlob: 'src/**' });
  });

  test('paths outside the project root are not judged', () => {
    expect(relativeTo('/p', '/p/site/src/a.astro')).toBe('site/src/a.astro');
    expect(relativeTo('/p', '/q/site/src/a.astro')).toBeNull();
    expect(relativeTo('/p', '/p')).toBeNull();
  });

  test("the line names the counts and the language preset's non-breaking-space rules", () => {
    const line = nbspWarning({ rel: 'site/src/pages/index.astro', now: 1, was: 3, preset: en });
    expect(line).toContain('site/src/pages/index.astro now has 1 non-breaking spaces; the committed copy has 3.');
    expect(line).toContain('English keeps one between a number and its unit');
    expect(nbspWarning({ rel: 'a', now: 0, was: 1, preset: null })).not.toContain('keeps one');
  });

  test('warns when an edit inside srcGlob lost a non-breaking space, stays silent outside it and when none was lost', () => {
    const repo = makeRepo({ fixture: true });
    const inside = join(repo, 'app', 'src', 'routes', 'speed.html');
    const outside = join(repo, 'app', 'notes.md');
    const text = `<p>Bills in 2${NBSP}min, 40${NBSP}kB.</p>\n`;
    writeFileSync(inside, text);
    writeFileSync(outside, text);
    git(['add', '-A'], repo);
    git(['commit', '-q', '-m', 'nbsp'], repo);
    const edit = (file_path) => ({ hook_event_name: 'PostToolUse', cwd: repo, tool_name: 'Write', tool_input: { file_path, content: '' }, tool_response: {} });

    expect(runHook('warn-lost-nbsp.mjs', edit(inside))).toEqual({ code: 0, stdout: '', stderr: '' });
    writeFileSync(inside, text.replaceAll(NBSP, ' '));
    writeFileSync(outside, text.replaceAll(NBSP, ' '));
    const warned = runHook('warn-lost-nbsp.mjs', edit(inside));
    expect(warned.code).toBe(0);
    expect(warned.stdout).toContain('app/src/routes/speed.html now has 0 non-breaking spaces; the committed copy has 2.');
    // the surface's language (surfaces.app.language, en) names where it keeps one
    expect(warned.stdout).toContain('English keeps one between a number and its unit');
    expect(runHook('warn-lost-nbsp.mjs', edit(outside))).toEqual({ code: 0, stdout: '', stderr: '' });

    // the escape written in place of the character keeps the count: no warning
    writeFileSync(inside, text.replaceAll(NBSP, '\\u00a0'));
    expect(runHook('warn-lost-nbsp.mjs', edit(inside)).stdout).toBe('');
  });
});

describe('allow-playwright', () => {
  test('approves a compound inspection command to localhost; defers on a remote host, a write or a substitution', () => {
    expect(approves('playwright-cli -s=a goto http://localhost:4321/pricing/ && playwright-cli -s=a --raw eval "[...document.links].filter(a=>a.href&&a.href.length<40)" | head -20')).toBe(true);
    expect(approves('npx --no-install playwright-cli open http://127.0.0.1:8080/ ; sleep 1; playwright-cli snapshot > /tmp/s.yml')).toBe(true);
    expect(approves('playwright-cli goto https://example.com/ && playwright-cli snapshot')).toBe(false);
    expect(approves('playwright-cli snapshot > notes.yml')).toBe(false);
    expect(approves('playwright-cli snapshot | sed -i s/a/b/ x')).toBe(false);
    expect(approves('playwright-cli goto $URL')).toBe(false);
    expect(approves('ls && rm -rf x')).toBe(false);
  });
});

describe('record-image-generation', () => {
  test("writes one ledger row per IMAGE line into the main tree's state folder", () => {
    const repo = makeRepo({ fixture: true });
    const payload = {
      hook_event_name: 'PostToolUse',
      cwd: repo,
      tool_name: 'Bash',
      tool_input: { command: 'design-harness generate-image --ref crop.png --prompt-file p.txt --out plates/hero.png --size 1536x1024' },
      tool_response: { stdout: 'IMAGE: plates/hero.png (1536x1024, high, gpt-image-2, billed to your OpenAI key); prompt embedded\n', stderr: '' },
    };
    expect(runHook('record-image-generation.sh', payload)).toEqual({ code: 0, stdout: '', stderr: '' });
    const rows = readFileSync(join(repo, '.design-harness', 'openai-usage.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ images: 1, size: '1536x1024', quality: 'high', refs: 1, out: 'plates/hero.png' });

    // a batch call's reference counts are read from its file
    writeFileSync(join(repo, 'batch.json'), JSON.stringify([{ prompt: 'p', out: 'a.png', ref: ['x.png', 'y.png'] }, { prompt: 'p', out: 'b.png' }]));
    runHook('record-image-generation.sh', {
      ...payload,
      tool_input: { command: 'design-harness generate-image --batch batch.json' },
      tool_response: { stdout: ['b', 'a'].map((n) => `IMAGE: ${n}.png (1536x1024, high, gpt-image-2, billed to your OpenAI key)\n`).join('') },
    });
    const ledger = join(repo, '.design-harness', 'openai-usage.jsonl');
    const batch = readFileSync(ledger, 'utf8').trim().split('\n').slice(1).map((l) => JSON.parse(l));
    expect(batch.map((r) => [r.out, r.refs])).toEqual([['b.png', 0], ['a.png', 2]]);

    // a batch of which one picture failed exits 1: the ones it made were billed, and are counted
    runHook('record-image-generation.sh', {
      ...payload,
      hook_event_name: 'PostToolUseFailure',
      tool_input: { command: 'design-harness generate-image --batch batch.json' },
      tool_response: undefined,
      error: 'Exit code 1\nIMAGE: a.png (1536x1024, high, gpt-image-2, billed to your OpenAI key)\nb.png: generate-image: API error 400: refused',
    });
    const failed = readFileSync(ledger, 'utf8').trim().split('\n').slice(3).map((l) => JSON.parse(l));
    expect(failed.map((r) => [r.out, r.refs])).toEqual([['a.png', 2]]);
    writeFileSync(ledger, `${JSON.stringify(rows[0])}\n`);

    // a command that only mentions generate-image prints no IMAGE line: nothing recorded
    runHook('record-image-generation.sh', { ...payload, tool_input: { command: 'grep -rn generate-image docs' }, tool_response: { stdout: 'docs/x.md: generate-image' } });
    expect(readFileSync(join(repo, '.design-harness', 'openai-usage.jsonl'), 'utf8').trim().split('\n')).toHaveLength(1);
    rmSync(join(repo, '.design-harness'), { recursive: true, force: true });
    // a temp folder that is no repository: nothing, silently
    expect(runHook('record-image-generation.sh', { ...payload, cwd: tempDir() })).toEqual({ code: 0, stdout: '', stderr: '' });
  });

  test('queues a background call that runs generate-image, not one that only names it; without python3, every one that names it', () => {
    const repo = makeRepo({ fixture: true });
    const pending = join(repo, '.design-harness', 'image-gen-pending.json');
    const queued = () => (existsSync(pending) ? JSON.parse(readFileSync(pending, 'utf8')).map((t) => t.taskId) : []);
    const background = (taskId, command) => ({
      hook_event_name: 'PostToolUse',
      cwd: repo,
      tool_name: 'Bash',
      tool_input: { command, run_in_background: true },
      tool_response: { backgroundTaskId: taskId },
    });
    const call = 'design-harness generate-image --prompt-file p.txt --out plates/hero.png';

    runHook('record-image-generation.mjs', background('call', call));
    runHook('record-image-generation.mjs', background('grep', 'grep -rn generate-image docs'));
    expect(queued()).toEqual(['call']);

    // python3 off PATH (git alone on it): the command cannot be read, so one that only
    // names generate-image is queued too; one that does not name it still is not
    const bin = tempDir();
    symlinkSync(spawnSync('which', ['git'], { encoding: 'utf8' }).stdout.trim(), join(bin, 'git'));
    runHook('record-image-generation.mjs', background('grep-blind', 'grep -rn generate-image docs'), { env: { PATH: bin } });
    runHook('record-image-generation.mjs', background('none-blind', 'ls docs'), { env: { PATH: bin } });
    expect(queued()).toEqual(['call', 'grep-blind']);
  });
});
