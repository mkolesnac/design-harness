/**
 * The pure half of `tests/trial.mjs`: the arguments, the scratch project's rewrites, what
 * a sample's session is told and how it ended, the blind labels, the page live pages are judged on and the verdict. Tested by `tests/trial.test.mjs`.
 */

/** The kinds of change a trial is for (docs/maintaining.md → „A blind comparison is made only when the owner asks for one"). */
export const KINDS = ['look', 'page', 'readme'];
export const INTENTS = ['improves', 'no-harm'];
export const PICKS = ['X', 'Y', 'Z', 'same', 'bad'];
/** Whether the side the owner picked is good enough to use as it is, or only the less bad of the two. */
export const BARS = ['good', 'less-bad'];
const BAR_WORDS = { good: 'good enough', 'less-bad': 'only less bad' };
export const ARMS = ['base', 'change'];
/**
 * The arms of a trial. Homepages (`look`) have a third, pages made from a plain request and no text
 * of the plugin's: of two texts that both limit what a builder does, a comparison of the two only
 * says which limits it less.
 */
export const armsFor = (kind) => (kind === 'look' ? [...ARMS, 'plain'] : ARMS);
const LABELS = ['X', 'Y', 'Z'];
const COUNT_WORDS = { 2: ['two', 'both'], 3: ['three', 'all three'] };
/**
 * Samples per arm, unless `--samples` says otherwise: two, since two draws of the image model
 * differ more than most changes do; one for `look`, whose sample already makes three homepages.
 */
export const SAMPLES = 2;
export const SAMPLES_BY_KIND = { look: 1 };
export const samplesFor = (kind) => SAMPLES_BY_KIND[kind] ?? SAMPLES;
/** The effort levels a sample's `claude` session takes (`claude --effort`). */
export const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];

export class UsageError extends Error {}

/**
 * The one folder a maintainer's session keeps what it makes and does not commit: trials,
 * a copy of the repository to try a change in, a patch set aside, a background command's log
 * (CLAUDE.md → „Rules" → „A session's scratch goes in one folder"). Never in or beside a repository.
 */
export const scratchDir = (home) => `${home.replace(/\/$/, '')}/.cache/design-harness/scratch`;
/**
 * Why a trial may not go in `out`, an absolute path, given the repository's root `top`, or null
 * where it may: never in the repository, nor beside it in the folder that holds it.
 */
export function misplacedTrial(out, top) {
  const strip = (p) => p.replace(/\/+$/, '');
  const [o, t] = [strip(out), strip(top)];
  const holder = t.slice(0, t.lastIndexOf('/'));
  if (o === t || o.startsWith(`${t}/`)) return `${out} is in the repository`;
  if (o === holder || o.slice(0, o.lastIndexOf('/')) === holder) return `${out} is beside the repository`;
  return null;
}
/** Where `prepare` puts a trial given no `--out`: a new folder under the scratch folder, named for its kind and the second it began, in UTC. */
export const trialFolder = (home, kind, now) => `${scratchDir(home)}/trial-${kind}-${now.toISOString().slice(0, 19).replace(/[T:]/g, '-')}`;

