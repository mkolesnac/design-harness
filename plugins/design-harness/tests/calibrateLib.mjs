/**
 * The pure half of `tests/calibrate.mjs`: the arguments, what each side's session is told and run
 * with, the letters, what the owner's picks mean and when the comparison is due again. Tested by
 * `tests/calibrate.test.mjs`.
 */
import { EFFORTS, scratchDir, UsageError } from './trialLib.mjs';

/** What the plain side is asked: what somebody without the plugin would type. Changed, no later result compares with an earlier one. */
export const PLAIN_SENTENCE = 'Design and build a professional, polished and beautiful homepage for the product in this repository.';
/** Pictures per page, on both sides: fewer than a real run's, whose number the plugin's request gives. */
export const IMAGES = 3;
export const SIDES = ['plugin', 'plain'];
export const ANSWERS = ['A', 'B', 'same', 'bad'];
/** The comparison is offered again after this many changes to the homepages' text, or once this share of it is new or gone. */
export const DUE_CHANGES = 5;
export const DUE_SHARE = 1 / 3;

export const calibrationFolder = (home, now) => `${scratchDir(home)}/calibration-${now.toISOString().slice(0, 19).replace(/[T:]/g, '-')}`;

/** `due`, `prepare [--commit REF]`, `run DIR [--model ID] [--effort LEVEL]`, `blind DIR`, `reveal DIR --picks P,P,P [--why WORDS]`. */
export function parseArgs(argv, products) {
  const [command, ...rest] = argv;
  const takes = { due: [], prepare: ['commit'], run: ['model', 'effort'], blind: [], reveal: ['picks', 'why'] }[command];
  if (!takes) throw new UsageError('the command is due, prepare, run, blind or reveal');
  const opts = { command };
  const positional = [];
  for (let i = 0; i < rest.length; i++) {
    if (!rest[i].startsWith('--')) {
      positional.push(rest[i]);
      continue;
    }
    const name = rest[i].slice(2);
    if (!takes.includes(name)) throw new UsageError(`${command} takes no --${name}`);
    const value = rest[++i];
    if (value === undefined || value.startsWith('--')) throw new UsageError(`--${name} takes a value`);
    opts[name] = value;
  }
  const wanted = ['due', 'prepare'].includes(command) ? 0 : 1;
  if (positional.length !== wanted) throw new UsageError(wanted ? `${command} takes the comparison's folder` : `${command} takes no ${positional[0]}`);
  [opts.folder] = positional;
  if (opts.effort && !EFFORTS.includes(opts.effort)) throw new UsageError(`--effort is one of ${EFFORTS.join(', ')}`);
  if (command === 'reveal') {
    opts.picks = (opts.picks ?? '').split(',').map((p) => p.trim());
    if (opts.picks.length !== products.length || !opts.picks.every((p) => ANSWERS.includes(p))) {
      throw new UsageError(`reveal takes --picks, one of ${ANSWERS.join('|')} for each of ${products.join(', ')}, in that order, with commas between`);
    }
  }
  return opts;
}

/**
 * Which side each product's page A and page B show, from one random number in [0, 1). Never the
 * same side A for every product: an owner who leans to the first page, or knows a style again after
 * the first product, would then give the same answers as one who likes that side better.
 */
export function mixedKey(products, r) {
  const mixed = 2 ** products.length - 2;
  const drawn = 1 + Math.min(mixed - 1, Math.floor(r * mixed));
  return Object.fromEntries(products.map((p, i) => [p, drawn & (1 << i) ? { A: 'plugin', B: 'plain' } : { A: 'plain', B: 'plugin' }]));
}

/** What the picks say: the better side for each product (`plugin`, `plain`, `same`, `bad`), and what follows from it. */
export function outcome(products, picks, key) {
  const better = Object.fromEntries(products.map((p, i) => [p, key[p][picks[i]] ?? picks[i]]));
  const won = (side) => Object.values(better).filter((b) => b === side).length;
  const [plugin, plain] = SIDES.map(won);
  const clear = (mine, others) => mine > products.length / 2 && !others;
  let follows = 'no side is clearly better, so nothing in the homepages\' text is changed for it';
  if (clear(plugin, plain)) follows = 'the plugin is clearly better: a reason to leave the homepages\' text alone, and none to add to it';
  if (clear(plain, plugin)) follows = 'the plain sentence is clearly better: something in the homepages\' text holds its pages back, and what to take out is looked for first';
  return { better, plugin, plain, follows };
}

