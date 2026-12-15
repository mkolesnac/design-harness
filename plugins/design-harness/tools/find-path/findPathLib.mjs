/**
 * The pure half of `find-path`: its arguments, the reader's question and each step's
 * prompt, what counts as a save, the code that runs in the browser, and the report.
 * Tested by `find-path.test.mjs`.
 *
 * What counts as a save. The reader's presses must change nothing, and no tool can know
 * which requests of an app it has never seen write. So the rule is told from when a
 * request is made, not from its name:
 *
 * - GET, HEAD and OPTIONS always pass, and so does a GraphQL request that holds no
 *   mutation, and any request matching a `--reads` pattern the caller gave;
 * - what a page sends while the tool opens it passes, whatever it is: a capture of the
 *   same page sends the same. Its name is kept as one of the page's own requests;
 * - after a press, every other request is stopped. One of the page's own (a poll, a
 *   counter) is stopped in silence; any other ends the walk, as a press that saves —
 *   unless the press led to another page, which is then opened by the tool itself, so the
 *   requests it needs to draw pass.
 *
 * A walk that finishes its task (`--finish`) has no guard: its presses save, and the
 * caller runs it only where saving does no harm.
 */
import { dirname } from 'node:path';

export const DEFAULT_MODEL = 'claude-opus-5-5';
export const DEFAULT_MAX_STEPS = 12;
/** A walk that finishes its task takes more steps than one that finds where it is done. */
export const DEFAULT_FINISH_STEPS = 25;
export const MAX_STEPS_CAP = 30;
export const DEFAULT_CONCURRENCY = 3;
export const DEFAULT_VIEWPORT = '1366x768';
export const ACTIONS = ['click', 'type', 'scroll_down', 'scroll_up', 'back', 'here', 'give_up'];
/** A finishing walk ends on „done" where a finding one ends on „here". */
export const FINISH_ACTIONS = ['click', 'type', 'scroll_down', 'scroll_up', 'back', 'done', 'give_up'];
export const actionsFor = (finish) => (finish ? FINISH_ACTIONS : ACTIONS);
export const CONFUSING = ['not at all', 'slightly', 'very'];

/** Reads the command line. Returns the options, or `{ error }`. */
export function parseArgs(argv, { viewport = DEFAULT_VIEWPORT } = {}) {
  const opts = {
    base: null,
    tasksFile: null,
    readerFile: null,
    out: null,
    viewport,
    maxSteps: DEFAULT_MAX_STEPS,
    reads: [],
    concurrency: DEFAULT_CONCURRENCY,
    model: DEFAULT_MODEL,
    effort: null,
    finish: false,
  };
  let stepsGiven = false;
  const takes = {
    '--base': 'base',
    '--tasks': 'tasksFile',
    '--reader': 'readerFile',
    '--out': 'out',
    '--viewport': 'viewport',
    '--max-steps': 'maxSteps',
    '--reads': 'reads',
    '--concurrency': 'concurrency',
    '--model': 'model',
    '--effort': 'effort',
  };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--finish') {
      opts.finish = true;
      continue;
    }
    const key = takes[argv[i]];
    if (!key) return { error: `unknown argument: ${argv[i]}` };
    const value = argv[i + 1];
    if (value === undefined || value.startsWith('--')) return { error: `${argv[i]} needs a value` };
    i += 1;
    if (key === 'reads') opts.reads.push(...value.split(',').map((p) => p.trim()).filter(Boolean));
    else if (key === 'maxSteps' || key === 'concurrency') {
      opts[key] = Number(value);
      if (key === 'maxSteps') stepsGiven = true;
    }
    else opts[key] = value;
  }
  if (opts.finish && !stepsGiven) opts.maxSteps = DEFAULT_FINISH_STEPS;
  if (!opts.base) return { error: '--base is required (the running app, e.g. http://localhost:5173)' };
  if (!/^https?:\/\//.test(opts.base)) return { error: `--base needs the app URL, got ${opts.base}` };
  opts.base = opts.base.replace(/\/+$/, '');
  if (!opts.tasksFile) return { error: '--tasks <file.json> is required' };
  if (!opts.readerFile) return { error: '--reader <file.md> is required: the paragraph that says who the reader is' };
  if (!opts.out) return { error: '--out <folder> is required' };
  if (!/^\d+x\d+$/.test(opts.viewport)) return { error: `bad viewport: ${opts.viewport} (WIDTHxHEIGHT)` };
  if (!Number.isInteger(opts.maxSteps) || opts.maxSteps < 1 || opts.maxSteps > MAX_STEPS_CAP) return { error: `--max-steps takes 1 to ${MAX_STEPS_CAP}` };
  if (!Number.isInteger(opts.concurrency) || opts.concurrency < 1) return { error: '--concurrency takes a whole number from 1' };
  const bad = opts.reads.find((p) => !p.startsWith('/'));
  if (bad) return { error: `a --reads pattern is a path starting with "/" (* stands for anything), got ${bad}` };
  return opts;
}