/** `prepare --kind K --base REF --intent I [--out DIR] [--project PATH] [--samples N]`, `run DIR --model ID --effort LEVEL`, `blind DIR`, `reveal DIR --pick P [--bar B]`. */
export function parseArgs(argv) {
  const [command, ...rest] = argv;
  const opts = { command };
  const positional = [];
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    const value = () => {
      const v = rest[++i];
      if (v === undefined || v.startsWith('--')) throw new UsageError(`${a} takes a value`);
      return v;
    };
    if (a === '--kind') opts.kind = value();
    else if (a === '--base') opts.base = value();
    else if (a === '--intent') opts.intent = value();
    else if (a === '--out') opts.out = value();
    else if (a === '--project') opts.project = value();
    else if (a === '--samples') opts.samples = Number(value());
    else if (a === '--model') opts.model = value();
    else if (a === '--effort') opts.effort = value();
    else if (a === '--pick') opts.pick = value();
    else if (a === '--bar') opts.bar = value();
    else if (a.startsWith('--')) throw new UsageError(`unknown argument ${a}`);
    else positional.push(a);
  }
  if (command === 'prepare') {
    if (!KINDS.includes(opts.kind)) throw new UsageError(`--kind is one of ${KINDS.join(', ')}`);
    if (!opts.base) throw new UsageError('--base names the commit the change is tried against (main, HEAD)');
    if (!INTENTS.includes(opts.intent)) throw new UsageError(`--intent is one of ${INTENTS.join(', ')}`);
    opts.samples ??= samplesFor(opts.kind);
    if (!Number.isInteger(opts.samples) || opts.samples < 1) throw new UsageError('--samples is a whole number from 1');
    if (positional.length) throw new UsageError(`prepare takes no ${positional[0]}`);
  } else if (['run', 'blind', 'reveal'].includes(command)) {
    if (positional.length !== 1) throw new UsageError(`${command} takes the trial's folder`);
    opts.out = positional[0];
    if (command === 'run' && !opts.model) throw new UsageError('run takes --model: the model this session runs on, which a sample would otherwise not share');
    if (command === 'run' && !EFFORTS.includes(opts.effort)) {
      throw new UsageError(`run takes --effort ${EFFORTS.join('|')}: the effort this session runs at, which a sample, loading no settings, would otherwise not share`);
    }
    if (command === 'reveal') {
      if (!PICKS.includes(opts.pick)) throw new UsageError(`reveal takes --pick ${PICKS.join('|')}`);
      const sidePicked = LABELS.includes(opts.pick);
      if (!sidePicked && opts.bar !== undefined) throw new UsageError(`--pick ${opts.pick} takes no --bar: the owner picked no side for it to be about`);
      if (sidePicked && !BARS.includes(opts.bar)) {
        throw new UsageError(`--pick ${opts.pick} takes --bar ${BARS.join('|')}: whether the owner called that side good enough, or only less bad`);
      }
    }
  } else {
    throw new UsageError('the command is prepare, run, blind or reveal');
  }
  if (command !== 'run' && opts.model !== undefined) throw new UsageError(`${command} takes no --model: it goes with run`);
  if (command !== 'run' && opts.effort !== undefined) throw new UsageError(`${command} takes no --effort: it goes with run`);
  if (command !== 'reveal' && opts.bar !== undefined) throw new UsageError(`${command} takes no --bar: it goes with reveal`);
  return opts;
}

/**
 * The README's `PRODUCT.md` with its „Pictures" naming no top picture, so the stage draws
 * its two directions of the first screen (`docs/readme/core.md` → 3): every
 * bullet of the section that names the top picture is dropped, the others kept.
 */
export function readmeProductForTrial(text) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^## Pictures\s*$/.test(l));
  if (start < 0) throw new Error('the README\'s PRODUCT.md holds no „## Pictures" section');
  let end = lines.findIndex((l, i) => i > start && /^#{1,2} /.test(l));
  if (end < 0) end = lines.length;
  const out = [];
  let dropping = false;
  for (let i = start + 1; i < end; i++) {
    const l = lines[i];
    if (/^- /.test(l)) dropping = /\btop picture\b/i.test(l);
    else if (!/^\s+\S/.test(l)) dropping = false;
    if (!dropping) out.push(l);
  }
  if (out.join('\n') === lines.slice(start + 1, end).join('\n')) throw new Error('the README\'s „Pictures" names no top picture: there is nothing to open');
  return [...lines.slice(0, start + 1), ...out, ...lines.slice(end)].join('\n');
}

/** The `setup --set` arguments that serve the fixture's pages from `pluginRoot` for its `app` surface. */
export function fixtureSets(pluginRoot) {
  const serve = `${pluginRoot}/bin/design-harness static-server ${pluginRoot}/tests/fixtures/site --port {port}`;
  return ['--set', `app.start=${serve}`, '--set', 'app.urlCommand=null'];
}

