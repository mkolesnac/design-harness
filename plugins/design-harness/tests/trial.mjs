#!/usr/bin/env node
/**
 * trial: tries a change to what a run draws against the text it replaces, blind
 * (docs/maintaining.md → „A change to what a run draws is tried before it is called done";
 * `/commit` step 4 → „The trial"). A maintainer's script, not a `design-harness` tool: the
 * plugin's runs never try the plugin.
 *
 *   node plugins/design-harness/tests/trial.mjs prepare --kind <look|page|picture|interactive|sections|arguments|ui|readme> \
 *        --base <commit> --intent <improves|no-harm> --out <new folder> [--samples N] [--project <path>]
 *   node plugins/design-harness/tests/trial.mjs blind <folder>
 *   node plugins/design-harness/tests/trial.mjs reveal <folder> --pick <X|Y> --bar <good|less-bad>
 *   node plugins/design-harness/tests/trial.mjs reveal <folder> --pick <same|bad>
 *   node plugins/design-harness/tests/trial.mjs clean <folder>
 *
 * prepare: checks the base out as a detached git worktree, `<folder>/base-tree` (its plugin
 * root takes this tree's `node_modules` where the lockfiles match, else `npm ci`), and makes
 * one scratch project per arm (`base`, `change`) and sample (2 by default), each in
 * `<folder>/<arm>-<n>/project` with an empty `<folder>/<arm>-<n>/sheet/` beside it. A
 * scratch project is a git repository holding a copy of `tests/fixtures/profile/`, set up
 * by its arm's own `bin/design-harness setup --yes` with the web and the app surface served
 * by its arm's `static-server` over `tests/fixtures/site/`, `site/IDENTITY.md` in the mode
 * the kind's stage needs (and for `readme` the README's „Pictures" naming no top picture,
 * so its rework renders two directions), the trial anchors (`~/.cache/design-harness/trial/anchors/`, the
 * pieces the owner turned down in trials) copied into its gallery's `anchors/`, and the
 * product facts' stamp at the project's commit. With
 * `--project`, it is a clone of that project as committed, and nothing in it is changed.
 * Writes `<folder>/trial.json` and an empty `<folder>/input.md`, and prints each sample's
 * plugin root and project.
 *
 * blind: copies each sample's `sheet/` to `<folder>/blind/<X|Y>-<n>/`, the arms given the
 * labels in a random order, the files renamed 01, 02 … in their sorted order; the key goes
 * to `<folder>/.key.json`, which nobody reads before the owner has picked. Prints the folders.
 * Where the sheets hold text files only, it also writes `<folder>/blind/compare.html`, X
 * and Y side by side with a row per sample, and prints its path last: the page the owner
 * judges on. Where each sheet holds one live page (`interactive`), that page shows them one at
 * a time with buttons for the version, the sample and the width, and is served
 * (`design-harness static-server <folder>/blind`), never opened as a file.
 *
 * reveal: records the owner's pick and, where they picked a side, whether they called it good
 * enough or only less bad (`--bar`): the better of two bad sides is still bad. Then prints the
 * key, the verdict for the intent stated at prepare, and a line for the commit message. Exit 3
 * when the change fails the trial.
 *
 * clean: removes the base's worktree; the trial's folder stays.
 *
 * Exit codes: 0 done · 1 bad arguments or a failed step · 3 the change failed the trial.
 * The pure half is `trialLib.mjs`, tested by `trial.test.mjs`.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assignLabels, ARMS, commitLine, comparePage, comparePages, fixtureSets, identityFor, parseArgs, readmeProductForTrial, restamp, sampleDir, UsageError, verdict } from './trialLib.mjs';

const PLUGIN_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE = join(PLUGIN_ROOT, 'tests', 'fixtures', 'profile');
/** The pieces the owner turned down in trials: the trials' stand-in for a gallery's anchors, kept out of the repository. */
const TRIAL_ANCHORS = join(homedir(), '.cache', 'design-harness', 'trial', 'anchors');
const countFiles = (dir) => (existsSync(dir) ? readdirSync(dir, { recursive: true }).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).length : 0);
const USAGE = 'usage: trial.mjs prepare --kind K --base COMMIT --intent improves|no-harm --out DIR [--samples N] [--project PATH] | blind DIR | reveal DIR --pick X|Y --bar good|less-bad | reveal DIR --pick same|bad | clean DIR';

