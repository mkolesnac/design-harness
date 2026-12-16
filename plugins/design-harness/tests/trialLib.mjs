/**
 * The pure half of `tests/trial.mjs`: the arguments, the scratch project's rewrites, the
 * blind labels, the page two texts are judged on and the verdict. Tested by `tests/trial.test.mjs`.
 */

/** The kinds of change a trial is for (docs/maintaining.md → „A change to what a run draws"). */
export const KINDS = ['look', 'page', 'picture', 'interactive', 'sections', 'arguments', 'ui', 'readme'];
export const INTENTS = ['improves', 'no-harm'];
export const PICKS = ['X', 'Y', 'same', 'bad'];
/** Whether the side the owner picked is good enough to use as it is, or only the less bad of the two. */
export const BARS = ['good', 'less-bad'];
const BAR_WORDS = { good: 'good enough', 'less-bad': 'only less bad' };
export const ARMS = ['base', 'change'];
export const SAMPLES = 2;

export class UsageError extends Error {}

/** `prepare --kind K --base REF --intent I --out DIR [--project PATH] [--samples N]`, `blind DIR`, `reveal DIR --pick P [--bar B]`, `clean DIR`. */
export function parseArgs(argv) {
  const [command, ...rest] = argv;
  const opts = { command, samples: SAMPLES };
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
    else if (a === '--pick') opts.pick = value();
    else if (a === '--bar') opts.bar = value();
    else if (a.startsWith('--')) throw new UsageError(`unknown argument ${a}`);
    else positional.push(a);
  }
  if (command === 'prepare') {
    if (!KINDS.includes(opts.kind)) throw new UsageError(`--kind is one of ${KINDS.join(', ')}`);
    if (!opts.base) throw new UsageError('--base names the commit the change is tried against (main, HEAD)');
    if (!INTENTS.includes(opts.intent)) throw new UsageError(`--intent is one of ${INTENTS.join(', ')}`);
    if (!opts.out) throw new UsageError('--out names a new folder for the trial');
    if (!Number.isInteger(opts.samples) || opts.samples < 1) throw new UsageError('--samples is a whole number from 1');
    if (positional.length) throw new UsageError(`prepare takes no ${positional[0]}`);
  } else if (['blind', 'reveal', 'clean'].includes(command)) {
    if (positional.length !== 1) throw new UsageError(`${command} takes the trial's folder`);
    opts.out = positional[0];
    if (command === 'reveal') {
      if (!PICKS.includes(opts.pick)) throw new UsageError(`reveal takes --pick ${PICKS.join('|')}`);
      const sidePicked = opts.pick === 'X' || opts.pick === 'Y';
      if (!sidePicked && opts.bar !== undefined) throw new UsageError(`--pick ${opts.pick} takes no --bar: the owner picked no side for it to be about`);
      if (sidePicked && !BARS.includes(opts.bar)) {
        throw new UsageError(`--pick ${opts.pick} takes --bar ${BARS.join('|')}: whether the owner called that side good enough, or only less bad`);
      }
    }
  } else {
    throw new UsageError('the command is prepare, blind, reveal or clean');
  }
  if (command !== 'reveal' && opts.bar !== undefined) throw new UsageError(`${command} takes no --bar: it goes with reveal`);
  return opts;
}

/** The product facts with their stamp moved to `date` and `sha` (the stamp line of `defaults.facts.stampPattern`). */
export function restamp(text, date, sha) {
  const re = /Verified (against the code|by the owner): \d{4}-\d{2}-\d{2}(, at commit [0-9a-f]+)?/;
  if (!re.test(text)) throw new Error('the product facts hold no „Verified …" stamp');
  return text.replace(re, (_, by) => `Verified ${by}: ${date}, at commit ${sha}`);
}

/** `IDENTITY.md` in the mode the kind's stage needs: settled for a page rework, exploring otherwise. */
export function identityFor(kind, text, date) {
  const look = kind === 'page' ? `look: settled ${date}` : 'look: exploring';
  if (!/^look: .*$/m.test(text)) throw new Error('IDENTITY.md holds no „look:" line');
  let out = text.replace(/^look: .*$/m, look);
  if (kind === 'page') out = out.replace(/^(\| Homepage \| `\/` \| )composition: \w+.*\|$/m, '$1composition: exploring |');
  return out;
}

/**
 * The README's `PRODUCT.md` with its „Pictures" naming no top picture, so a rework renders
 * its two directions of the first screen (`docs/readme/core.md` → 3 → „Rework"): every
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

/** The folder of one sample of one arm, under the trial's folder. */
export const sampleDir = (arm, n) => `${arm}-${n}`;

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
 * The page the owner judges a trial of live pages on (`interactive`): one page at a time,
 * whole, at laptop or phone width, with buttons for the sample, the version and the width.
 * `samples` is the number of samples a version has; each one's page is `<X|Y>-<n>/01.html`
 * beside this file. It names the labels and nothing else. Both versions of a sample open at
 * the same place on the page, so a switch shows the same section twice.
 */
export function comparePages(samples) {
  const buttons = (name, values) => values.map(([v, l]) => `<button data-${name}="${v}">${l}</button>`).join('');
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
  button { font: inherit; font-weight: 600; padding: 7px 14px; border: 1px solid #4a4a56; border-radius: 8px; background: #34343d; color: #f4f4f6; cursor: pointer; }
  button[aria-pressed=true] { background: #f4f4f6; color: #111; }
  button:focus-visible { outline: 2px solid #8ab4ff; outline-offset: 2px; }
  main { flex: 1; min-height: 0; display: flex; justify-content: center; }
  iframe { border: 0; width: 100%; height: 100%; background: #fff; }
  main.phone iframe { width: 390px; }
</style>
</head>
<body>
<header>
  <div>Version ${buttons('v', [['X', 'X'], ['Y', 'Y']])}</div>
  <div>Sample ${buttons('n', Array.from({ length: samples }, (_, i) => [i + 1, i + 1]))}</div>
  <div>Screen ${buttons('w', [['', 'Laptop'], ['phone', 'Phone']])}</div>
</header>
<main><iframe title="The page being compared"></iframe></main>
<script>
  const now = { v: 'X', n: '1', w: '' };
  const frame = document.querySelector('iframe');
  let keep = 0;
  function show() {
    for (const b of document.querySelectorAll('button')) b.setAttribute('aria-pressed', String(Object.entries(b.dataset).every(([k, v]) => now[k] === v)));
    document.querySelector('main').className = now.w;
    frame.src = now.v + '-' + now.n + '/01.html';
  }
  frame.addEventListener('load', () => { try { frame.contentWindow.scrollTo({ top: keep * frame.contentDocument.documentElement.scrollHeight, behavior: 'instant' }); } catch {} });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    try { keep = 'v' in b.dataset ? frame.contentWindow.scrollY / frame.contentDocument.documentElement.scrollHeight : 0; } catch { keep = 0; }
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
 * The page the owner judges a trial of texts on: version X in the left column, Y in the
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