/** Which arm each blind label shows, every order as likely, from one random number in [0, 1). */
export function assignLabels(r, arms = ARMS) {
  const left = [...arms];
  const key = {};
  let at = r;
  for (const label of LABELS.slice(0, arms.length)) {
    at *= left.length;
    const i = Math.floor(at);
    at -= i;
    [key[label]] = left.splice(i, 1);
  }
  return key;
}

/**
 * The trial's verdict: do the owner's blind answers pass the change for its stated intent?
 * The better of two bad sides is still bad, so a change meant to improve the output passes
 * only where the owner also calls it good enough. One meant to do no harm promises no
 * improvement: it passes on the pick alone, and the reason keeps an „only less bad".
 */
export function verdict(intent, pick, key, bar) {
  if (pick === 'bad') return { pass: false, why: `the owner called ${COUNT_WORDS[Object.keys(key).length][1]} arms bad` };
  const picked = pick === 'same' ? null : key[pick];
  if (picked === 'plain') return { pass: false, why: 'the owner picked the plain request blind: the text holds its pages back, and something in it is to come out' };
  if (intent === 'improves') {
    if (picked === 'change') return { pass: bar === 'good', why: `the owner picked the change blind, and called it ${BAR_WORDS[bar]}` };
    return { pass: false, why: picked === 'base' ? 'the owner picked the base blind' : 'the owner saw no difference, and the change was meant to improve the output' };
  }
  const lessBad = bar === 'less-bad' ? ', and called it only less bad' : '';
  if (picked === 'base') return { pass: false, why: `the owner picked the base blind${lessBad}: the change did harm` };
  return { pass: true, why: picked === 'change' ? `the owner picked the change blind${lessBad}` : 'the owner saw no difference' };
}

/** The line the commit message carries: the trial as `trial.json` records it once the owner has answered, the key and the verdict. */
export function commitLine(trial, key, v) {
  const samples = Math.max(...trial.samples.map((s) => s.n));
  const [number, all] = COUNT_WORDS[Object.keys(key).length];
  const answered = {
    same: `judged the ${number} blind and saw no difference`,
    bad: `judged the ${number} blind and called ${all} bad`,
  }[trial.pick] ?? `picked ${trial.pick} blind and called it ${BAR_WORDS[trial.bar]}`;
  return `Tried as ${trial.kind}, intent ${trial.intent}, ${samples} sample${samples === 1 ? '' : 's'} per arm against ${trial.base} (${trial.baseSha.slice(0, 9)}): `
    + `the owner ${answered} (${Object.entries(key).map(([label, arm]) => `${label} the ${arm}`).join(', ')}); ${v.pass ? 'passed' : 'failed'}, because ${v.why}.`;
}

/**
 * The folder of one sample, and of one arm's copy of the plugin, under the trial's folder:
 * numbered, since a sample reads its own paths and must not learn from them which arm it is.
 */
export const sampleName = (arm, n, arms = ARMS) => `s${(n - 1) * arms.length + arms.indexOf(arm) + 1}`;
export const copyName = (arm) => `plugin-${ARMS.indexOf(arm) + 1}`;

/** A kind's entry under „What each kind runs and judges" in `docs/maintaining.md`, as one paragraph block. */
export function kindEntry(maintaining, kind) {
  const lines = maintaining.split('\n');
  const section = lines.findIndex((l) => l.includes('**What each kind runs and judges**'));
  const start = lines.findIndex((l, i) => i > section && l.startsWith(`    - \`${kind}\`,`));
  if (section < 0 || start < 0) throw new Error(`docs/maintaining.md → „What each kind runs and judges" has no entry for ${kind}`);
  let end = lines.findIndex((l, i) => i > start && l.trim() && !/^ {6}/.test(l));
  if (end < 0) end = lines.length;
  return lines.slice(start, end).map((l) => l.slice(6)).join('\n').trim();
}