const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const git = (args, cwd) =>
  run('git', ['-c', 'user.name=Trial', '-c', 'user.email=trial@example.com', '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args], cwd);
const today = () => new Date().toISOString().slice(0, 10);
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const writeJson = (p, v) => writeFileSync(p, `${JSON.stringify(v, null, 2)}\n`);

function prepare(opts) {
  const out = resolve(opts.out);
  if (existsSync(out) && readdirSync(out).length) throw new UsageError(`${out} is not empty: a trial starts in a new folder`);
  mkdirSync(out, { recursive: true });
  const repoRoot = git(['rev-parse', '--show-toplevel'], PLUGIN_ROOT);
  const baseSha = git(['rev-parse', '--verify', `${opts.base}^{commit}`], repoRoot);
  const baseTree = join(out, 'base-tree');
  git(['worktree', 'add', '--detach', '--quiet', baseTree, baseSha], repoRoot);
  const baseRoot = join(baseTree, relative(repoRoot, PLUGIN_ROOT));
  const lock = (root) => readFileSync(join(root, 'package-lock.json'), 'utf8');
  if (existsSync(join(PLUGIN_ROOT, 'node_modules')) && lock(baseRoot) === lock(PLUGIN_ROOT)) {
    symlinkSync(join(PLUGIN_ROOT, 'node_modules'), join(baseRoot, 'node_modules'), 'dir');
  } else {
    run('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund'], baseRoot);
  }
  const roots = { base: baseRoot, change: PLUGIN_ROOT };
  const samples = [];
  for (const arm of ARMS) {
    for (let n = 1; n <= opts.samples; n++) {
      const dir = join(out, sampleDir(arm, n));
      const project = join(dir, 'project');
      mkdirSync(join(dir, 'sheet'), { recursive: true });
      if (opts.project) {
        git(['clone', '--quiet', resolve(opts.project), project], out);
      } else {
        mkdirSync(project);
        git(['init', '-q', '-b', 'main'], project);
        cpSync(FIXTURE, project, { recursive: true });
        if (countFiles(TRIAL_ANCHORS) >= 4) cpSync(TRIAL_ANCHORS, join(project, 'docs', 'design', 'site-calibration', 'anchors'), { recursive: true });
        run(join(roots[arm], 'bin', 'design-harness'), ['setup', '--yes', ...fixtureSets(roots[arm])], project);
        const identity = join(project, 'site', 'IDENTITY.md');
        writeFileSync(identity, identityFor(opts.kind, readFileSync(identity, 'utf8'), today()));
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
      samples.push({ arm, n, dir, project, pluginRoot: roots[arm] });
    }
  }
  writeJson(join(out, 'trial.json'), {
    kind: opts.kind, intent: opts.intent, base: opts.base, baseSha, created: today(),
    project: opts.project ? resolve(opts.project) : 'the fixture', repoRoot, baseTree, samples,
  });
  writeFileSync(join(out, 'input.md'), '# The trial\'s input\n\nWritten once, before any sample runs, and handed to every sample whole.\n');
  console.log(`trial: ${opts.kind}, intent ${opts.intent}, base ${opts.base} (${baseSha.slice(0, 9)}), ${opts.samples} per arm`);
  for (const s of samples) console.log(`${sampleDir(s.arm, s.n)}\tplugin root ${s.pluginRoot}\tproject ${s.project}\tsheet ${join(s.dir, 'sheet')}`);
  console.log(`input: ${join(out, 'input.md')}`);
  const anchors = opts.project ? null : countFiles(TRIAL_ANCHORS);
  if (anchors !== null) console.log(`trial anchors: ${anchors} in ${TRIAL_ANCHORS}${anchors < 4 ? ' — fewer than four: the craft-bar readings give no score' : ', copied into each project\'s gallery anchors/'}`);
}

function blind(opts) {
  const out = resolve(opts.out);
  const trial = readJson(join(out, 'trial.json'));
  const keyFile = join(out, '.key.json');
  if (existsSync(keyFile)) throw new UsageError('this trial is blinded already: its sheets went to the owner under that key');
  const key = assignLabels(Math.random());
  const n = Math.max(...trial.samples.map((s) => s.n));
  const folders = [];
  const texts = { X: [], Y: [] };
  let textOnly = true;
  let pagesOnly = true;
  for (const label of ['X', 'Y']) {
    for (let i = 1; i <= n; i++) {
      const src = join(out, sampleDir(key[label], i), 'sheet');
      const files = existsSync(src) ? readdirSync(src).filter((f) => !f.startsWith('.')).sort() : [];
      if (!files.length) throw new UsageError(`${src} holds nothing: every sample writes its sheet before the trial is blinded; run a failed one again`);
      const dest = join(out, 'blind', `${label}-${i}`);
      mkdirSync(dest, { recursive: true });
      files.forEach((f, j) => copyFileSync(join(src, f), join(dest, `${String(j + 1).padStart(2, '0')}${extname(f)}`)));
      folders.push(dest);
      if (files.every((f) => /\.(md|txt)$/i.test(f))) texts[label].push(files.map((f) => readFileSync(join(src, f), 'utf8')).join('\n\n'));
      else textOnly = false;
      if (files.length !== 1 || !/\.html$/i.test(files[0])) pagesOnly = false;
    }
  }
  writeJson(keyFile, key);
  for (const f of folders) console.log(f);
  if (textOnly || pagesOnly) {
    const page = join(out, 'blind', 'compare.html');
    writeFileSync(page, textOnly ? comparePage(texts) : comparePages(n));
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

function clean(opts) {
  const trial = readJson(join(resolve(opts.out), 'trial.json'));
  if (existsSync(trial.baseTree)) git(['worktree', 'remove', '--force', trial.baseTree], trial.repoRoot);
  git(['worktree', 'prune'], trial.repoRoot);
  console.log(`removed ${trial.baseTree}`);
}

try {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h') || !argv.length) {
    console.log(USAGE);
  } else {
    const opts = parseArgs(argv);
    ({ prepare, blind, reveal, clean })[opts.command](opts);
  }
} catch (e) {
  console.error(e instanceof UsageError ? `trial: ${e.message}\n${USAGE}` : `trial: ${e.stderr?.toString().trim() || e.message}`);
  process.exitCode = 1;
}
