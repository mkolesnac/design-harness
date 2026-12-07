import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { cleanup, tempDir } from '../../tests/helpers.mjs';

afterAll(cleanup);

const SCRIPT = join(import.meta.dirname, 'pw-walk.sh');

/**
 * A stand-in for playwright-cli: `--raw eval` prints the page text, `--raw
 * snapshot` a button line with a ref, `click <ref>` moves one screen on. The
 * page shows its result after `clicksToEnd` clicks. Every call is logged.
 */
function fakePlaywright(clicksToEnd, { button = 'Next' } = {}) {
  const dir = tempDir('dh-pwwalk-');
  const state = join(dir, 'clicks');
  const log = join(dir, 'log');
  writeFileSync(state, '0');
  const fake = join(dir, 'fake-pw.cjs');
  writeFileSync(
    fake,
    `const fs = require('fs');
const args = process.argv.slice(2);
fs.appendFileSync(${JSON.stringify(log)}, args.join(' ') + '\\n');
const clicks = Number(fs.readFileSync(${JSON.stringify(state)}, 'utf8'));
const rest = args.filter((a) => !a.startsWith('-s='));
if (rest[0] === '--raw' && rest[1] === 'eval') console.log(clicks >= ${clicksToEnd} ? 'Your estimate\\nAbout 2 hours' : 'Question ' + (clicks + 1));
else if (rest[0] === '--raw' && rest[1] === 'snapshot') console.log('- heading "Question" [level=3]\\n- button "${button}" [ref=e1' + clicks + ']');
else if (rest[0] === 'click') fs.writeFileSync(${JSON.stringify(state)}, String(clicks + 1));
`,
  );
  return { pw: `${process.execPath} ${fake}`, log };
}

function run(shell, args, env) {
  return spawnSync(shell, [SCRIPT, ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
}

const shells = ['sh', ...(existsSync('/bin/dash') ? ['/bin/dash'] : [])];

describe.each(shells)('pw-walk under %s', (shell) => {
  test('clicks the matching button until the stop text shows, then prints it', () => {
    const { pw, log } = fakePlaywright(2);
    const r = run(shell, ['Next', 'Your estimate', '5', '0'], { PW: pw, PW_SESSION: 'walk-1' });
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('--- iteration 1: clicking e10 ---');
    expect(r.stdout).toContain('--- iteration 2: clicking e11 ---');
    expect(r.stdout).toContain('FOUND at iteration 3:');
    expect(r.stdout).toContain('About 2 hours');
    expect(readFileSync(log, 'utf8')).toContain('-s=walk-1 click e10');
  });

  test('stops with 1 when no button matches, and when the text never shows', () => {
    const none = fakePlaywright(9, { button: 'Continue' });
    const r = run(shell, ['Next', 'Your estimate', '5', '0'], { PW: none.pw });
    expect(r.status).toBe(1);
    expect(r.stderr).toMatch(/no button matching \/Next\//);
    const slow = fakePlaywright(9);
    const r2 = run(shell, ['Next', 'Your estimate', '2', '0'], { PW: slow.pw });
    expect(r2.status).toBe(1);
    expect(r2.stderr).toMatch(/not found after 2 iterations/);
  });

  test('used wrongly exits 2', () => {
    expect(run(shell, ['Next'], {}).status).toBe(2);
    expect(run(shell, ['Next', 'Done', 'many'], {}).status).toBe(2);
  });
});