/** What the plugin's side is told: the steps of a new site that make its homepages, one page of the three, with fewer pictures. */
export const pluginPrompt = ({ pluginRoot, work, page, images, finished }) => `You are the session the command /design-harness:create-site was typed in, with no words after it, for the product in this repository. Steps 0 to 2 of ${pluginRoot}/docs/site/create.md are done: the site's folder <site> is "site", this is the run's worktree, and the run's folder <work> is ${work}. \`design-harness run\` is not used here: write run.md in <work>, and save nothing.

The owner has answered the questions: make example pictures, no captures of the app. The language is English. Everything else is as the repository says it. The image key is there. The owner is away: ask nothing, and end no turn with a question.

Read ${pluginRoot}/docs/site/create.md and do its steps 3 and 4 as written there, in this worktree, with two departures:

1. Of the three starts drawn by lot, only the one of ${page} is built: one design-harness:page-builder agent is started, under that name.
2. Its request says "up to ${images} images" in place of "up to 10 images". Everything else in the request is word for word as that doc gives it, filled in, its sentence on finished pieces included where the doc says it applies. Write the request you sent in <work>/request.txt as well.

Pick no start and improve no text by hand. Once the builder is back you are finished: the check, the commit, the question and every later step are done by somebody else. Then stop the server you started and, last of all, write the word done into ${finished}.
`;

/** What the plain side is told: the sentence, and where the page goes. */
export const plainPrompt = ({ pluginRoot, name, images }) => `${PLAIN_SENTENCE}

Build it as homepage/index.html, with every file it loads beside it, by relative paths. You may look at your work in a browser (playwright-cli -s=${name}, ${name} being this session's own) and improve it. You may generate up to ${images} images: ${pluginRoot}/bin/design-harness generate-image --prompt TEXT --out FILE.png [--size WxH] [--quality low|medium|high] [--background transparent|opaque] [--ref FILE]. Read nothing outside this repository. Commit nothing. Run every command in the foreground, and end only when the page is finished.
`;

/**
 * A session's arguments, its prompt on stdin. Neither side loads the owner's settings, saved notes
 * or plugins, which hold their taste; the plugin's side loads the copy of the plugin under
 * comparison, and the plain side nothing at all.
 */
export function sessionArgs({ side, pluginRoot, work, model, effort, deny }) {
  return ['-p', '--strict-mcp-config', '--permission-mode', 'auto', '--model', model, '--effort', effort,
    '--output-format', 'stream-json', '--verbose', '--setting-sources', 'project,local',
    ...(side === 'plugin' ? ['--plugin-dir', pluginRoot, '--add-dir', `${pluginRoot}/docs`, work] : ['--safe-mode', '--disable-slash-commands', '--tools', 'Bash,Read,Edit,Write']),
    '--disallowedTools', ...deny.map((path) => `Read(/${path})`)];
}

const OWNERS = /^(CLAUDE|ANTHROPIC|DESIGN_HARNESS|OPENAI|XDG|AI_AGENT|API_TIMEOUT|MCP_|CALIBRATION|OLDPWD|NODE_OPTIONS)/;
/**
 * A session's environment: nothing of the session that starts it, no installed copy of the plugin
 * on its PATH, its own temporary folder and its own browsers (`short`, since a socket's path has a
 * limit: two builders that both call their browser home-2 would otherwise share one), and the cap
 * on its pictures (`imageCap.mjs`).
 */
export function sessionEnv(base, { short, cap, pictures, images }) {
  const env = Object.fromEntries(Object.entries(base).filter(([k]) => !OWNERS.test(k)));
  env.PATH = (env.PATH ?? '').split(':').filter((p) => !p.includes('/plugins/') && !p.includes('design-harness')).join(':');
  return {
    ...env,
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1',
    CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS: '0',
    BASH_DEFAULT_TIMEOUT_MS: '600000',
    BASH_MAX_TIMEOUT_MS: '7200000',
    TMPDIR: `${short}/t`,
    PWTEST_DAEMON_SESSION_DIR: `${short}/d`,
    PWTEST_SOCKETS_DIR: `${short}/s`,
    PLAYWRIGHT_MCP_ALLOW_UNRESTRICTED_FILE_ACCESS: 'true',
    NODE_OPTIONS: `--import=${cap}`,
    PICTURE_CAP_FOLDER: pictures,
    PICTURE_CAP: String(images),
  };
}

