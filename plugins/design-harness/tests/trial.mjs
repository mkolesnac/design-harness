#!/usr/bin/env node
/**
 * trial: tries a change to what a run draws against the text it replaces, blind
 * (docs/maintaining.md → „A change to what a run draws is tried before it is called done";
 * `/commit` step 4 → „The trial"). A maintainer's script, not a `design-harness` tool: the
 * plugin's runs never try the plugin.
 *
 *   node plugins/design-harness/tests/trial.mjs prepare --kind <look|page|picture|interactive|sections|arguments|readme> \
 *        --base <commit> --intent <improves|no-harm> [--out <new folder>] [--samples N] [--project <path>]
 *   node plugins/design-harness/tests/trial.mjs run <folder> --model <the model this session runs on> --effort <the effort it runs at>
 *   node plugins/design-harness/tests/trial.mjs blind <folder>
 *   node plugins/design-harness/tests/trial.mjs reveal <folder> --pick <X|Y> --bar <good|less-bad>
 *   node plugins/design-harness/tests/trial.mjs reveal <folder> --pick <same|bad>
 *
 * prepare: makes the trial's folder, `--out` where given, else a new one under the scratch folder,
 * `~/.cache/design-harness/scratch/trial-<kind>-<UTC date and time>` (`trialLib.mjs` → `trialFolder`;
 * never in or beside the repository: an `--out` there is refused), and prints it first. Then it copies the plugin twice, as the base commit has it to `<folder>/plugin-1` and as
 * this tree has it now, unstaged and untracked edits included, to `<folder>/plugin-2` (each
 * with this tree's `node_modules` where the lockfiles match, else `npm ci`), and makes one
 * scratch project per arm (`base`, `change`) and sample (2 by default, 1 for `look`), each in
 * `<folder>/s<number>/project` with an empty `sheet/` and `work/` beside it. The names are
 * numbers, and neither copy holds its history: a sample must not learn which arm it is. A
 * scratch project is a git repository holding a copy of `tests/fixtures/profile/`, set up
 * by its arm's own `bin/design-harness setup --yes` with the web and the app surface served
 * by its arm's `static-server` over `tests/fixtures/site/`, for `look` and `arguments` with no
 * look built (`site/IDENTITY.md` empty, no `site/DESIGN.md`), as a creation's stage finds it (and for `readme` the README's „Pictures" naming no top picture,
 * so the stage renders two directions), the trial anchors (`~/.cache/design-harness/trial/anchors/`, the
 * pieces the owner turned down in trials) copied into its gallery's `anchors/`, and the
 * product facts' stamp at the project's commit. With
 * `--project`, it is a clone of that project as committed, and nothing in it is changed but
 * that the project's craft-bar store (`<main tree>/.design-harness/craft-bar/`, which no clone
 * carries) is copied into it, so a sample captures only what the store lacks or holds too old.
 * Writes `<folder>/trial.json` and an empty `<folder>/input/input.md`, whose folder also takes
 * the files the input names, and prints each sample's arm, plugin root and project.
 *
 * run: one clean `claude` session per sample, all at once, each started in its scratch project
 * with no settings, plugin, MCP server or saved notes, on the model and at the effort given
 * (`sessionArgs`), and told its paths, the
 * rules and its kind's entry of docs/maintaining.md (`samplePrompt`). Prints how each ended,
 * its minutes and cost, never what it made, and appends the same lines to `<folder>/run.log`. Run again, it starts only the samples that did not
 * finish, each afresh, what the first attempt left moved to `<folder>/failed/`; a sample that
 * failed twice is refused. Exit 1 while a sample is unfinished. `claude` comes from PATH.
 *
 * blind: copies each sample's `sheet/` to `<folder>/blind/<X|Y>-<n>/`, the arms given the
 * labels in a random order, the entries renamed 01, 02 … in their sorted order; the key goes
 * to `<folder>/.key.json`, which nobody reads before the owner has picked. Prints the folders.
 * An entry is a file, or a live page's folder: its `index.html` and the files it loads, copied
 * whole. Where the sheets hold text files only, it also writes `<folder>/blind/compare.html`, X
 * and Y side by side with a row per sample, and prints its path last: the page the owner
 * judges on. For `arguments` that page draws each argument as a wireframe of the page it would
 * be, the same wireframe for X and Y, with the sections of one place level (`wireframePage`);
 * where any text is not in the form the kind's entry gives, the whole page shows the texts
 * instead, and a line on stderr says so. Where any sheet holds a live page (an `.html` file or a page's folder: an
 * `interactive` page, a piece that moves), `compare.html` shows every entry of a sheet one at a
 * time, pages live and pictures as pictures, with buttons for the version, the sample, the
 * entry and the width, and is served (`design-harness static-server <folder>/blind`), never
 * opened as a file.
 *
 * reveal: records the owner's pick and, where they picked a side, whether they called it good
 * enough or only less bad (`--bar`): the better of two bad sides is still bad. Then prints the
 * key, the verdict for the intent stated at prepare, and a line for the commit message. Exit 3
 * when the change fails the trial.
 *
 * Exit codes: 0 done · 1 bad arguments or a failed step · 3 the change failed the trial.
 * The pure half is `trialLib.mjs`, tested by `trial.test.mjs`.
 */