const PREPARE_KEYS = ['click', 'fill', 'press', 'waitFor', 'wait'];

/**
 * A task's `prepare`: the steps made on its first page before the reader sees anything — a
 * switch to the workspace the walk may change, say. Each is one of `{ click: { role?, name?,
 * text?, nth? } }`, `{ fill: { label | placeholder | role + name, nth?, value } }`,
 * `{ press: 'Enter' }`, `{ waitFor: 'words' }`, `{ wait: ms }`. Returns what is wrong, or null.
 */
export function checkPrepare(steps) {
  if (!Array.isArray(steps)) return '"prepare" is a list of steps';
  for (const [j, step] of steps.entries()) {
    const keys = step && typeof step === 'object' ? Object.keys(step) : [];
    const at = `prepare step ${j + 1}`;
    if (keys.length !== 1 || !PREPARE_KEYS.includes(keys[0])) return `${at}: one of ${PREPARE_KEYS.join(', ')}`;
    const [key] = keys;
    const v = step[key];
    if (key === 'click' && !(v && (v.name || v.text))) return `${at}: click needs "name" (with optional "role") or "text"`;
    if (key === 'fill' && !(v && (v.label || v.placeholder || (v.role && v.name)) && typeof v.value === 'string')) return `${at}: fill needs "label", "placeholder" or "role" with "name", and a string "value"`;
    if ((key === 'press' || key === 'waitFor') && !(typeof v === 'string' && v)) return `${at}: ${key} needs a string`;
    if (key === 'wait' && !(Number.isInteger(v) && v >= 0 && v <= 30_000)) return `${at}: wait is milliseconds, 0–30000`;
  }
  return null;
}

/** Checks the tasks file's content. Returns `{ tasks }` or `{ error }`. */
export function validateTasks(json) {
  if (!Array.isArray(json) || json.length === 0) return { error: 'the tasks file is a JSON array of { "name", "task", "start"? }' };
  const seen = new Set();
  const tasks = [];
  for (const [i, t] of json.entries()) {
    const at = `task ${i + 1}`;
    if (!t || typeof t !== 'object') return { error: `${at}: not an object` };
    const unknown = Object.keys(t).find((k) => !['name', 'task', 'start', 'prepare'].includes(k));
    if (unknown) return { error: `${at}: unknown key "${unknown}"` };
    if (typeof t.name !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(t.name)) {
      return { error: `${at}: "name" is a neutral folder name (t1, t2): lower case, digits, hyphens — the reader sees it in its picture's path` };
    }
    if (seen.has(t.name)) return { error: `${at}: the name "${t.name}" is given twice` };
    seen.add(t.name);
    if (typeof t.task !== 'string' || !t.task.trim()) return { error: `${at}: "task" holds what the user wants done, in their words` };
    const start = t.start ?? '/';
    if (typeof start !== 'string' || !start.startsWith('/')) return { error: `${at}: "start" is a route starting with "/"` };
    const prepare = t.prepare ?? [];
    const badStep = checkPrepare(prepare);
    if (badStep) return { error: `${at}: ${badStep}` };
    tasks.push({ name: t.name, task: t.task.trim(), start, prepare });
  }
  return { tasks };
}

