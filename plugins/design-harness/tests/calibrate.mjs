#!/usr/bin/env node
/**
 * calibrate: the whole plugin against one plain sentence, judged blind by the owner
 * (docs/maintaining.md → „The plugin is compared with a plain sentence after a batch of changes";
 * `/calibrate`). Each of the three invented products in the repository's `calibration/products/`
 * gets two homepages, one made by the plugin's own steps and one from that sentence, in the same
 * repository, by the same model, with the same number of pictures. A maintainer's script, not a
 * `design-harness` tool.
 *
 *   node plugins/design-harness/tests/calibrate.mjs due
 *   node plugins/design-harness/tests/calibrate.mjs prepare [--commit <ref>]
 *   node plugins/design-harness/tests/calibrate.mjs run <folder> [--model <id>] [--effort <level>]
 *   node plugins/design-harness/tests/calibrate.mjs blind <folder>
 *   node plugins/design-harness/tests/calibrate.mjs reveal <folder> --picks <A|B|same|bad>,… [--why "<the owner's words>"]
 *
 * due: prints „due" or „not due", with how many changes the homepages' text took since the last
 * comparison (each renewed the lock, `homepage-lock.json`) and how much of it is new or gone.
 *
 * prepare: makes `~/.cache/design-harness/scratch/calibration-<UTC date and time>/` and prints it.
 * It holds a copy of the plugin as the commit has it (`origin/main` by default), without its tests
 * and its maintainers' doc, and six folders with random names, each a product's repository and a
 * prompt. Which of the three homepages the plugin's side builds is drawn here, by lot.
 *
 * run: one clean `claude` session per page, all at once, on the model and at the effort of the last
 * comparison unless others are given, so that results compare. A session that is finished and still
 * open behind a server of its own is ended. It prints how many are done, the minutes and the cost
 * of all together: a page's own would tell its side. Run again, it makes only the pages that are
 * not done, each afresh; one that fails twice ends the comparison. Exit 1 while one is not done.
 *
 * blind: builds the plugin's sites, writes every page to `<folder>/blind/<product>/<a|b>/` in one
 * form that does not say what made it (`standalonePage.mjs`), the letters drawn so that no side is
 * A for every product, and `blind/index.html`, which links them. Each page and its copy are then
 * opened at three widths. It prints what is broken on a page, and exits 1 where the copying broke
 * something. Run again, it keeps the letters.
 *
 * reveal: the owner's picks, in the order the overview lists the products; only then is the key
 * printed. Adds the result to the repository's `calibration/log.json`, which is committed.
 *
 * `<folder>/.pages.json` and `<folder>/.key.json` say which page is whose: nobody opens them before
 * the owner has picked. Needs `claude`, `playwright-cli` and the image key (`design-harness doctor`).
 * Exit codes: 0 done · 1 bad arguments, a failed step or an unfinished page.
 * The pure half is `calibrateLib.mjs`, tested by `calibrate.test.mjs`.
 */
