/**
 * The pure half of `tests/trial.mjs`: the arguments, the scratch project's rewrites, what
 * a sample's session is told and how it ended, the blind labels, the page two texts are judged on and the verdict. Tested by `tests/trial.test.mjs`.
 */

/** The kinds of change a trial is for (docs/maintaining.md → „A change to what a run draws"). */
export const KINDS = ['look', 'page', 'picture', 'interactive', 'sections', 'arguments', 'readme'];
/** The kinds whose stage is a creation's before its site has a look: the scratch project then holds none. */
export const NEW_SITE_KINDS = ['look', 'arguments'];
export const INTENTS = ['improves', 'no-harm'];
export const PICKS = ['X', 'Y', 'same', 'bad'];
/** Whether the side the owner picked is good enough to use as it is, or only the less bad of the two. */
export const BARS = ['good', 'less-bad'];
const BAR_WORDS = { good: 'good enough', 'less-bad': 'only less bad' };
export const ARMS = ['base', 'change'];
/**
 * Samples per arm, unless `--samples` says otherwise: two, since two draws of the image model
 * differ more than most changes do; one for `look`, whose sample already draws three directions.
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
      const sidePicked = opts.pick === 'X' || opts.pick === 'Y';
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

/** The product facts with their stamp moved to `date` and `sha` (the stamp line of `defaults.facts.stampPattern`). */
export function restamp(text, date, sha) {
  const re = /Verified (against the code|by the owner): \d{4}-\d{2}-\d{2}(, at commit [0-9a-f]+)?/;
  if (!re.test(text)) throw new Error('the product facts hold no „Verified …" stamp');
  return text.replace(re, (_, by) => `Verified ${by}: ${date}, at commit ${sha}`);
}

/**
 * `IDENTITY.md` as the kind's stage finds it: with no page and no look built for a stage that
 * comes before the look (`NEW_SITE_KINDS`), and as the fixture holds it otherwise.
 */
export function identityFor(kind, text) {
  if (!NEW_SITE_KINDS.includes(kind)) return text;
  const body = {
    Pages: '| Page | Path | What it argues |\n|---|---|---|',
    'Fixed and open': '- **Fixed** — nothing yet.\n- **Open** — everything.',
    'Built so far': 'Nothing built in a look yet.',
  };
  return Object.entries(body).reduce((out, [heading, now]) => {
    const section = new RegExp(`(^## ${heading}\\n)[\\s\\S]*?(?=^## |(?![\\s\\S]))`, 'm');
    if (!section.test(out)) throw new Error(`IDENTITY.md holds no „${heading}" section`);
    return out.replace(section, (_, head) => `${head}\n${now}\n\n`);
  }, text).trimEnd() + '\n';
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

/** The `setup --set` arguments that serve the fixture site from `pluginRoot` for the `web` and the `app` surface. */
export function fixtureSets(pluginRoot) {
  const serve = `${pluginRoot}/bin/design-harness static-server ${pluginRoot}/tests/fixtures/site --port {port}`;
  return ['--set', `web.start=${serve}`, '--set', `app.start=${serve}`, '--set', 'app.urlCommand=null'];
}

/** Which arm each blind label shows, from one random number in [0, 1). */
export function assignLabels(r) {
  return r < 0.5 ? { X: 'base', Y: 'change' } : { X: 'change', Y: 'base' };
}

/**
 * The trial's verdict: do the owner's blind answers pass the change for its stated intent?
 * The better of two bad sides is still bad, so a change meant to improve the output passes
 * only where the owner also calls it good enough. One meant to do no harm promises no
 * improvement: it passes on the pick alone, and the reason keeps an „only less bad".
 */
export function verdict(intent, pick, key, bar) {
  if (pick === 'bad') return { pass: false, why: 'the owner called both arms bad' };
  const picked = pick === 'same' ? null : key[pick];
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
  const answered = {
    same: 'judged the two blind and saw no difference',
    bad: 'judged the two blind and called both bad',
  }[trial.pick] ?? `picked ${trial.pick} blind and called it ${BAR_WORDS[trial.bar]}`;
  return `Tried as ${trial.kind}, intent ${trial.intent}, ${samples} sample${samples === 1 ? '' : 's'} per arm against ${trial.base} (${trial.baseSha.slice(0, 9)}): `
    + `the owner ${answered} (X the ${key.X}, Y the ${key.Y}); ${v.pass ? 'passed' : 'failed'}, because ${v.why}.`;
}

/**
 * The folder of one sample, and of one arm's copy of the plugin, under the trial's folder:
 * numbered, since a sample reads its own paths and must not learn from them which arm it is.
 */
export const sampleName = (arm, n) => `s${(n - 1) * ARMS.length + ARMS.indexOf(arm) + 1}`;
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

When the stage is done, write into S/sheet only what the entry above and the input ask for, the files named so that their sorted order is the entry's order, with nothing on them that says how they were made. A piece that moves (a motion built in the page, a clip, a video loop) goes in as a live page, never as pictures of its frames: the page the entry names for it, where it names one; else a folder, named for its place in that order, holding an \`index.html\` that plays it as the page will and every file that page loads, by paths relative to it. Write S/places.md: the craft-bar places the stage's readings gave, or that they gave none. Open each file and page of S/sheet once, to be sure that it is the right one and whole, and that a page plays.

Then say „done", with nothing about what you made but what the entry says to return beside it. If you could not finish, say „failed", which step failed and why.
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

const escapeHtml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (t) =>
  escapeHtml(t)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, '$1<em>$2</em>');

