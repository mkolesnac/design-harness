/**
 * The pure half of `tests/trial.mjs`: the arguments, the scratch project's rewrites, the
 * blind labels and the verdict. Tested by `tests/trial.test.mjs`.
 */

/** The kinds of change a trial is for (docs/maintaining.md → „A change to what a run draws"). */
export const KINDS = ['look', 'page', 'picture', 'sections', 'arguments', 'ui', 'readme'];
export const INTENTS = ['improves', 'no-harm'];
export const PICKS = ['X', 'Y', 'same', 'swung'];
export const ARMS = ['base', 'change'];
export const SAMPLES = 2;

export class UsageError extends Error {}

/** `prepare --kind K --base REF --intent I --out DIR [--project PATH] [--samples N]`, `blind DIR`, `reveal DIR --pick P`, `clean DIR`. */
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
    if (command === 'reveal' && !PICKS.includes(opts.pick)) throw new UsageError(`reveal takes --pick ${PICKS.join('|')}`);
  } else {
    throw new UsageError('the command is prepare, blind, reveal or clean');
  }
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

/** The trial's verdict: does the owner's blind pick pass the change for its stated intent? */
export function verdict(intent, pick, key) {
  if (pick === 'swung') return { pass: false, why: 'the owner saw both arms swing' };
  const picked = pick === 'same' ? null : key[pick];
  if (intent === 'improves') {
    return picked === 'change'
      ? { pass: true, why: 'the owner picked the change blind' }
      : { pass: false, why: picked === 'base' ? 'the owner picked the base blind' : 'the owner saw no difference, and the change was meant to improve the output' };
  }
  return picked === 'base'
    ? { pass: false, why: 'the owner picked the base blind: the change did harm' }
    : { pass: true, why: picked === 'change' ? 'the owner picked the change blind' : 'the owner saw no difference' };
}

/** The folder of one sample of one arm, under the trial's folder. */
export const sampleDir = (arm, n) => `${arm}-${n}`;