import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, openSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pwAsync } from '../lib/browser/playwright.mjs';
import { listen, serveFolder } from '../tools/static-server/staticServerLib.mjs';
import { BACK, calibrationFolder, dueLine, faultsOf, IMAGES, lastResult, lookScript, mixedKey, outcome, overview, parseArgs, plainPrompt, pluginPrompt, sessionArgs, sessionEnv, shareMoved, SIDES } from './calibrateLib.mjs';
import { PASSAGES, passageText } from './homepage-lock.mjs';
import { standalone } from './standalonePage.mjs';
import { copyPlugin } from './trial.mjs';
import { UsageError } from './trialLib.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = resolve(HERE, '..');
const REPO_ROOT = resolve(PLUGIN_ROOT, '..', '..');
const PRODUCTS_DIR = join(REPO_ROOT, 'calibration', 'products');
const LOG = process.env.CALIBRATION_LOG ?? join(REPO_ROOT, 'calibration', 'log.json');
const USAGE = 'usage: calibrate.mjs due | prepare [--commit REF] | run DIR [--model ID] [--effort LEVEL] | blind DIR | reveal DIR --picks A|B|same|bad,… [--why WORDS]';
/** Said above each pair, so that the owner knows what the page is to sell. */
const ABOUT = {
  driftlatch: 'A command line tool and CI check that reads Postgres migrations before they are deployed, says which would lock a busy table, and writes the safe version.',
  marrowby: 'A web app for small veterinary practices: appointments, each animal’s record and reminders, with a page where pet owners see their own animal’s record and book.',
  ridgewick: 'A web app that turns the GPS recording of a run, ride or hike into a map poster to download or have printed.',
};
const PRODUCTS = Object.keys(ABOUT);
/** How long a finished session may stay silent before it is ended, and how long any may take at all. */
const QUIET_MS = Number(process.env.CALIBRATION_QUIET_MS ?? 60_000);
const MOST_MS = 110 * 60_000; // under the two hours a background command may take

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const writeJson = (p, v) => writeFileSync(p, `${JSON.stringify(v, null, 2)}\n`);
const output = (cmd, args, cwd, env = process.env) => execFileSync(cmd, args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 }).trim();
const git = (args, cwd) => output('git', ['-c', 'user.name=dev', '-c', 'user.email=dev@localhost', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args], cwd);
const pagesFile = (folder) => join(folder, '.pages.json');
const finishedFile = (page) => join(page.dir, 'finished');

function due() {
  const last = readJson(LOG).at(-1);
  const inPlugin = 'plugins/design-harness';
  try {
    git(['cat-file', '-e', `${last.commit}^{commit}`], REPO_ROOT);
  } catch {
    throw new Error(`this clone does not reach back to the last comparison's commit: git fetch --unshallow origin, then again`);
  }
  const changes = Number(git(['rev-list', '--count', `${last.commit}..HEAD`, '--', `${inPlugin}/tests/homepage-lock.json`], REPO_ROOT));
  const text = (read) => PASSAGES.map((p) => {
    try {
      return passageText(read(p.file ?? p.name), p);
    } catch {
      return ''; // the file or the part was not there then
    }
  }).join('\n');
  const before = text((f) => git(['show', `${last.commit}:${inPlugin}/${f}`], REPO_ROOT));
  const after = text((f) => readFileSync(join(PLUGIN_ROOT, f), 'utf8'));
  console.log(dueLine({ changes, share: shareMoved(before, after), last }));
}

/** One page's folder: the product's repository as its owner would have it, and the prompt. */
function makePage(folder, page) {
  const { dir, product, side } = page;
  const repo = join(dir, product);
  cpSync(join(PRODUCTS_DIR, product), repo, { recursive: true });
  git(['init', '-q', '-b', 'main'], repo);
  git(['add', '-A'], repo);
  git(['commit', '-q', '-m', 'Current state'], repo);
  for (const d of ['pictures', 'run']) mkdirSync(join(dir, d));
  const pluginRoot = join(folder, 'plugin');
  let prompt = plainPrompt({ pluginRoot, name: page.name, images: IMAGES });
  if (side === 'plugin') {
    const said = Object.fromEntries(output(join(pluginRoot, 'bin', 'design-harness'), ['new-site', 'name'], repo).split('\n').map((l) => l.split(': ')));
    if (said.folder !== 'site') throw new Error(`new-site names the folder ${said.folder}, where the prompt says site`);
    git(['worktree', 'add', '-q', '-b', said.worktree, join(repo, '.claude', 'worktrees', said.worktree), said.commit], repo);
    appendFileSync(join(repo, '.git', 'info', 'exclude'), '.claude/worktrees/\n.playwright-cli/\n.design-harness/\n');
    page.cwd = join(repo, '.claude', 'worktrees', said.worktree);
    prompt = pluginPrompt({ pluginRoot, work: join(dir, 'run'), page: `home-${page.home}`, images: IMAGES, finished: finishedFile(page) });
  } else {
    page.cwd = repo;
  }
  writeFileSync(join(dir, 'prompt.md'), prompt);
}