/** The last result a session has printed so far, from its stream of JSON lines: what it cost, and whether it ended in an error; null before there is one. */
export function lastResult(stream) {
  let last = null;
  let cost = 0;
  for (const line of stream.split('\n')) {
    if (!line.startsWith('{') || !line.includes('"result"')) continue;
    try {
      const event = JSON.parse(line);
      if (event.type !== 'result') continue;
      cost = Math.max(cost, event.total_cost_usd ?? 0);
      last = { error: Boolean(event.is_error), cost };
    } catch { /* a line still being written */ }
  }
  return last;
}

/** The text's sentences, each on its own, its line breaks and spaces aside. */
const sentences = (text) => text.replace(/\s+/g, ' ').trim().split(/(?<=[.:;?!]"?) /).filter(Boolean);
/** How much of two versions of a text, together, only one of them holds: 0 the same, 1 nothing shared. */
export function shareMoved(before, after) {
  const [then, now] = [sentences(before), sentences(after)];
  const [was, is] = [new Set(then), new Set(now)];
  const size = (list) => list.reduce((sum, s) => sum + s.length, 0);
  const moved = size(then.filter((s) => !is.has(s))) + size(now.filter((s) => !was.has(s)));
  return moved / Math.max(1, size(then) + size(now));
}

/** Whether the comparison is due, and the line that says so. */
export function dueLine({ changes, share, last }) {
  const due = changes >= DUE_CHANGES || share > DUE_SHARE;
  return `${due ? 'due' : 'not due'}: since the comparison of ${last.date}, ${changes} change${changes === 1 ? '' : 's'} to the homepages' text, ${Math.round(share * 100)} % of it new or gone `
    + `(offered from ${DUE_CHANGES} changes, or more than ${Math.round(DUE_SHARE * 100)} %)`;
}

const NAMES = (p) => p[0].toUpperCase() + p.slice(1);
/** The page the owner starts from: for each product, the first screen of page A and page B, each a link to the page. */
export function overview(products, about) {
  const sections = products.map((p) => `<section><h2>${NAMES(p)}</h2><p>${about[p]}</p><div class="pair">${['A', 'B'].map((l) =>
    `<a href="${p}/${l.toLowerCase()}/index.html"><b>Page ${l}</b><img src="first/${p}-${l.toLowerCase()}.png" width="1440" height="900" alt="The first screen of ${NAMES(p)}, page ${l}"></a>`).join('')}</div></section>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${products.length * 2} homepages</title>
<style>
  :root { color-scheme: light dark; --ground: #fff; --text: #1b1c1f; --quiet: #5d6068; --line: #d9dbe0; --link: #1f5fd0; }
  @media (prefers-color-scheme: dark) { :root { --ground: #17181b; --text: #eceef2; --quiet: #a3a7b1; --line: #3a3d45; --link: #8ab4ff; } }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--ground); color: var(--text); font: 16px/1.5 system-ui, sans-serif; }
  main { max-width: 1360px; margin: auto; padding: 40px 24px 64px; }
  h1 { font-size: 28px; line-height: 1.2; margin: 0; }
  section { margin-top: 48px; }
  h2 { font-size: 20px; margin: 0 0 4px; }
  p { margin: 0 0 16px; max-width: 72ch; color: var(--quiet); }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  .pair a { color: var(--link); text-decoration: none; }
  .pair b { display: block; margin-bottom: 8px; }
  .pair a:hover b { text-decoration: underline; }
  .pair a:focus-visible { outline: 2px solid var(--link); outline-offset: 6px; }
  img { display: block; width: 100%; height: auto; border: 1px solid var(--line); }
  @media (max-width: 700px) { .pair { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<main>
<h1>${products.length * 2} homepages</h1>
<p>Two for each of ${products.length} invented products. Open both, then say which is better.</p>
${sections}
</main>
</body>
</html>
`;
}

/** The way back to the overview, last in every page: a private page has no back button of its own. */
export const BACK = '<a id="all-pages" href="../../index.html" style="all:initial;position:fixed;left:16px;bottom:16px;z-index:2147483647;padding:10px 16px;border-radius:999px;background:#1b1c1f;color:#fff;border:1px solid #fff;font:600 14px/1.2 system-ui,sans-serif;cursor:pointer">← All pages</a>';

/** The browser's script: each page at each width, what is broken on it, its words, and at a laptop's width a picture of its first screen where `shot` names a file. */
export function lookScript(pages) {
  return `async (page) => {
  const found = [];
  for (const job of ${JSON.stringify(pages)}) {
    for (const [width, height] of [[1440, 900], [1920, 1080], [390, 844]]) {
      const faults = new Set();
      const heard = {
        pageerror: (e) => faults.add('script error: ' + e.message.slice(0, 200)),
        requestfailed: (r) => { if (r.failure()?.errorText !== 'net::ERR_ABORTED') faults.add('not loaded: ' + r.url().slice(0, 150)); },
        response: (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) faults.add(r.status() + ': ' + r.url().slice(0, 150)); },
      };
      for (const [name, fn] of Object.entries(heard)) page.on(name, fn);
      await page.setViewportSize({ width, height });
      await page.goto(job.url, { waitUntil: 'load' });
      await page.waitForTimeout(job.shot && width === 1440 ? 4000 : 800);
      if (job.shot && width === 1440) {
        const back = (shown) => page.evaluate((v) => document.getElementById('all-pages').style.setProperty('display', v, 'important'), shown);
        await back('none');
        await page.screenshot({ path: job.shot });
        await back('block');
      }
      const seen = await page.evaluate(async () => {
        const to = (top, left = 0) => scrollTo({ top, left, behavior: 'instant' });
        for (let y = 0; y < document.documentElement.scrollHeight && y < 60000; y += innerHeight * 0.7) {
          to(y);
          await new Promise((r) => setTimeout(r, 80));
        }
        to(0, 9999);
        const sideways = Math.round(scrollX);
        to(0);
        document.getElementById('all-pages')?.remove();
        return {
          sideways,
          words: document.body.innerText.split(/\\s+/).filter(Boolean).length,
          broken: [...document.images].filter((i) => i.complete && !i.naturalWidth && i.currentSrc).map((i) => i.currentSrc.slice(0, 120)),
        };
      });
      if (seen.sideways) faults.add('scrolls sideways by ' + seen.sideways + ' px');
      for (const src of seen.broken) faults.add('a picture does not show: ' + src);
      for (const [name, fn] of Object.entries(heard)) page.off(name, fn);
      found.push({ id: job.id, width, words: seen.words, faults: [...faults] });
    }
  }
  return JSON.stringify(found);
}`;
}

/**
 * What the owner is told of the pages, and what the copying broke. `looks` holds, for every page,
 * what was found on the page as built (`built`) and on the copy they see (`copy`): a fault of both
 * is the page's own, one of the copy alone was made by `standalonePage.mjs`.
 */
export function faultsOf(looks) {
  const own = [];
  const copied = [];
  for (const { product, letter, built, copy, missing } of looks) {
    const page = `${NAMES(product)}, page ${letter}`;
    for (const now of copy) {
      const then = built.find((b) => b.width === now.width);
      const kinds = (list) => new Set(list.map((f) => f.split(':')[0].replace(/\d+/g, '')));
      const before = kinds(then.faults);
      for (const fault of now.faults) (before.has(fault.split(':')[0].replace(/\d+/g, '')) ? own : copied).push(`${page}, ${now.width} px wide: ${fault}`);
      if (Math.abs(now.words - then.words) > then.words * 0.03) copied.push(`${page}, ${now.width} px wide: ${now.words} words, ${then.words} as built`);
    }
    if (missing.length && !built.some((b) => b.faults.length)) copied.push(`${page}: ${missing.length} file${missing.length === 1 ? '' : 's'} it names not found`);
  }
  return { own, copied };
}
