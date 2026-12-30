#!/usr/bin/env node
/**
 * new-site — the mechanical start of a new marketing site: a free name for it, then its starter
 * copied, filled in, installed, committed and served.
 *
 *   design-harness new-site name [<folder>]
 *   design-harness new-site start <folder> --product "<name>" --language <code> [--message "<commit message>"]
 *   design-harness new-site serve <folder> [--port <n>]
 *
 *   name    prints the folder the site goes in, the worktree to make it in, and the commit that
 *           worktree starts at. The folder is the one given where it is free, else the first of
 *           site, site-2, site-3 … that is; one whose worktree or branch is there is taken, since
 *           another run may be at work on it, and so is one the project's git ignores.
 *   start   run in that worktree: copies the starter (setup/scaffold/) to <folder> with the
 *           product's name and the language filled in, installs Astro and Tailwind CSS, commits
 *           the folder alone, then serves it as `serve` does. Where a step before the commit
 *           fails, the folder is taken away again, so the same command can be run once more; the
 *           installed packages an interrupted start left behind are no obstacle either.
 *   serve   serves a site that is there, on --port or a free one, installing its packages where they
 *           are missing.
 *
 * start and serve run until they are stopped: run them in the background. The line
 * `served at <url>` is printed once the site answers, with the status where that is an error.
 *
 * Exit 0 done · 1 bad arguments · 2 a step failed, the reason printed · 3 <folder> is there already
 * (start), or holds no site (serve) · 4 start run in the main tree · else the server's own.
 *
 * Tested by `new-site.test.mjs`.
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { constants } from 'node:os';
import { basename, dirname, join } from 'node:path';

import { runMain } from '../../lib/browser/surface.mjs';
import { freePort, PLUGIN_ROOT } from '../../lib/config.mjs';
import { HarnessError } from '../../lib/errors.mjs';
import { projectContext } from '../../lib/projectRoot.mjs';
import { fill, freeFolder, isLeftover, parseArgs, starterValues, targetPath, worktreeName } from './newSiteLib.mjs';

const USAGE = `usage: design-harness new-site name [<folder>]
       design-harness new-site start <folder> --product "<name>" --language <code> [--message "<commit message>"]
       design-harness new-site serve <folder> [--port <n>]`;
const PACKAGES = ['astro', 'tailwindcss', '@tailwindcss/vite'];
const STARTER = join(PLUGIN_ROOT, 'setup', 'scaffold');
const READY_MS = 60_000;

const say = (line) => console.log(`new-site: ${line}`);
const fail = (message) => new HarnessError(message, { exitCode: 2 });

/** The process running now, which a signal to this one stops too. */
let child = null;
let stopped = null;
for (const signal of ['SIGTERM', 'SIGINT', 'SIGHUP']) {
  process.on(signal, () => {
    stopped = signal;
    child?.kill('SIGTERM');
  });
}

/** Starts a program with this one's output; `ended` resolves to its exit code. */
function start(cmd, args, cwd) {
  child = spawn(cmd, args, { cwd, stdio: ['ignore', 'inherit', 'inherit'] });
  return new Promise((resolve, reject) => {
    child.on('error', (err) => reject(fail(`could not start ${cmd}: ${err.message}`)));
    child.on('close', (code, signal) => {
      child = null;
      resolve(code ?? 128 + (constants.signals[signal] || 0));
    });
  });
}

async function npm(folder, args, cwd) {
  const code = await start('npm', ['--prefix', folder, ...args, '--no-audit', '--no-fund'], cwd);
  if (stopped || code !== 0) throw fail(stopped ? 'stopped while the packages were installed' : `npm ${args[0]} failed (exit ${code})`);
}

/** Which folders are taken: one that is there, that git ignores, or that has a worktree or branch of another run's. */
function takenBy(ctx, git) {
  const worktrees = git('worktree', 'list', '--porcelain').split('\n').filter((l) => l.startsWith('worktree ')).map((l) => basename(l.slice(9)));
  const branches = git('branch', '--format=%(refname:short)').split('\n');
  const ignored = (folder) => {
    try {
      git('check-ignore', '-q', '--', `${folder}/`);
      return true;
    } catch (err) {
      if (err.status === 1) return false; // nothing ignores it
      throw err;
    }
  };
  return (folder) => {
    const name = worktreeName(folder);
    return (
      existsSync(join(ctx.projectRoot, folder)) ||
      worktrees.includes(name) ||
      existsSync(join(ctx.mainTree, '.claude', 'worktrees', name)) ||
      branches.includes(name) ||
      branches.includes(`worktree-${name}`) ||
      ignored(folder)
    );
  };
}