function prepare(opts) {
  const folder = calibrationFolder(homedir(), new Date());
  const commit = git(['rev-parse', '--verify', `${opts.commit ?? 'origin/main'}^{commit}`], REPO_ROOT);
  mkdirSync(folder, { recursive: true });
  const plugin = copyPlugin(commit, join(folder, 'plugin'));
  for (const f of ['tests', join('docs', 'maintaining.md')]) rmSync(join(plugin, f), { recursive: true }); // they say what this is
  const names = new Set();
  while (names.size < PRODUCTS.length * 2) names.add(`${'bcdfghjkmnpqrstvwxz'[Math.floor(Math.random() * 19)]}${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`);
  const pages = PRODUCTS.flatMap((product) => SIDES.map((side) => ({ product, side }))).map((p, i) => {
    const name = [...names][i];
    return { ...p, name, dir: join(folder, name), home: 1 + Math.floor(Math.random() * 3) };
  });
  for (const page of pages) makePage(folder, page);
  writeJson(pagesFile(folder), { commit, pages });
  console.log(`folder: ${folder}`);
  console.log(`the plugin as ${opts.commit ?? 'origin/main'} has it (${commit.slice(0, 9)}), ${pages.length} pages to make, up to ${IMAGES} pictures each`);
}

/** Where the finished page of a session stands before it is built, or null where there is none. */
function pageSource(page) {
  if (page.side === 'plain') return existsSync(join(page.cwd, 'homepage', 'index.html')) ? join(page.cwd, 'homepage', 'index.html') : null;
  const pages = join(page.cwd, 'site', 'src', 'pages');
  return [`home-${page.home}.astro`, join(`home-${page.home}`, 'index.astro')].map((f) => join(pages, f)).find((f) => existsSync(f)) ?? null;
}

const stream = (page) => (existsSync(join(page.dir, 'session.jsonl')) ? readFileSync(join(page.dir, 'session.jsonl'), 'utf8') : '');
function isDone(page) {
  const result = lastResult(stream(page));
  return Boolean(result && !result.error && pageSource(page) && (page.side === 'plain' || existsSync(finishedFile(page))));
}

/** Runs a page's session to its end, and ends it where it has finished and stays open: resolves once nothing of it runs. */
function session(folder, page, { model, effort }) {
  const short = join('/tmp', `dh-${page.name}`);
  for (const d of ['t', 'd', 's']) mkdirSync(join(short, d), { recursive: true });
  const claude = join(homedir(), '.claude');
  const deny = [`${dirname(REPO_ROOT)}/**`, `${claude}/CLAUDE.md`, `${claude}/plugins/**`, `${claude}/projects/*/memory/**`, `${join(homedir(), '.config')}/**`];
  const file = (name) => join(page.dir, name);
  const child = spawn('claude', sessionArgs({ side: page.side, pluginRoot: join(folder, 'plugin'), work: file('run'), model, effort, deny }), {
    cwd: page.cwd,
    env: sessionEnv(process.env, { short, cap: join(HERE, 'imageCap.mjs'), pictures: file('pictures'), images: IMAGES }),
    stdio: [openSync(file('prompt.md'), 'r'), openSync(file('session.jsonl'), 'w'), openSync(file('session.err'), 'w')],
    detached: true, // its own group, so that what it left running ends with it
  });
  const stop = () => {
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch { /* nothing of it runs any more */ }
  };
  const began = Date.now();
  const watch = setInterval(() => {
    const silent = Date.now() - statSync(file('session.jsonl')).mtimeMs;
    if (Date.now() - began > MOST_MS || (silent > QUIET_MS && isDone(page))) stop();
  }, Math.min(5000, QUIET_MS));
  return {
    stop,
    ended: new Promise((ended, broken) => {
      child.on('error', (e) => {
        clearInterval(watch);
        broken(e);
      });
      child.on('close', () => {
        clearInterval(watch);
        stop();
        rmSync(short, { recursive: true, force: true });
        ended();
      });
    }),
  };
}