import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, constants, copyFileSync, cpSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mainTree, STATE_DIR } from '../lib/projectRoot.mjs';
import { assignLabels, ARMS, commitLine, misplacedTrial, trialFolder, comparePage, compareSheets, copyName, fixtureSets, identityFor, kindEntry, NEW_SITE_KINDS, parseArgs, readmeProductForTrial, restamp, sampleName, samplePrompt, sessionArgs, sessionEnd, sessionEnv, UsageError, verdict, wireframePage } from './trialLib.mjs';

const PLUGIN_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE = join(PLUGIN_ROOT, 'tests', 'fixtures', 'profile');
/** The pieces the owner turned down in trials: the trials' stand-in for a gallery's anchors, kept out of the repository. */
const TRIAL_ANCHORS = join(homedir(), '.cache', 'design-harness', 'trial', 'anchors');
const countFiles = (dir) => (existsSync(dir) ? readdirSync(dir, { recursive: true }).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).length : 0);
const USAGE = 'usage: trial.mjs prepare --kind K --base COMMIT --intent improves|no-harm [--out DIR] [--samples N] [--project PATH] | run DIR --model ID --effort LEVEL | blind DIR | reveal DIR --pick X|Y --bar good|less-bad | reveal DIR --pick same|bad';

const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const git = (args, cwd) =>
  run('git', ['-c', 'user.name=Trial', '-c', 'user.email=trial@example.com', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args], cwd);
const today = () => new Date().toISOString().slice(0, 10);
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const inputFile = (out) => join(out, 'input', 'input.md');
const INPUT_HEAD = '# The trial\'s input\n\nWritten once, before any sample runs, and handed to every sample whole. What it names lies beside it.\n';
const visible = (dir) => (existsSync(dir) ? readdirSync(dir).filter((f) => !f.startsWith('.')).sort() : []);
const writeJson = (p, v) => writeFileSync(p, `${JSON.stringify(v, null, 2)}\n`);