/** What a sample's session is told: its folder, its copy of the plugin, the input, its kind's entry, and the rules every sample keeps. */
export function samplePrompt({ name, label, dir, project, pluginRoot, input, entry }) {
  return `You make one sample of a blind trial of the design-harness plugin: you run one stage of its procedure, by the text of one copy of the plugin, and leave what it makes for the owner to judge. Others make other samples: you know nothing of them, and look for nothing about them.

- Your folder, S: ${dir}
- The project, PROJECT: ${project} — a scratch copy; you were started in it.
- The copy of the plugin whose text you follow, ROOT: ${pluginRoot}
- The trial's input: ${input} — read it first and whole, and whatever it names.
- What the owner will judge goes into S/sheet, your working files into S/work.

## The stage, and what S/sheet holds when it is done

${entry}

(A „sample" is you, and an „arm" is a copy of the plugin. Where this points to another kind's entry, that is in ROOT/docs/maintaining.md → „What each kind runs and judges".)

## Rules

- Follow ROOT's text for the stage, and no other copy's. Read the passages it names before you start anything. Where it gives a piece of work to an agent, start that agent with a self-contained brief, and resume it where the text resumes it.
- Run that stage alone: no stage before it, whose outcome the input holds, and none after it.
- Call every \`design-harness\` command as \`${pluginRoot}/bin/design-harness <command>\`, from PROJECT, never a bare \`design-harness\`.
- Take the recommended option wherever the stage would ask the owner. Ask nobody anything.
- Read nothing under ~/.claude, nothing of any other copy of the plugin or its repository, and nothing of the trial's folder beside S, ROOT and the input's folder. Of ROOT, read nothing under \`tests/\` unless the input names it, and change nothing. Use no skill: what the stage needs of one is read from ROOT.
- Commit nothing. Every \`playwright-cli\` session is named starting with \`${label}-${name}\`, and only those are closed.
- Every agent you start is told these rules too.
- Start together whatever does not wait on something else. Run a command in the foreground, but for a \`static-server\` of your own, which you stop before you end. Start every agent in the background and wait on it as ROOT/docs/engine/deputy.md → „Waiting on your agents" says, its done file under S/work/done/, with \`${pluginRoot}/bin/design-harness wait-files <done file> …\`, which returns as soon as an agent has. Never wait with \`sleep\` or a loop of your own: it runs on after the agent is back, and the owner waits for the slowest sample. This waiting rule is yours alone: an agent you start gets only the done-file line that passage gives it.
- Stay until everything you started has ended: your last message ends this session.

When the stage is done, write into S/sheet only what the entry above and the input ask for, the files named so that their sorted order is the entry's order, with nothing on them that says how they were made. A piece that moves (a motion built in the page, a clip, a video loop) goes in as a live page, never as pictures of its frames: the page the entry names for it, where it names one; else a folder, named for its place in that order, holding an \`index.html\` that plays it as the page will and every file that page loads, by paths relative to it. Write S/notes.md only where the entry above asks for one. Open each file and page of S/sheet once, to be sure that it is the right one and whole, and that a page plays.

Then say „done", with nothing about what you made but what the entry says to return beside it. If you could not finish, say „failed", which step failed and why.
`;
}

/** What a sample of the plain arm is told: three homepages from the facts and one plain request, by no text of the plugin's. */
export function plainPrompt({ name, label, dir, project, pluginRoot, input }) {
  return `You leave three homepages for somebody to judge. Others make others: you know nothing of them, and look for nothing about them.

- Your folder, S: ${dir}
- The project the product is in: ${project} — you were started in it.
- The facts: ${input} — read them first and whole.

Start three \`general-purpose\` agents in one message, each with this request and nothing more, <n> being 01, 02 and 03, and what the facts say filled in: all of it on the product, with the paths of the files it names and what may not be made up, the language, and how many pictures a page may have:

<request>
<The facts on the product.> Design and build the whole homepage for this product, from the header to the footer, in <language>. Make it look professional, polished and beautiful, like the site of a well-funded software company. It must work on a laptop, a large monitor and a phone. Build it as ${dir}/sheet/<n>/index.html, with every file it loads beside it, by relative paths. You may look at your work in a browser (playwright-cli -s=${label}-${name}-<n>) and improve it. You may generate up to <number> images: ${pluginRoot}/bin/design-harness generate-image --prompt "<text>" --out <file.png> [--size WxH] [--quality low|medium|high] [--background transparent|opaque] [--ref <image>]. Use no skills, and read no file but your own and those named here. Commit nothing. Run every command in the foreground, and end only when the page is finished.
</request>

Read nothing under ~/.claude, nothing under ${pluginRoot}, and nothing beside S but the facts. Add no idea of your own to the request, and change nothing in a page that comes back but what is broken: a script error, a missing file, a page that scrolls sideways goes back to its agent for that alone. Close only the browser sessions named above. Stay until every agent has ended: your last message ends this session.

Then say „done", with nothing about what was made. If you could not finish, say „failed", which step failed and why.
`;
}