/**
 * The Markdown a sample's text file holds, as HTML: headings, lists, rules, tables (as
 * written, in a fixed-width face) and paragraphs, with bold, italic and code. All else,
 * HTML included, is shown as text.
 */
export function textToHtml(text) {
  const out = [];
  let open = null;
  let held = [];
  const flush = () => {
    if (!held.length) return;
    if (open === 'p') out.push(`<p>${held.map(inline).join('<br>')}</p>`);
    else if (open === 'pre') out.push(`<pre>${held.map(escapeHtml).join('\n')}</pre>`);
    else out.push(`<${open}>${held.map((i) => `<li>${inline(i)}</li>`).join('')}</${open}>`);
    held = [];
  };
  const hold = (kind, line) => {
    if (open !== kind) flush();
    open = kind;
    held.push(line);
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    const item = /^(?:([-*+])|\d+[.)])\s+(.*)$/.exec(line);
    if (!line) flush();
    else if (heading) {
      flush();
      const level = Math.min(heading[1].length + 1, 6);
      out.push(`<h${level}>${inline(heading[2])}</h${level}>`);
    } else if (/^([-*_])(\s*\1){2,}$/.test(line)) {
      flush();
      out.push('<hr>');
    } else if (line.startsWith('|')) hold('pre', line);
    else if (item) hold(item[1] ? 'ul' : 'ol', item[2]);
    else if (/^\s{2,}/.test(raw) && held.length && (open === 'ul' || open === 'ol')) held[held.length - 1] += ` ${line}`;
    else hold('p', line);
  }
  flush();
  return out.join('\n');
}

/**
 * The page the owner judges a trial of live pages on (an `interactive` page, a piece that
 * moves): one entry of a sheet at a time, a page live at laptop or phone width, a picture as
 * it is, with buttons for the version, the sample, the entry and the width. `shown` maps each
 * `<X|Y>-<n>` folder beside this file to its entries in order, a picture's file or a page's
 * (`01.png`, `02.html`, `03/index.html`). It names the labels and nothing else. Both versions
 * of a sample open an entry at the same place, so a switch shows the same part twice.
 */