/** The reader's whole brief: who they are, the language, and how to answer. */
export function readerQuestion({ reader, language, width, height, finish = false }) {
  const aim = finish
    ? 'You are doing the thing yourself, start to finish, as you would at work: where the app asks for a detail you would have at hand, give a realistic one (an e-mail address or a website you were not given is one at example.com). Choose "done" only once the screen shows you that the thing is done the way you wanted it. Choose "give_up" where you would stop and ask someone for help. At every step, say honestly what you cannot answer and what you had to guess or are not sure happened.'
    : 'You are looking for the place where the thing gets done; you need not do it. Choose "here" as soon as the screen in front of you is that place: the form, the button or the list where you would do it. Choose "give_up" where you would stop and ask someone for help.';
  return `${reader.trim()}

You are at your computer with the app open and one thing to get done. You see one picture: the app's window as it is right now. The window may hold more than fits, and you can scroll. You know nothing about this app beyond the pictures you have seen and what you did so far, which is listed for you.

Say what you, this person, would really do next. Go only by what is on the screen, never by how such apps are usually built. ${aim}

The screens are in ${language}. Answer in English and quote the screen's words as written. Coordinates are pixels in the picture, ${width} wide and ${height} high, at the middle of the thing you press.`;
}

/** The shape of one answer; a finishing walk's also says what the reader is unsure of. */
export function answerSchema(finish = false) {
  const properties = {
    screen: { type: 'string', description: 'what this screen is, one sentence' },
    thinking: { type: 'string', description: 'what you consider and why, at most two sentences' },
    confusing: { type: 'string', enum: CONFUSING, description: 'how confusing this screen is for getting your thing done' },
    confusing_why: { type: 'string', description: 'what on the screen could keep you from it; empty when nothing' },
    cannot_answer: { type: 'string', description: 'anything the screen asks that you do not know how to answer; empty when nothing' },
    ...(finish ? { unsure: { type: 'string', description: 'anything you had to guess, or are not sure happened or worked; empty when nothing' } } : {}),
    action: { type: 'string', enum: actionsFor(finish) },
    target: { type: 'string', description: finish ? 'the exact words on the thing you press or type into; for a scroll, where; for "done", what on this screen shows it is done' : 'the exact words on the thing you press or type into; for a scroll, where; for "here", what on this screen does it' },
    x: { type: 'number' },
    y: { type: 'number' },
    text: { type: 'string', description: 'what you type; else empty' },
    expect: { type: 'string', description: 'what you expect to see next' },
  };
  return { type: 'object', additionalProperties: false, required: Object.keys(properties), properties };
}

/** The shape of one answer of a walk that finds where a thing is done. */
export const ANSWER_SCHEMA = answerSchema(false);

/** One step's prompt: the task, what was done so far, the picture. */
export function stepPrompt({ task, steps, picture }) {
  const done = steps.map((s, i) => {
    const typed = s.answer.text ? ` typing "${s.answer.text}"` : '';
    const note = s.note ? ` What happened: ${s.note}.` : '';
    return `${i + 1}. Screen: ${s.answer.screen} You did: ${s.answer.action} "${s.answer.target}"${typed}, expecting: ${s.answer.expect}${note}`;
  });
  return `What you want to get done:\n${task}\n\nWhat you did so far:\n${done.length ? done.join('\n') : 'nothing yet: you have just opened the app'}\n\nOpen this picture of the window with the Read tool, and no other file, then answer:\n- ${picture}`;
}

/**
 * The `claude -p` call of one step: the question as the whole system prompt, the Read tool
 * alone, and no MCP server (`--strict-mcp-config`: why is at `blind-read`'s `buildReadCall`).
 */
export function buildReaderCall({ model, effort, question, prompt, picture, finish = false }) {
  const args = [
    '-p',
    '--model', model,
    '--system-prompt', question,
    '--tools', 'Read',
    '--allowedTools', 'Read',
    '--add-dir', dirname(picture),
    '--setting-sources', '',
    '--strict-mcp-config',
    '--no-session-persistence',
    '--output-format', 'json',
    '--json-schema', JSON.stringify(answerSchema(finish)),
  ];
  if (effort) args.push('--effort', effort);
  return { args, input: prompt };
}