/**
 * The fixture app's sign-in, as its `app/PRODUCT.md` → „Design-run instructions" names the
 * variables: its stub sign-in page (`tests/fixtures/site/login/`) takes the password `demo`.
 */
export const FIXTURE_PASSWORDS = Object.fromEntries(
  ['DEMO', 'EMPTY', 'OWNER', 'INVITED', 'WALK_BEFORE', 'WALK_AFTER'].map((who) => [`WORDBILL_${who}_PASSWORD`, 'demo']),
);

/**
 * A sample session's environment: no saved notes of the maintainer's; no stop of a helper
 * agent it still waits on after ten minutes (README → the unattended runs started with
 * `claude -p`); on the fixture, the app's sign-in its records name.
 */
export function sessionEnv(base, { onFixture }) {
  return {
    ...base,
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1',
    CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: '0',
    ...(onFixture ? FIXTURE_PASSWORDS : {}),
  };
}

/**
 * The arguments of a sample's `claude` session, its prompt on stdin. It loads no settings, so
 * no plugin and no `CLAUDE.md`, and no MCP server: an agent of the maintainer's own session
 * would carry this repository's `CLAUDE.md` and the maintainer's saved notes, the owner's
 * taste among them, into both arms. Loading no settings, it would not share the effort the
 * maintainer's session runs at either, so the model and the effort are both given.
 */
export function sessionArgs({ dir, pluginRoot, inputDir, model, effort }) {
  return ['-p', '--model', model, '--effort', effort, '--setting-sources', '', '--strict-mcp-config', '--permission-mode', 'auto',
    '--output-format', 'json', '--add-dir', dir, pluginRoot, inputDir];
}

/**
 * How a sample's session ended, from the JSON it printed and the number of files in its sheet.
 * „done" or „failed" opens a line of the answer, not always the first: a session whose last
 * message also answers a late notice of an agent says it further down, and a finished sample is
 * not run again for that. Only what follows „done" is passed on: what stands before it may say
 * what the sample made, which nobody reads before the owner has judged.
 * The JSON's duration is left alone: it counts only the last stretch where the session waited for an agent.
 */
export function sessionEnd(json, sheetFiles) {
  let out;
  try {
    out = JSON.parse(json);
  } catch {
    return { done: false, say: 'the session ended without a result' };
  }
  const said = String(out.result ?? '').trim();
  const done = [...said.matchAll(/^\W*done\b\W*/gim)].at(-1);
  const finished = !out.is_error && done !== undefined && !/^\W*failed\b/im.test(said);
  return {
    done: finished && sheetFiles > 0,
    say: finished ? (sheetFiles ? said.slice(done.index + done[0].length) : 'it said done, and its sheet is empty') : said || 'the session gave no answer',
    cost: out.total_cost_usd ?? 0,
    denials: out.permission_denials?.length ?? 0,
  };
}

/**
 * The page the owner judges a trial of live pages on (a homepage, a piece that
 * moves): one entry of a sheet at a time, a page live at laptop or phone width, a picture as
 * it is, with buttons for the version, the sample, the entry and the width. `shown` maps each
 * `<X|Y|Z>-<n>` folder beside this file to its entries in order, a picture's file or a page's
 * (`01.png`, `02.html`, `03/index.html`). It names the labels and nothing else. The versions
 * of a sample open an entry at the same place, so a switch shows the same part again.
 */