export function compareSheets(shown) {
  const folders = Object.keys(shown);
  const samples = Math.max(...folders.map((f) => Number(f.split('-')[1])));
  const entries = Math.max(...Object.values(shown).map((e) => e.length));
  const buttons = (name, values) => values.map(([v, l]) => `<button data-${name}="${v}">${l}</button>`).join('');
  const count = (n) => Array.from({ length: n }, (_, i) => [i + 1, i + 1]);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Version X and version Y</title>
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
  <div>Version ${buttons('v', [['X', 'X'], ['Y', 'Y']])}</div>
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

/**
 * The versions a sample's `arguments.md` holds, each as the page a visitor would read:
 * `{ title, other, keep, sections: [{ heading, parts: [{ kind, text }] }] }`, the parts being
 * text, a button, a note under a button, or lines of code, and `keep` the one line of a version
 * that has no page, „Keep today's argument". Null where the text is not in the form
 * docs/maintaining.md → `arguments` gives, so no line a visitor reads goes missing
 * from a wireframe unseen; a `# ` title, a rule and an argument's name are left off.
 */
export function argumentPages(text) {
  const pages = [];
  let code = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim().replace(/^\*\*(button|other headlines):\*\*/i, '$1:');
    const page = pages.at(-1);
    const section = page?.sections.at(-1);
    const add = (kind, t) => {
      const last = section?.parts.at(-1);
      if (kind === 'code' && last?.kind === 'code') last.text += `\n${t}`;
      else if (section) section.parts.push({ kind, text: t });
      else page.keep.push(t);
    };
    if (/^```/.test(line)) code = !code;
    else if (!line || (!code && (/^#\s/.test(line) || /^([-*_])(\s*\1){2,}$/.test(line)))) continue;
    else if (code) page && add('code', line);
    else if (/^##\s/.test(line)) pages.push({ title: line.slice(2).trim(), other: '', keep: [], sections: [] });
    else if (!page) return null;
    else if (/^#{3,}\s/.test(line) || /^\*\*[^*]+\*\*$/.test(line)) page.sections.push({ heading: line.replace(/^#+\s+|^\*\*|\*\*$/g, ''), parts: [] });
    else if (/^other headlines:/i.test(line)) page.other = [page.other, line.replace(/^[^:]*:\s*/, '')].filter(Boolean).join(' / ');
    else if (/^button:/i.test(line)) add('button', line.replace(/^[^:]*:\s*/, ''));
    else if (/^`[^`]+`$/.test(line)) add('code', line.slice(1, -1));
    else add(section?.parts.some((p) => p.kind === 'button' || p.kind === 'code') && !/[.:!?]$/.test(line) ? 'note' : 'text', line);
  }
  const whole = (p) => /^version\b/i.test(p.title) && (p.keep.length === 0 || (p.sections.length === 0 && p.keep.length === 1));
  return pages.length && pages.every(whole) ? pages : null;
}

const partHtml = ({ kind, text }) => ({
  text: `<p>${inline(text)}</p>`,
  note: `<p class="note">${inline(text)}</p>`,
  button: `<p><span class="button">${inline(text)}</span></p>`,
  code: `<pre>${escapeHtml(text)}</pre>`,
})[kind];

const NAV = '<div class="nav"><i></i><i></i><i></i><i></i><b></b></div>';
const PICTURE = '<div class="picture"></div>';

/**
 * The page the owner judges a trial of arguments on: every version a sample wrote drawn as a
 * plain wireframe of the page it would be, X's in the left column and Y's in the right. Both
 * are drawn by the same rules, from a section's place alone, so only the words differ, and
 * the sections of one place share a row, so they stand level. `texts` is as `comparePage`
 * takes it; null where any of them is not in the form `argumentPages` reads. It names the
 * labels and nothing else.
 */
export function wireframePage(texts) {
  const labels = ['X', 'Y'];
  const pages = Object.fromEntries(labels.map((l) => [l, texts[l].map(argumentPages)]));
  if (labels.some((l) => pages[l].includes(null))) return null;
  const samples = Math.max(...labels.map((l) => texts[l].length));
  const jumps = [];
  const pairs = [];
  for (let s = 0; s < samples; s++) {
    const versions = Math.max(...labels.map((l) => pages[l][s]?.length ?? 0));
    const links = [];
    for (let v = 0; v < versions; v++) {
      const id = `s${s + 1}v${v + 1}`;
      links.push(`<a href="#${id}">${v + 1}</a>`);
      const pair = labels.map((l) => pages[l][s]?.[v]);
      // The first section is the top of the page and the last its closing one, whatever lies between; a page with fewer sections is blank before its closing one.
      const rows = Math.max(...pair.map((p) => p?.sections.length ?? 0));
      const at = (p, r) => {
        const n = p.sections.length;
        if (r === rows - 1 && n > 1) return p.sections[n - 1];
        return r < Math.max(n - 1, 1) ? p.sections[r] : undefined;
      };
      const kind = (r) => (r === 0 ? 'top' : r === rows - 1 ? 'closing' : r === 1 ? 'plain' : r % 2 ? 'left' : 'right');
      const cell = (l, cls, html) => `<div class="cell ${cls}" data-l="${l}"><div class="in">${html}</div></div>`;
      const out = pair.map((p, i) => {
        const mark = p && /recommended/i.test(p.title) ? '<strong>Recommended.</strong> ' : '';
        return cell(labels[i], 'about', p ? `<p>${mark}${p.other ? `Other headlines: ${inline(p.other)}` : ''}</p>` : '');
      });
      for (let r = 0; r < Math.max(rows, 1); r++) {
        pair.forEach((p, i) => {
          const section = p && at(p, r);
          if (p && !p.sections.length && r === 0) out.push(cell(labels[i], 'plain', `<div class="row"><div class="words"><h3>${inline(p.keep[0] ?? p.title)}</h3></div></div>`));
          else if (!section) out.push(cell(labels[i], 'none', `<p>${p ? 'No section here' : 'No such version'}</p>`));
          else {
            const k = kind(r);
            const words = `<div class="words"><h3>${inline(section.heading)}</h3>${section.parts.map(partHtml).join('')}</div>`;
            const picture = k === 'plain' || k === 'closing' ? '' : PICTURE;
            out.push(cell(labels[i], k, `${k === 'top' ? NAV : ''}<div class="row">${words}${picture}</div>`));
          }
        });
      }
      pairs.push(`<section id="${id}"><h2>Version ${v + 1}${samples > 1 ? `, sample ${s + 1} of ${samples}` : ''}</h2>\n<div class="pair">${out.join('\n')}</div></section>`);
    }
    jumps.push(`<span>${samples > 1 ? `Sample ${s + 1}, version` : 'Version'} ${links.join('')}</span>`);
  }
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>X and Y as wireframes</title>
<style>
  :root { color-scheme: light dark; --ground: light-dark(#dededb, #0f0f0f); --page: light-dark(#fff, #232323); --band: light-dark(#f2f2f0, #2b2b2b); --ink: light-dark(#161616, #f0f0f0); --quiet: light-dark(#585858, #b4b4b4); --line: light-dark(#c4c4c0, #484848); --box: light-dark(#e4e4e1, #363636); }
  :root[data-theme=light] { color-scheme: light; }
  :root[data-theme=dark] { color-scheme: dark; }
  * { box-sizing: border-box; min-width: 0; }
  html { scroll-padding-top: 104px; }
  body { margin: 0; background: var(--ground); color: var(--ink); font: 16px/1.5 system-ui, sans-serif; }
  header { position: sticky; top: 0; z-index: 1; background: var(--ground); border-bottom: 1px solid var(--line); }
  nav { display: flex; flex-wrap: wrap; gap: 0 28px; padding-top: 6px; font-size: 14px; }
  nav a { display: inline-block; padding: 6px 11px; color: inherit; font-weight: 600; text-underline-offset: 3px; }
  header, main { padding-inline: max(20px, (100vw - 1760px) / 2); }
  .labels, .pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 28px; }
  .labels b { font-size: 24px; line-height: 1.6; }
  h2 { margin: 40px 0 4px; font-size: 20px; line-height: 1.3; }
  .cell { container-type: inline-size; background: var(--page); border-inline: 1px solid var(--line); overflow-wrap: anywhere; }
  .cell.about { background: none; border: 0; border-bottom: 1px solid var(--line); color: var(--quiet); font-size: 14px; }
  .about p { margin: 0 0 12px; }
  .cell:nth-last-child(-n + 2) { border-bottom: 1px solid var(--line); }
  .in { height: 100%; display: flex; flex-direction: column; }
  .row { flex: 1; display: grid; align-items: start; gap: 6cqi; padding: 5cqi 7cqi; }
  .top .row, .right .row { grid-template-columns: 1.15fr 1fr; }
  .left .row { grid-template-columns: 1fr 1.15fr; }
  .left .words { order: 1; }
  .plain, .closing { background: var(--band); text-align: center; }
  .plain .words, .closing .words { max-width: 76cqi; margin-inline: auto; }
  h3 { margin: 0; font-size: clamp(18px, 3.7cqi, 30px); line-height: 1.2; text-wrap: balance; }
  .top h3 { font-size: clamp(25px, 5.6cqi, 46px); line-height: 1.08; letter-spacing: -0.015em; }
  .words p { margin: 12px 0 0; font-size: clamp(14px, 2.2cqi, 18px); }
  .words .note { color: var(--quiet); font-size: 14px; }
  .button { display: inline-block; padding: 9px 20px; border-radius: 6px; background: var(--ink); color: var(--page); font-weight: 600; }
  pre { margin: 14px 0 0; padding: 12px 14px; border: 1px solid var(--line); border-radius: 6px; background: var(--page); text-align: left; font-size: 13px; line-height: 1.6; white-space: pre-wrap; }
  .picture { aspect-ratio: 4 / 3; border: 1px solid var(--line); background: linear-gradient(to top right, transparent calc(50% - 0.6px), var(--line) 50%, transparent calc(50% + 0.6px)), linear-gradient(to bottom right, transparent calc(50% - 0.6px), var(--line) 50%, transparent calc(50% + 0.6px)), var(--box); }
  .left .picture, .right .picture { aspect-ratio: 16 / 10; }
  .nav { display: flex; align-items: center; gap: 3cqi; padding: 2.4cqi 7cqi; border-bottom: 1px solid var(--line); }
  .nav i, .nav b { height: 8px; width: 7cqi; border-radius: 4px; background: var(--box); }
  .nav i:first-child { width: 14cqi; height: 14px; margin-right: auto; background: var(--line); }
  .nav b { width: 11cqi; height: 22px; background: var(--line); }
  .cell.none { background: none; border: 1px dashed var(--line); }
  .none .in { align-items: center; justify-content: center; padding: 24px; color: var(--quiet); font-size: 14px; }
  @media (max-width: 760px) {
    .labels { display: none; }
    nav { padding-bottom: 6px; }
    .pair { grid-template-columns: minmax(0, 1fr); }
    .cell { border: 1px solid var(--line); border-bottom: 0; }
    .cell[data-l=X]:not(.about) { margin-top: 20px; }
    .cell.about { padding-top: 10px; }
    .cell::before { content: attr(data-l); display: block; padding: 8px 7cqi 0; font-size: 14px; font-weight: 700; }
    .cell.about::before { padding: 0; color: var(--ink); }
  }
</style>
</head>
<body>
<header><nav aria-label="Versions">${jumps.join('')}</nav><div class="labels"><b>X</b><b>Y</b></div></header>
<main>
${pairs.join('\n')}
</main>
</body>
</html>
`;
}

/**
 * The page the owner judges a trial of texts on, but for arguments in their form (`wireframePage`): version X in the left column, Y in the
 * right, a row per sample. `texts` is `{ X: [text, …], Y: [text, …] }`, a text per sample.
 * It names the labels and nothing else: no arm, no path, no kind.
 */
export function comparePage(texts) {
  const labels = ['X', 'Y'];
  const rows = Math.max(...labels.map((l) => texts[l].length));
  const cells = [];
  for (let i = 0; i < rows; i++) {
    for (const l of labels) {
      cells.push(`<article><p class="sample">${l}, sample ${i + 1} of ${texts[l].length}</p>\n${textToHtml(texts[l][i] ?? '')}\n</article>`);
    }
  }
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Version X and version Y</title>
<style>
  :root { color-scheme: light dark; --ground: light-dark(#f3f3f1, #161616); --sheet: light-dark(#fff, #212121); --ink: light-dark(#1b1b1b, #ececec); --quiet: light-dark(#666, #a5a5a5); --line: light-dark(#d9d9d6, #3b3b3b); }
  body { margin: 0; background: var(--ground); color: var(--ink); font: 16px/1.5 system-ui, sans-serif; }
  main { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 24px; max-width: 1500px; margin: auto; padding: 0 24px 24px; }
  .label { position: sticky; top: 0; z-index: 1; margin: 0; padding: 14px 0 10px; background: var(--ground); font-size: 24px; line-height: 1.2; }
  article { margin-bottom: 24px; padding: 20px 28px; border: 1px solid var(--line); border-radius: 8px; background: var(--sheet); overflow-wrap: anywhere; }
  .sample { margin: 0; color: var(--quiet); font-size: 14px; }
  h2, h3, h4, h5, h6 { line-height: 1.25; margin: 22px 0 6px; }
  h2 { font-size: 20px; }
  h3 { margin-top: 36px; padding-top: 14px; border-top: 3px solid var(--ink); font-size: 22px; }
  h4, h5, h6 { font-size: 18px; }
  p, ul, ol, pre { margin: 6px 0 10px; }
  ul, ol { padding-left: 22px; }
  pre { overflow-x: auto; font-size: 13px; }
  hr { border: 0; border-top: 1px solid var(--line); }
</style>
</head>
<body>
<main>
${labels.map((l) => `<h1 class="label">Version ${l}</h1>`).join('\n')}
${cells.join('\n')}
</main>
</body>
</html>
`;
}