/** The plugin as `sha` has it, or as this tree has it now where `sha` is null, copied to `dest` without its history. */
function copyPlugin(sha, dest) {
  mkdirSync(dest);
  if (sha) {
    const tar = `${dest}.tar`;
    const path = git(['rev-parse', '--show-prefix'], PLUGIN_ROOT).replace(/\/$/, '');
    git(['archive', '--format=tar', '-o', tar, `${sha}:${path}`], git(['rev-parse', '--show-toplevel'], PLUGIN_ROOT));
    run('tar', ['-xf', tar, '-C', dest]);
    rmSync(tar);
  } else {
    const files = git(['ls-files', '-z', '--cached', '--others', '--exclude-standard'], PLUGIN_ROOT).split('\0');
    for (const f of files) if (f && existsSync(join(PLUGIN_ROOT, f))) cpSync(join(PLUGIN_ROOT, f), join(dest, f), { verbatimSymlinks: true });
  }
  const modules = join(PLUGIN_ROOT, 'node_modules');
  const lock = (root) => readFileSync(join(root, 'package-lock.json'), 'utf8');
  if (existsSync(modules) && lock(dest) === lock(PLUGIN_ROOT)) {
    cpSync(modules, join(dest, 'node_modules'), { recursive: true, verbatimSymlinks: true, mode: constants.COPYFILE_FICLONE });
  } else {
    run('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], dest);
  }
  return dest;
}

/** The craft-bar store of the project a trial is tried on, or null where it has none. */
function craftBarStore(project) {
  const store = join(mainTree(resolve(project)), STATE_DIR, 'craft-bar');
  return existsSync(store) && readdirSync(store).length ? store : null;
}

function prepare(opts) {
  const out = resolve(opts.out ?? trialFolder(homedir(), opts.kind, new Date()));
  const misplaced = misplacedTrial(out, git(['rev-parse', '--show-toplevel'], PLUGIN_ROOT));
  if (misplaced) throw new UsageError(`${misplaced}: a trial goes under the scratch folder (leave out --out)`);
  if (existsSync(out) && readdirSync(out).length) throw new UsageError(`${out} is not empty: a trial starts in a new folder`);
  mkdirSync(out, { recursive: true });
  const baseSha = git(['rev-parse', '--verify', `${opts.base}^{commit}`], PLUGIN_ROOT);
  const roots = { base: copyPlugin(baseSha, join(out, copyName('base'))), change: copyPlugin(null, join(out, copyName('change'))) };
  const store = opts.project ? craftBarStore(opts.project) : null;
  const samples = [];
  for (const arm of ARMS) {
    for (let n = 1; n <= opts.samples; n++) {
      const name = sampleName(arm, n);
      const dir = join(out, name);
      const project = join(dir, 'project');
      for (const d of ['sheet', 'work']) mkdirSync(join(dir, d), { recursive: true });
      if (opts.project) {
        git(['clone', '--quiet', resolve(opts.project), project], out);
        if (store) cpSync(store, join(project, STATE_DIR, 'craft-bar'), { recursive: true });
      } else {
        mkdirSync(project);
        git(['init', '-q', '-b', 'main'], project);
        cpSync(FIXTURE, project, { recursive: true });
        if (countFiles(TRIAL_ANCHORS) > 0) cpSync(TRIAL_ANCHORS, join(project, 'docs', 'design', 'site-calibration', 'anchors'), { recursive: true });
        run(join(roots[arm], 'bin', 'design-harness'), ['setup', '--yes', ...fixtureSets(roots[arm])], project);
        const identity = join(project, 'site', 'IDENTITY.md');
        writeFileSync(identity, identityFor(opts.kind, readFileSync(identity, 'utf8')));
        if (NEW_SITE_KINDS.includes(opts.kind)) rmSync(join(project, 'site', 'DESIGN.md'));
        if (opts.kind === 'readme') {
          const readme = join(project, 'docs', 'readme', 'PRODUCT.md');
          writeFileSync(readme, readmeProductForTrial(readFileSync(readme, 'utf8')));
        }
        git(['add', '-A'], project);
        git(['commit', '-q', '-m', 'The fixture project, set up for a trial'], project);
        const facts = join(project, 'docs', 'product-facts.md');
        writeFileSync(facts, restamp(readFileSync(facts, 'utf8'), today(), git(['rev-parse', '--short=9', 'HEAD'], project)));
        git(['commit', '-q', '-am', 'The product facts, stamped at the project commit'], project);
      }
      samples.push({ arm, n, name, dir, project, pluginRoot: roots[arm] });
    }
  }
  writeJson(join(out, 'trial.json'), {
    kind: opts.kind, intent: opts.intent, base: opts.base, baseSha, created: today(),
    project: opts.project ? resolve(opts.project) : 'the fixture', samples,
  });
  mkdirSync(join(out, 'input'));
  writeFileSync(inputFile(out), INPUT_HEAD);
  console.log(`trial folder: ${out}`);
  console.log(`trial: ${opts.kind}, intent ${opts.intent}, base ${opts.base} (${baseSha.slice(0, 9)}), ${opts.samples} per arm`);
  for (const s of samples) console.log(`${s.name}\t${s.arm} ${s.n}\tplugin root ${s.pluginRoot}\tproject ${s.project}`);
  console.log(`input: ${inputFile(out)}`);
  if (opts.project) console.log(store ? `craft-bar store: ${store}, copied into each project` : 'craft-bar store: the project has none, so each sample captures the craft bar itself');
  const anchors = opts.project ? null : countFiles(TRIAL_ANCHORS);
  if (anchors !== null) console.log(`trial anchors: ${anchors} in ${TRIAL_ANCHORS}${anchors > 0 ? ', copied into each project\'s gallery anchors/' : ''}${anchors < 4 ? ' — fewer than four: the plugin\'s own rejected pictures make up the rest' : ''}`);
}

/** How a sample's last session ended, or null where none was started. */
function endOf(sample) {
  const file = join(sample.dir, 'session.json');
  if (!existsSync(file)) return null;
  const started = statSync(join(sample.dir, 'prompt.md'), { throwIfNoEntry: false })?.mtimeMs;
  return {
    ...sessionEnd(readFileSync(file, 'utf8'), visible(join(sample.dir, 'sheet')).length),
    minutes: started === undefined ? 0 : Math.round((statSync(file).mtimeMs - started) / 60000),
  };
}

/** Moves what a failed attempt left out of the sample's folder, and puts its project back as committed, its craft-bar store kept: what it captured is still the craft bar. */
function setAside(out, sample) {
  const failed = join(out, 'failed', sample.name);
  if (existsSync(failed)) throw new UsageError(`${sample.name} failed twice: the trial ends here, and the owner is told why`);
  mkdirSync(failed, { recursive: true });
  for (const f of readdirSync(sample.dir)) if (f !== 'project') renameSync(join(sample.dir, f), join(failed, f));
  for (const d of ['sheet', 'work']) mkdirSync(join(sample.dir, d));
  git(['reset', '--quiet', '--hard'], sample.project);
  git(['clean', '-fdxq', '-e', 'node_modules', '-e', `${STATE_DIR}/craft-bar`], sample.project);
}

async function runSamples(opts) {
  const out = resolve(opts.out);
  const trial = readJson(join(out, 'trial.json'));
  if (existsSync(join(out, '.key.json'))) throw new UsageError('this trial is blinded already: its samples are judged as they are');
  if (readFileSync(inputFile(out), 'utf8').trim() === INPUT_HEAD.trim()) throw new UsageError(`${inputFile(out)} holds no input yet`);
  const entry = kindEntry(readFileSync(join(PLUGIN_ROOT, 'docs', 'maintaining.md'), 'utf8'), trial.kind);
  const waiting = trial.samples.filter((s) => !endOf(s)?.done);
  for (const s of waiting) if (endOf(s)) setAside(out, s);
  const sessions = [];
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      for (const c of sessions) c.kill();
      process.exit(1);
    });
  }
  await Promise.all(waiting.map((s) => new Promise((ended, broken) => {
    const at = (f) => join(s.dir, f);
    writeFileSync(at('prompt.md'), samplePrompt({ ...s, label: basename(out), input: inputFile(out), entry }));
    const child = spawn('claude', sessionArgs({ ...s, inputDir: join(out, 'input'), model: opts.model, effort: opts.effort }), {
      cwd: s.project,
      env: sessionEnv(process.env, { onFixture: trial.project === 'the fixture' }),
      stdio: [openSync(at('prompt.md'), 'r'), openSync(at('session.json'), 'w'), openSync(at('session.err'), 'w')],
    });
    sessions.push(child);
    child.on('error', (e) => {
      rmSync(at('session.json'));
      broken(e);
    });
    child.on('close', ended);
  })));
  const report = trial.samples.map((s) => {
    const e = endOf(s);
    const cost = e.cost === undefined ? '' : `\t${e.minutes} min, $${e.cost.toFixed(2)}${e.denials ? `, ${e.denials} calls denied` : ''}`;
    if (!e.done) process.exitCode = 1;
    return `${s.name}\t${e.done ? 'done' : 'failed'}${cost}${e.say ? `\t${e.say}` : ''}`;
  });
  console.log(report.join('\n'));
  appendFileSync(join(out, 'run.log'), `${new Date().toISOString()}\n${report.join('\n')}\n`);
}

