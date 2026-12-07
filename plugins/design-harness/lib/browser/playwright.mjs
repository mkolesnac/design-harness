/**
 * Runs `playwright-cli -s <session> <args…>`. Every browser tool opens its OWN
 * named session and closes only that one: session names are machine-wide, so
 * two runs under one fixed name share a browser and the first to finish closes
 * the other's. A default session name carries the process id.
 *
 * `pwAsync` never blocks the event loop: a tool that serves a folder from its
 * own process (the static server) must use it, or the server stops answering.
 */
import { spawn, spawnSync } from 'node:child_process';

export const PLAYWRIGHT_CLI = 'playwright-cli';

/** Resolves with `{ status, stdout, stderr }`; status 127 when playwright-cli could not start. */
export function pwAsync(session, args) {
  return new Promise((done) => {
    const child = spawn(PLAYWRIGHT_CLI, ['-s', session, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => {
      stdout += d;
    });
    child.stderr.on('data', (d) => {
      stderr += d;
    });
    child.on('error', (err) => done({ status: 127, stdout, stderr: `${stderr}${err.message}` }));
    child.on('close', (status) => done({ status, stdout, stderr }));
  });
}

/** The blocking form, for a tool that serves nothing itself. */
export function pwSync(session, args) {
  const r = spawnSync(PLAYWRIGHT_CLI, ['-s', session, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return { status: r.status ?? 127, stdout: r.stdout ?? '', stderr: `${r.stderr ?? ''}${r.error ? r.error.message : ''}` };
}