/** The starter in the site's folder, installed and committed. */
async function make(opts, ctx, git) {
  const site = join(ctx.projectRoot, opts.folder);
  const values = starterValues(opts);
  try {
    for (const entry of readdirSync(STARTER, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const from = join(entry.parentPath, entry.name);
      const to = join(site, targetPath(from.slice(STARTER.length + 1)));
      mkdirSync(dirname(to), { recursive: true });
      writeFileSync(to, fill(readFileSync(from, 'utf8'), values));
    }
    await npm(opts.folder, ['install', ...PACKAGES], ctx.projectRoot);
    if (stopped) throw fail('stopped before the starter was committed');
    git('add', '--', opts.folder);
    try {
      git('commit', '-q', '-m', opts.message ?? `Add the starter of the ${opts.product} website`, '--', opts.folder);
    } catch (err) {
      throw fail(`git refused the commit (--message gives it another message): ${String(err.stderr || err.message).trim()}`);
    }
  } catch (err) {
    git('rm', '-r', '-q', '-f', '--cached', '--ignore-unmatch', '--', opts.folder);
    rmSync(site, { recursive: true, force: true });
    throw err instanceof HarnessError ? err : fail(String(err.stderr || err.message).trim());
  }
  say(`the starter is in ${opts.folder}/, committed as ${git('rev-parse', '--short', 'HEAD')}`);
}

/** The status the site answers with, or null while it does not. */
async function answer(url) {
  try {
    return (await fetch(url, { signal: AbortSignal.timeout(5000) })).status;
  } catch {
    return null;
  }
}

/** Whether something listens on a port of this machine. */
const inUse = (port) =>
  new Promise((ok) => {
    const socket = connect({ host: 'localhost', port });
    const end = (used) => () => {
      socket.destroy();
      ok(used);
    };
    socket.on('connect', end(true));
    socket.on('error', end(false));
  });

/**
 * Serves the site until it is stopped; the server's exit code. Where Astro sees that an agent runs
 * it, `astro dev` leaves a server behind and ends, which nobody then stops; `--ignore-lock` is the
 * option that keeps it here.
 */
async function serve(folder, ctx, wanted) {
  const site = join(ctx.projectRoot, folder);
  if (wanted && (await inUse(wanted))) throw fail(`port ${wanted} is in use`);
  const port = wanted ?? (await freePort());
  const url = `http://localhost:${port}`;
  if (stopped) throw fail('stopped before the site was served');
  const ended = start(join(site, 'node_modules', '.bin', 'astro'), ['dev', '--ignore-lock', '--port', String(port)], site);
  let running = true;
  const over = ended.finally(() => {
    running = false;
  });
  over.catch(() => {});
  const deadline = Date.now() + READY_MS;
  let status = null;
  while (running && !(status = await answer(url))) {
    if (Date.now() > deadline) {
      child?.kill('SIGTERM');
      await over;
      throw fail(`the site did not answer at ${url} within ${READY_MS / 1000} seconds; its server is stopped`);
    }
    await new Promise((ok) => setTimeout(ok, 200));
  }
  if (running) say(`served at ${url}${status < 400 ? '' : ` (its homepage answers ${status})`}`);
  return over;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.error) {
    console.error(`new-site: ${opts.error}\n${USAGE}`);
    return 1;
  }
  const ctx = projectContext();
  const git = (...args) => execFileSync('git', args, { cwd: ctx.projectRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

  if (opts.command === 'name') {
    const folder = freeFolder(opts.folder, takenBy(ctx, git));
    if (!folder) throw fail("no name is free for the site's folder, site to site-99: where the project's .gitignore ignores every new folder, it needs a line that lets the site's in, as `!/site/` does");
    console.log(`folder: ${folder}\nworktree: ${worktreeName(folder)}\ncommit: ${git('rev-parse', 'HEAD')}`);
    return 0;
  }
  const site = join(ctx.projectRoot, opts.folder);
  if (opts.command === 'start') {
    if (ctx.tree === 'main') {
      console.error('new-site: run it in the worktree the site is made in, never in the main tree');
      return 4;
    }
    if (existsSync(site)) {
      const committed = git('ls-files', '--', opts.folder) !== '';
      if (committed || !isLeftover(readdirSync(site))) {
        const next = committed ? `\`design-harness new-site serve ${opts.folder}\` serves a site that is there` : 'git holds none of it: where an interrupted start left it, delete it and run this again';
        console.error(`new-site: ${opts.folder}/ is there already, and nothing in it was changed; ${next}`);
        return 3;
      }
      rmSync(site, { recursive: true, force: true });
    }
    await make(opts, ctx, git);
  } else if (!existsSync(join(site, 'package.json'))) {
    console.error(`new-site: ${opts.folder}/ holds no site`);
    return 3;
  } else if (!existsSync(join(site, 'node_modules', '.bin', 'astro'))) {
    await npm(opts.folder, ['ci'], ctx.projectRoot);
  }
  return serve(opts.folder, ctx, opts.port);
}

runMain('new-site', main);