async function run(opts) {
  const folder = resolve(opts.folder);
  const about = readJson(pagesFile(folder));
  if (existsSync(join(folder, '.key.json'))) throw new UsageError('the owner has these pages already: they are judged as they are');
  const last = readJson(LOG).at(-1);
  about.model = opts.model ?? about.model ?? last.model;
  about.effort = opts.effort ?? about.effort ?? last.effort;
  const waiting = about.pages.filter((p) => !isDone(p));
  for (const page of waiting) {
    if (!existsSync(join(page.dir, 'session.jsonl'))) continue;
    about.spent = (about.spent ?? 0) + (lastResult(stream(page))?.cost ?? 0);
    const failed = join(folder, 'failed', page.name);
    if (existsSync(failed)) throw new UsageError(`${page.name} failed twice: the comparison ends here, and the owner is told why`);
    mkdirSync(dirname(failed), { recursive: true });
    renameSync(page.dir, failed);
    makePage(folder, page);
  }
  writeJson(pagesFile(folder), about);
  const began = Date.now();
  const sessions = waiting.map((page) => session(folder, page, about));
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      for (const s of sessions) s.stop();
      process.exit(1);
    });
  }
  await Promise.all(sessions.map((s) => s.ended));
  about.minutes = (about.minutes ?? 0) + Math.round((Date.now() - began) / 60000);
  about.cost = Number(((about.spent ?? 0) + about.pages.reduce((sum, p) => sum + (lastResult(stream(p))?.cost ?? 0), 0)).toFixed(2));
  writeJson(pagesFile(folder), about);
  const open = about.pages.filter((p) => !isDone(p));
  console.log(`${about.pages.length - open.length} of ${about.pages.length} done on ${about.model}, ${about.effort} effort: ${about.minutes} min, $${about.cost}`);
  for (const p of open) console.log(`not done: ${p.name} (${join(p.dir, 'session.err')}, session.jsonl beside it)`);
  if (open.length) process.exitCode = 1;
}