function blind(opts) {
  const out = resolve(opts.out);
  const trial = readJson(join(out, 'trial.json'));
  const keyFile = join(out, '.key.json');
  if (existsSync(keyFile)) throw new UsageError('this trial is blinded already: its sheets went to the owner under that key');
  const unfinished = trial.samples.filter((s) => !endOf(s)?.done).map((s) => s.name);
  if (unfinished.length) throw new UsageError(`${unfinished.join(', ')} did not finish: every sample does before the trial is blinded (run)`);
  const key = assignLabels(Math.random());
  const sampleOf = (arm, i) => trial.samples.find((s) => s.arm === arm && s.n === i);
  const n = Math.max(...trial.samples.map((s) => s.n));
  const folders = [];
  const texts = { X: [], Y: [] };
  const shown = {};
  let textOnly = true;
  for (const label of ['X', 'Y']) {
    for (let i = 1; i <= n; i++) {
      const sample = sampleOf(key[label], i);
      const src = join(sample.dir, 'sheet');
      const files = visible(src);
      const dest = join(out, 'blind', `${label}-${i}`);
      mkdirSync(dest, { recursive: true });
      shown[`${label}-${i}`] = files.map((f, j) => {
        const number = String(j + 1).padStart(2, '0');
        if (!statSync(join(src, f)).isDirectory()) {
          copyFileSync(join(src, f), join(dest, `${number}${extname(f)}`));
          return `${number}${extname(f)}`;
        }
        if (!existsSync(join(src, f, 'index.html'))) throw new UsageError(`${sample.name}/sheet/${f} is a folder with no index.html: a folder in a sheet is a live page`);
        cpSync(join(src, f), join(dest, number), { recursive: true });
        return `${number}/index.html`;
      });
      folders.push(dest);
      if (files.every((f) => /\.(md|txt)$/i.test(f))) texts[label].push(files.map((f) => readFileSync(join(src, f), 'utf8')).join('\n\n'));
      else textOnly = false;
    }
  }
  writeJson(keyFile, key);
  for (const f of folders) console.log(f);
  const live = Object.values(shown).some((entries) => entries.some((e) => e.endsWith('.html')));
  if (textOnly || live) {
    const page = join(out, 'blind', 'compare.html');
    const drawn = textOnly && trial.kind === 'arguments' ? wireframePage(texts) : null;
    if (textOnly && trial.kind === 'arguments' && !drawn) console.error('trial: a text is not in the form docs/maintaining.md → `arguments` gives, so the page shows the texts, not wireframes');
    writeFileSync(page, drawn ?? (textOnly ? comparePage(texts) : compareSheets(shown)));
    console.log(page);
  }
}