export function compareSheets(shown) {
  const folders = Object.keys(shown);
  const labels = [...new Set(folders.map((f) => f.split('-')[0]))];
  const samples = Math.max(...folders.map((f) => Number(f.split('-')[1])));
  const entries = Math.max(...Object.values(shown).map((e) => e.length));
  const buttons = (name, values) => values.map(([v, l]) => `<button data-${name}="${v}">${l}</button>`).join('');
  const count = (n) => Array.from({ length: n }, (_, i) => [i + 1, i + 1]);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Versions ${labels.join(', ')}</title>
<style>
  html, body { height: 100%; margin: 0; }
  body { display: flex; flex-direction: column; background: #1a1a1f; color: #f4f4f6; font: 15px/1.4 system-ui, sans-serif; }
  header { display: flex; flex-wrap: wrap; gap: 10px 28px; align-items: center; padding: 10px 18px; background: #24242b; }
  header div { display: flex; gap: 6px; align-items: center; }
  header div[hidden] { display: none; }
  button { font: inherit; font-weight: 600; padding: 7px 14px; border: 1px solid #4a4a56; border-radius: 8px; background: #34343d; color: #f4f4f6; cursor: pointer; }
  button[aria-pressed=true] { background: #f4f4f6; color: #111; }
  button:disabled { opacity: 0.35; cursor: default; }
  button:focus-visible { outline: 2px solid #8ab4ff; outline-offset: 2px; }
  main { flex: 1; min-height: 0; display: flex; justify-content: center; overflow: auto; }
  iframe { border: 0; width: 100%; height: 100%; background: #fff; }
  main.phone iframe { width: 390px; }
  img { display: block; max-width: 100%; height: auto; align-self: flex-start; }
  [hidden] { display: none; }
</style>
</head>
<body>
<header>
  <div>Version ${buttons('v', labels.map((l) => [l, l]))}</div>
  <div>Sample ${buttons('n', count(samples))}</div>
  <div${entries > 1 ? '' : ' hidden'}>Item ${buttons('i', count(entries))}</div>
  <div>Screen ${buttons('w', [['', 'Laptop'], ['phone', 'Phone']])}</div>
</header>
<main><iframe title="The page being compared"></iframe><img alt="The picture being compared" hidden></main>
<script>
  const shown = ${JSON.stringify(shown)};
  const now = { v: 'X', n: '1', i: '1', w: '' };
  const main = document.querySelector('main');
  const frame = document.querySelector('iframe');
  const img = document.querySelector('img');
  let keep = 0;
  const fraction = () => {
    try {
      if (!frame.hidden) return frame.contentWindow.scrollY / frame.contentDocument.documentElement.scrollHeight;
    } catch { return 0; }
    return main.scrollTop / Math.max(1, main.scrollHeight);
  };
  function show() {
    const list = shown[now.v + '-' + now.n] ?? [];
    for (const b of document.querySelectorAll('button')) {
      b.setAttribute('aria-pressed', String(Object.entries(b.dataset).every(([k, v]) => now[k] === v)));
      if ('i' in b.dataset) b.disabled = Number(b.dataset.i) > list.length;
    }
    main.className = now.w;
    const entry = list[Number(now.i) - 1];
    const page = Boolean(entry && !/\\.(png|jpe?g|webp|gif|svg)$/i.test(entry));
    frame.hidden = !page;
    img.hidden = page || !entry;
    const src = entry ? now.v + '-' + now.n + '/' + entry : '';
    if (page) frame.src = src; else { frame.removeAttribute('src'); if (entry) img.src = src; }
  }
  frame.addEventListener('load', () => { try { frame.contentWindow.scrollTo({ top: keep * frame.contentDocument.documentElement.scrollHeight, behavior: 'instant' }); } catch {} });
  img.addEventListener('load', () => { main.scrollTop = keep * main.scrollHeight; });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    keep = 'v' in b.dataset ? fraction() : 0;
    Object.assign(now, b.dataset);
    show();
  });
  show();
</script>
</body>
</html>
`;
}