/** The answer checked: every action and rating known, a press with a point. Throws otherwise. */
export function checkAnswer(a, finish = false) {
  if (!a || typeof a !== 'object') throw new Error('the reader gave no answer');
  if (!actionsFor(finish).includes(a.action)) throw new Error(`the reader's action is unknown: ${a.action}`);
  if (!CONFUSING.includes(a.confusing)) throw new Error(`the reader's rating is unknown: ${a.confusing}`);
  if (['click', 'type'].includes(a.action) && !(Number.isFinite(a.x) && Number.isFinite(a.y))) throw new Error('the reader named no point to press');
  return a;
}

/** A `--reads` pattern as the source of a regular expression over a request's path. */
export function readsSource(pattern) {
  return `^${pattern.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`;
}

/**
 * A request as the guard sees it: whether it only reads, and its name (method, host and
 * path with ids folded, the GraphQL operation or the server action where it has one).
 * Runs in the browser tool's sandbox as source, so it uses nothing outside itself (no
 * URL global there either).
 * @param {{ method: string, url: string, body?: string|null, action?: string|null }} request
 * @param {string[]} readSources regular expressions over the path
 */
export function describeRequest(request, readSources) {
  const method = request.method.toUpperCase();
  const m = /^[a-z]+:\/\/([^/?#]*)([^?#]*)/i.exec(request.url) || [null, '', request.url];
  const path = m[2] || '/';
  const folded = path.replace(/\/(?:\d+|[0-9a-f]{8}-[0-9a-f-]{27,})(?=\/|$)/gi, '/:id');
  let name = `${method} ${m[1]}${folded}`;
  if (['GET', 'HEAD', 'OPTIONS'].includes(method)) return { read: true, name };
  if (request.action) name += ` action ${request.action}`;
  if (readSources.some((s) => new RegExp(s).test(path))) return { read: true, name };
  let body = null;
  try {
    body = JSON.parse(request.body || '');
  } catch {
    body = null;
  }
  const operations = (Array.isArray(body) ? body : [body]).filter((o) => o && typeof o.query === 'string');
  if (body && operations.length > 0 && operations.length === (Array.isArray(body) ? body.length : 1)) {
    const names = operations.map((o) => o.operationName || 'unnamed').join('+');
    // A document may open with fragments or comments: any mutation in it makes it a save.
    const writes = operations.some((o) => /(^|[\s}])mutation\b/.test(o.query.replace(/#[^\n]*/g, '')));
    return { read: !writes, name: `${name} ${names}` };
  }
  return { read: false, name };
}

/**
 * The thing on the page the reader names: the visible element whose words match, nearest
 * the point it gave. Runs in the page as source. Returns `{ x, y, words }` or null, and the
 * caller then presses the point itself.
 */
export function locateInPage({ target, x, y }) {
  const plain = (s) => String(s || '').replace(/…/g, '...').replace(/\s+/g, ' ').trim().toLowerCase();
  const wanted = plain(target).replace(/^["'„“”]+|["'„“”]+$/g, '');
  if (!wanted) return null;
  const width = window.innerWidth;
  const height = window.innerHeight;
  let best = null;
  for (const el of document.querySelectorAll('a,button,input,textarea,select,summary,label,[role],[tabindex],p,span,div,li,td,h1,h2,h3,h4')) {
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > height || r.right < 0 || r.left > width) continue;
    const own = [el.getAttribute('aria-label'), el.getAttribute('placeholder'), el.innerText].map(plain).filter(Boolean);
    const hit = own.find((w) => w === wanted)
      ?? own.find((w) => wanted.length > 3 && w.includes(wanted) && w.length < wanted.length + 60)
      ?? own.find((w) => w.length > 3 && wanted.includes(w) && w.length > wanted.length * 0.6);
    if (!hit) continue;
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const top = document.elementFromPoint(Math.min(width - 1, Math.max(0, cx)), Math.min(height - 1, Math.max(0, cy)));
    if (!top || !(el.contains(top) || top.contains(el))) continue;
    const away = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
    if (away > 250) continue;
    // Words that match whole outrank a box that merely holds them (a menu bar holds each
    // of its links), and in such a box the reader's own point is pressed, not its middle.
    const whole = hit === wanted;
    const cost = away + (whole ? 0 : 1000) + (r.width * r.height) / 1e5;
    const at = whole || away > 0 ? [cx, cy] : [x, y];
    if (!best || cost < best.cost) best = { cost, x: Math.round(at[0]), y: Math.round(at[1]), words: hit.slice(0, 80) };
  }
  return best && { x: best.x, y: best.y, words: best.words };
}

/** Shared by the run codes: wait until the page has drawn. */
const SETTLE = `const settle = async () => { await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(800); };`;

/**
 * Opens the app's first page with the guard on. The guard's state stays on the session's
 * `page` object, where each later step finds it.
 */
export function openCode({ url, width, height, hideCss = '', readSources = [], guard = true, prepare = [] }) {
  return `async (page) => {
  const describeRequest = ${describeRequest.toString()};
  const g = { opening: true, own: {}, stopped: [], sockets: {}, tab: null, dialogs: [], hideCss: ${JSON.stringify(hideCss)} };
  page.__findPath = g;
  ${SETTLE}
  await page.setViewportSize({ width: ${width}, height: ${height} });
  // A service worker's own requests pass no route: none is registered.
  await page.context().addInitScript(() => { try { if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => {}); } catch {} });
  page.on('dialog', (d) => { if (d.type() === 'beforeunload') { d.accept().catch(() => {}); return; } g.dialogs.push(d.message()); d.dismiss().catch(() => {}); });
  // The dev server's own reload socket (Vite's, Next's) is not the app's.
  page.on('websocket', (ws) => { const url = ws.url(); if (/[?&]token=|\\/_next\\/webpack-hmr/.test(url) && url.startsWith(${JSON.stringify(url.replace(/^http/, 'ws').split('/').slice(0, 3).join('/'))})) return; ws.on('framesent', () => { if (!g.opening) g.sockets[url.split('?')[0]] = true; }); });
  page.context().on('page', async (p) => { if (p === page) return; await p.waitForLoadState('commit').catch(() => {}); g.tab = p.url(); await p.close().catch(() => {}); });
  if (${JSON.stringify(guard)}) await page.context().route('**/*', async (route) => {
    const r = route.request();
    const d = describeRequest({ method: r.method(), url: r.url(), body: r.postData(), action: r.headers()['next-action'] || null }, ${JSON.stringify(readSources)});
    if (d.read) return route.fallback();
    if (g.opening) { g.own[d.name] = true; return route.fallback(); }
    g.stopped.push({ name: d.name, own: Boolean(g.own[d.name]) || r.resourceType() === 'ping' });
    return route.abort();
  });
  await page.goto(${JSON.stringify(url)});
  await settle();
  if (g.hideCss) await page.addStyleTag({ content: g.hideCss }).catch(() => {});
  // The task's prepare steps belong to the opening: what they send passes, and the reader
  // never sees them.
  const prepare = ${JSON.stringify(prepare)};
  const locate = (t) => t.role ? page.getByRole(t.role, { name: t.name, exact: true }) : page.getByText(t.text ?? t.name, { exact: true });
  const field = (f) => (f.placeholder ? page.getByPlaceholder(f.placeholder, { exact: true }) : f.role ? page.getByRole(f.role, { name: f.name, exact: true }) : page.getByLabel(f.label, { exact: true })).nth(f.nth ?? 0);
  for (const step of prepare) {
    if (step.click) await locate(step.click).nth(step.click.nth ?? 0).click();
    else if (step.fill) await field(step.fill).fill(step.fill.value);
    else if (step.press) await page.keyboard.press(step.press);
    else if (step.waitFor) await page.getByText(step.waitFor).first().waitFor({ timeout: 15000 });
    else if (step.wait !== undefined) await page.waitForTimeout(step.wait);
    await settle();
  }
  if (prepare.length && g.hideCss) await page.addStyleTag({ content: g.hideCss }).catch(() => {});
  g.opening = false;
  return JSON.stringify({ url: page.url() });
}`;
}

/** Writes the picture the reader is given. */
export function shotCode(file) {
  return `async (page) => { await page.screenshot({ path: ${JSON.stringify(file)} }); return JSON.stringify({ url: page.url() }); }`;
}

/** Makes one press (or scroll, or step back) and says what came of it. */
export function actCode({ answer, base }) {
  const { action, target, text } = answer;
  const x = Math.round(answer.x) || 0;
  const y = Math.round(answer.y) || 0;
  return `async (page) => {
  const g = page.__findPath;
  const locateInPage = ${locateInPage.toString()};
  ${SETTLE}
  const openHere = async (url) => { g.opening = true; await page.goto(url).catch(() => {}); await settle(); if (g.hideCss) await page.addStyleTag({ content: g.hideCss }).catch(() => {}); g.opening = false; };
  const bare = (u) => u.split(/[?#]/)[0];
  const before = page.url();
  g.tab = null; g.dialogs = [];
  let pressed = null;
  const action = ${JSON.stringify(action)};
  if (action === 'back') {
    await page.goBack().catch(() => {});
    // Back from the first page would leave the app for the tool's blank one.
    if (!page.url().startsWith(${JSON.stringify(base)})) await openHere(before);
  }
  else if (action === 'scroll_down' || action === 'scroll_up') {
    const size = page.viewportSize();
    await page.mouse.move(${x} || size.width / 2, ${y} || size.height / 2);
    await page.mouse.wheel(0, (action === 'scroll_down' ? 1 : -1) * Math.round(size.height * 0.65));
  } else {
    pressed = await page.evaluate(locateInPage, ${JSON.stringify({ target, x, y })});
    await page.mouse.click(pressed ? pressed.x : ${x}, pressed ? pressed.y : ${y});
    if (action === 'type') { await page.waitForTimeout(200); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type(${JSON.stringify(text || '')}); }
  }
  await settle();
  let left = null;
  if (g.tab) { if (g.tab.startsWith(${JSON.stringify(base)})) await openHere(g.tab); else if (/^https?:/.test(g.tab)) left = g.tab; }
  const stopped = g.stopped.splice(0);
  // The press led to another page, and what that page needs to draw was stopped: open it
  // ourselves, where it passes.
  const moved = bare(page.url()) !== bare(before);
  if (moved && stopped.length > 0) { await openHere(page.url()); g.stopped.splice(0); }
  if (!left && !page.url().startsWith(${JSON.stringify(base)})) left = page.url();
  return JSON.stringify({ url: page.url(), moved, left, pressed, dialogs: g.dialogs, saves: moved ? [] : stopped.filter((s) => !s.own).map((s) => s.name), sockets: Object.keys(g.sockets) });
}`;
}

/** The JSON a run code returned, from `playwright-cli run-code`'s output. Throws with the error it printed. */
export function parseRunResult(stdout) {
  const text = String(stdout ?? '');
  const at = text.indexOf('### Result');
  if (at === -1) throw new Error(`the browser step failed: ${text.replace(/\s+/g, ' ').trim().slice(0, 300)}`);
  const line = text.slice(at + '### Result'.length).trimStart().split('\n')[0];
  const once = JSON.parse(line);
  return typeof once === 'string' ? JSON.parse(once) : once;
}

/** What the next step is told of a press, or null where the picture says it all. */
export function pressNote({ result, samePicture, action }) {
  const notes = [];
  if (result.dialogs?.length) notes.push(`a box asked "${result.dialogs.join('" and "')}", and you pressed Cancel`);
  else if (samePicture) notes.push(action.startsWith('scroll') ? 'nothing moved' : 'nothing on the screen changed');
  return notes.length ? notes.join('; ') : null;
}

/** The path of a URL under `base`, for the report. */
export function routeOf(url, base) {
  const rest = String(url).startsWith(base) ? String(url).slice(base.length) : String(url);
  return rest || '/';
}

/** The routes a walk passed, each once in a row, without their queries. */
export function trail(steps) {
  return steps.map((s) => s.route.split(/[?#]/)[0]).filter((r, i, all) => r !== all[i - 1]);
}

const ENDS = {
  here: (w) => `said „here" at ${w.steps.at(-1).route}: "${w.steps.at(-1).answer.target}"`,
  done: (w) => `said „done" at ${w.steps.at(-1).route}: "${w.steps.at(-1).answer.target}"`,
  saves: (w) => `pressed "${w.steps.at(-1).answer.target}" at ${w.steps.at(-1).route}, which saves (stopped: ${w.detail})`,
  give_up: (w) => `gave up at ${w.steps.at(-1).route}`,
  limit: (w) => `still looking after ${w.steps.length} steps, at ${w.steps.at(-1).route}`,
  left: (w) => `left the app for ${w.detail}`,
  'signed-out': () => 'pressed a way out of the app: the sign-in page',
  failed: (w) => `the walk failed: ${w.detail}`,
};

/** How a walk ended, in words. */
export const endWords = (walk) => ENDS[walk.end](walk);

/**
 * The findings a walk holds by itself: each „very confusing" step, giving up, running out
 * of steps, leaving the app. A wrong turn is the caller's to tell, from the routes: only
 * the caller knows where the task is done.
 */
export function findings(walk) {
  const out = [];
  for (const s of walk.steps) {
    if (s.answer.confusing === 'very') out.push({ step: s.n, route: s.route, picture: s.picture, what: `very confusing: ${s.answer.confusing_why}` });
    // A finishing walk meets every question the task's place asks, so what it cannot
    // answer is a finding; a finding walk stops before most of them.
    if (walk.finish && s.answer.cannot_answer) out.push({ step: s.n, route: s.route, picture: s.picture, what: `cannot answer: ${s.answer.cannot_answer}` });
  }
  const last = walk.steps.at(-1);
  if (['give_up', 'limit', 'left', 'signed-out'].includes(walk.end) && last) {
    out.push({ step: last.n, route: last.route, picture: last.picture, what: endWords(walk) });
  }
  return out;
}

/** The lines printed for one walk. */
export function reportLines(walk) {
  const lines = [`${walk.name} · ${endWords(walk)}`, `  routes: ${trail(walk.steps).join(' > ') || '(none)'}`];
  for (const f of findings(walk)) lines.push(`  finding · step ${f.step} · ${f.route} · ${f.what} · ${f.picture}`);
  if (walk.end === 'here' || walk.end === 'saves') lines.push('  it got there: a reader like this finds its way more easily than a person does, so this says little by itself; compare the place with where the task is done');
  if (walk.end === 'done') lines.push('  it said done: a reader like this gets through more easily than a person does, so this says little by itself; check what the app saved');
  return lines;
}

/** One warning for the run, where the app sent anything over a WebSocket after a press; null otherwise. */
export function socketWarning(walks) {
  const sockets = [...new Set(walks.flatMap((w) => w.sockets ?? []))];
  if (sockets.length === 0) return null;
  return `warning · the app also talks over ${sockets.join(' and ')}, which find-path cannot stop: harmless where it only listens there, but a press may have saved where the app saves that way`;
}

/** A walk written out whole: every step with its picture. */
export function walkFile(walk) {
  const steps = walk.steps.map((s) => {
    const a = s.answer;
    const parts = [
      `## ${s.n}. ${s.route}`,
      '',
      `![step ${s.n}](${walk.name}/${s.picture.split('/').pop()})`,
      '',
      `- **Screen:** ${a.screen}`,
      `- **Did:** ${a.action} "${a.target}"${a.text ? ` typing "${a.text}"` : ''}${s.byPoint ? ' (pressed at the point: no element with these words)' : ''}`,
      `- **Expected:** ${a.expect}`,
      `- **Confusing:** ${a.confusing}${a.confusing_why ? `: ${a.confusing_why}` : ''}`,
    ];
    if (a.cannot_answer) parts.push(`- **Could not answer:** ${a.cannot_answer}`);
    if (a.unsure) parts.push(`- **Unsure:** ${a.unsure}`);
    if (s.note) parts.push(`- **What happened:** ${s.note}`);
    return parts.join('\n');
  });
  return `# ${walk.name}\n\nThe task: ${walk.task}\n\n${reportLines(walk).slice(0, 2).join('\n\n')}\n\n${steps.join('\n\n')}\n`;
}