function reveal(opts) {
  const out = resolve(opts.out);
  const trialFile = join(out, 'trial.json');
  const trial = readJson(trialFile);
  const keyFile = join(out, '.key.json');
  if (!existsSync(keyFile)) throw new UsageError('this trial is not blinded yet: run blind first');
  if (trial.pick && trial.pick !== opts.pick) throw new UsageError(`the owner picked ${trial.pick} already`);
  if (trial.bar && trial.bar !== opts.bar) throw new UsageError(`the owner called it ${trial.bar} already`);
  trial.pick = opts.pick;
  trial.bar = opts.bar;
  writeJson(trialFile, trial);
  const key = readJson(keyFile);
  const v = verdict(trial.intent, opts.pick, key, opts.bar);
  console.log(`X was the ${key.X}, Y the ${key.Y}.`);
  console.log(`${v.pass ? 'pass' : 'fail'}: ${v.why}.`);
  console.log(`Commit message: ${commitLine(trial, key, v)}`);
  if (!v.pass) process.exitCode = 3;
}

try {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h') || !argv.length) {
    console.log(USAGE);
  } else {
    const opts = parseArgs(argv);
    await ({ prepare, run: runSamples, blind, reveal })[opts.command](opts);
  }
} catch (e) {
  console.error(e instanceof UsageError ? `trial: ${e.message}\n${USAGE}` : `trial: ${e.stderr?.toString().trim() || e.message}`);
  process.exitCode = 1;
}