/** The finished page as files: the plugin's site built, the plain one as it is. */
function built(page) {
  if (page.side === 'plain') return { page: pageSource(page), root: dirname(pageSource(page)), path: '/' };
  const site = join(page.cwd, 'site');
  output('npm', ['run', 'build'], site, { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' });
  return { page: join(site, 'dist', `home-${page.home}`, 'index.html'), root: join(site, 'dist'), path: `/home-${page.home}/` };
}

/** What a browser of its own finds on the pages of `list`, one after another. */
async function lookAt(folder, list, i) {
  const name = `calibrate-${process.pid}-${i}`;
  const script = join(folder, `.look-${i}.js`);
  writeFileSync(script, lookScript(list));
  try {
    const opened = await pwAsync(name, ['open', 'about:blank']);
    if (opened.status) throw new Error(`playwright-cli open failed: ${opened.stderr || opened.stdout}`);
    const said = await pwAsync(name, ['run-code', `--filename=${script}`]);
    const line = said.stdout.split('### Result')[1]?.trim().split('\n')[0];
    if (said.status || !line) throw new Error(`the browser could not open the pages: ${(said.stderr || said.stdout).slice(0, 600)}`);
    return JSON.parse(JSON.parse(line));
  } finally {
    await pwAsync(name, ['close']);
    rmSync(script, { force: true });
  }
}

async function blind(opts) {
  const folder = resolve(opts.folder);
  const about = readJson(pagesFile(folder));
  const open = about.pages.filter((p) => !isDone(p)).length;
  if (open) throw new UsageError(`${open} of the pages are not done: run makes them`);
  const keyFile = join(folder, '.key.json');
  if (!existsSync(keyFile)) writeJson(keyFile, mixedKey(PRODUCTS, Math.random()));
  const key = readJson(keyFile);
  const out = join(folder, 'blind');
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, 'first'), { recursive: true });
  const servers = [];
  const serve = async (root) => {
    const server = serveFolder(root, { abs: false });
    servers.push(server);
    return `http://localhost:${await listen(server, 0)}`;
  };
  try {
    const shown = await serve(out);
    const looks = await Promise.all(PRODUCTS.flatMap((product) => ['A', 'B'].map(async (letter) => {
      const page = about.pages.find((p) => p.product === product && p.side === key[product][letter]);
      const files = built(page);
      const at = `${product}/${letter.toLowerCase()}`;
      const missing = await standalone({ ...files, out: join(out, at), last: BACK });
      return { product, letter, missing, at, original: `${await serve(files.root)}${files.path}` };
    })));
    const found = (await Promise.all(looks.map((l, i) => lookAt(folder, [
      { id: `${l.at} built`, url: l.original },
      { id: `${l.at} copy`, url: `${shown}/${l.at}/index.html`, shot: join(out, 'first', `${l.at.replace('/', '-')}.png`) },
    ], i)))).flat();
    const of = (id) => found.filter((f) => f.id === id);
    const { own, copied } = faultsOf(looks.map((l) => ({ ...l, built: of(`${l.at} built`), copy: of(`${l.at} copy`) })));
    writeFileSync(join(out, 'index.html'), overview(PRODUCTS, ABOUT));
    console.log(join(out, 'index.html'));
    console.log(own.length ? `broken on the pages themselves:\n  ${own.join('\n  ')}` : 'nothing is broken on the pages');
    if (copied.length) {
      console.log(`broken by the copying, to be mended in standalonePage.mjs before the owner sees them:\n  ${copied.join('\n  ')}`);
      process.exitCode = 1;
    }
  } finally {
    for (const s of servers) s.close();
  }
}

function reveal(opts) {
  const folder = resolve(opts.folder);
  const keyFile = join(folder, '.key.json');
  if (!existsSync(keyFile)) throw new UsageError('the owner has not seen these pages yet: blind makes them ready');
  const about = readJson(pagesFile(folder));
  if (about.picks) throw new UsageError(`the owner picked ${about.picks.join(',')} already, and calibration/log.json has it`);
  const key = readJson(keyFile);
  const result = outcome(PRODUCTS, opts.picks, key);
  const { commit, model, effort, minutes, cost } = about;
  const entry = { date: new Date().toISOString().slice(0, 10), commit, model, effort, images: IMAGES, minutes, cost, better: result.better, ...(opts.why ? { why: opts.why } : {}) };
  writeJson(LOG, [...readJson(LOG), entry]);
  writeJson(pagesFile(folder), { ...about, picks: opts.picks });
  for (const p of PRODUCTS) console.log(`${p}: A the ${key[p].A}, B the ${key[p].B}; better: ${result.better[p]}`);
  console.log(`the plugin ${result.plugin}, the plain sentence ${result.plain} of ${PRODUCTS.length}: ${result.follows}.`);
  console.log(`Between two sides just as good, one of them is picked for all ${PRODUCTS.length} once in ${2 ** (PRODUCTS.length - 1)} comparisons.`);
  console.log(`added to ${LOG}`);
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const argv = process.argv.slice(2);
    if (!argv.length || argv.includes('--help') || argv.includes('-h')) {
      console.log(USAGE);
    } else {
      const opts = parseArgs(argv, PRODUCTS);
      await ({ due, prepare, run, blind, reveal })[opts.command](opts);
    }
  } catch (e) {
    console.error(e instanceof UsageError ? `calibrate: ${e.message}\n${USAGE}` : `calibrate: ${e.stderr?.toString().trim() || e.message}`);
    process.exitCode = 1;
  }
}
