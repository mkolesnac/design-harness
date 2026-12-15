/**
 * The pure half of `readme-pictures`: the two palettes a README's pictures are drawn in
 * (from its `DESIGN.md` frontmatter: each colour token for GitHub's light mode, the same
 * token with `-dark` for its dark mode), a picture's source with its `{{token}}`
 * placeholders filled for one mode, a terminal session drawn as a source, a moving
 * picture's frames (each the source with its later steps hidden) and how long each is
 * held, and the `<picture>` element a README shows the files with.
 */
import { DEFAULTS } from '../../lib/defaults.mjs';

export const MODES = ['light', 'dark'];

/** A moving picture's defaults: how long a step is held, how long its last frame is, the most frames it may have. */
export const MOTION = { stepMs: 700, holdMs: 3000, maxFrames: 120 };

/** A terminal command is typed this many characters a frame, each frame held this long. */
export const TYPING = { chars: 4, ms: 60 };

/** The colours and faces of a DESIGN.md's YAML frontmatter: `{ colors, typography }`, each name → value. */
export function designTokens(designText) {
  const out = { colors: {}, typography: {} };
  if (typeof designText !== 'string' || !designText.startsWith('---')) return out;
  const end = designText.indexOf('\n---', 3);
  if (end < 0) return out;
  let group = null;
  for (const line of designText.slice(3, end).split('\n')) {
    const top = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (top) {
      group = top[2].trim() === '' && (top[1] === 'colors' || top[1] === 'typography') ? top[1] : null;
      continue;
    }
    const m = group && line.match(/^\s+([A-Za-z0-9_-]+):\s*["']?([^"'#\n][^"'\n]*?|#[0-9a-fA-F]{3,8})["']?\s*$/);
    if (m) out[group][m[1].toLowerCase()] = m[2].trim();
  }
  return out;
}

/**
 * The light and dark palettes: every colour token without `-dark` is the light mode's;
 * its `-dark` twin is the dark mode's, and the light value stands where there is none.
 * The faces (`typography`) are the same in both.
 */
export function palettes({ colors = {}, typography = {} }) {
  const light = {};
  const dark = {};
  for (const [name, value] of Object.entries(colors)) {
    if (name.endsWith('-dark')) continue;
    light[name] = value;
    dark[name] = colors[`${name}-dark`] ?? value;
  }
  for (const [name, value] of Object.entries(colors)) if (name.endsWith('-dark') && !(name.slice(0, -5) in colors)) dark[name.slice(0, -5)] = value;
  return { light: { ...typography, ...light }, dark: { ...typography, ...dark } };
}

/** A source with its `{{token}}` placeholders filled from `palette`; throws naming every token the palette lacks. */
export function fill(source, palette) {
  const missing = new Set();
  const out = source.replace(/\{\{\s*([A-Za-z0-9_-]+)\s*\}\}/g, (all, name) => {
    const value = palette[name.toLowerCase()];
    if (value === undefined) missing.add(name);
    return value ?? all;
  });
  if (missing.size) throw new Error(`no token ${[...missing].join(', ')} in DESIGN.md's frontmatter (it has: ${Object.keys(palette).sort().join(', ') || 'none'})`);
  return out;
}

/** Faces found on macOS, Windows and Linux for the generic families, which resvg does not resolve itself. */
export const GENERIC_FACES = {
  monospace: ['Menlo', 'Consolas', 'DejaVu Sans Mono', 'Liberation Mono'],
  'ui-monospace': ['Menlo', 'Consolas', 'DejaVu Sans Mono', 'Liberation Mono'],
  'sans-serif': ['Helvetica Neue', 'Helvetica', 'Arial', 'DejaVu Sans', 'Liberation Sans'],
  'system-ui': ['Helvetica Neue', 'Helvetica', 'Arial', 'DejaVu Sans', 'Liberation Sans'],
  serif: ['Georgia', 'Times New Roman', 'DejaVu Serif', 'Liberation Serif'],
};

/** Every font-family list with its generic families (`monospace`, `sans-serif` …) spelt out as real faces. */
export function resolveGenericFonts(svg) {
  const spell = (list) => {
    const out = [];
    for (const raw of list.split(',')) {
      const name = raw.trim();
      const bare = name.replace(/^['"]|['"]$/g, '').toLowerCase();
      for (const face of GENERIC_FACES[bare] ?? [name]) {
        const quoted = GENERIC_FACES[bare] && /\s/.test(face) ? `'${face}'` : face;
        if (!out.includes(quoted)) out.push(quoted);
      }
    }
    return out.join(', ');
  };
  return svg
    .replace(/font-family="([^"]*)"/g, (_, list) => `font-family="${spell(list.replaceAll('"', "'"))}"`)
    .replace(/font-family:\s*([^;"}]+)/g, (_, list) => `font-family: ${spell(list)}`);
}

const escapeXml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

/** The tone of an SGR colour code: green the accent, grey or dim the muted, red the error colour, else the ink. */
function toneOf(codes, tone) {
  let t = tone;
  for (const c of codes) {
    if (c === 0 || c === 39) t = 'ink';
    else if (c === 32 || c === 92) t = 'accent';
    else if (c === 2 || c === 90) t = 'muted';
    else if (c === 31 || c === 91) t = 'error';
  }
  return t;
}

/** A line of a captured terminal as segments `{ text, tone }`, its ANSI colour codes read as tones. */
export function ansiSegments(line, start = 'ink') {
  const out = [];
  let tone = start;
  let last = 0;
  for (const m of line.matchAll(/\x1b\[([0-9;]*)m/g)) {
    if (m.index > last) out.push({ text: line.slice(last, m.index), tone });
    tone = toneOf((m[1] || '0').split(';').map(Number), tone);
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ text: line.slice(last), tone });
  return out.map((s) => ({ ...s, text: s.text.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '') })).filter((s) => s.text);
}

/** Lines cut at `cols` characters, a cut line's rest indented on the next. */
export function wrap(segments, cols) {
  const rows = [[]];
  let used = 0;
  for (const s of segments) {
    let text = s.text;
    while (text.length) {
      const room = cols - used;
      const piece = text.slice(0, room);
      rows.at(-1).push({ ...s, text: piece });
      used += piece.length;
      text = text.slice(piece.length);
      if (used >= cols && text.length) {
        rows.push([{ text: '  ', tone: 'ink' }]);
        used = 2;
      }
    }
  }
  return rows;
}

/**
 * A terminal session as a picture's source, in placeholders: a window with a thin frame
 * and the title in its bar, each `$ command` line its prompt in the muted colour and its
 * command in the ink, each output line in the ink or the tone its colour codes give. The
 * error colour is `{{error}}` where a line uses it, so a palette without it is named.
 * With `animate`, every piece of text carries the `data-step` it first shows in (and a
 * typed piece its `data-hold`), so `frameSvg` makes the session play.
 */
export function terminalSvg(text, { title = '', cols = 80, width = DEFAULTS.readme.columnWidth, fontSize = 14, animate = false } = {}) {
  const lineHeight = Math.round(fontSize * 1.6);
  const pad = 20;
  const bar = title ? 36 : 0;
  const rows = [];
  // Moving: each command is typed `TYPING.chars` characters a frame, its prompt with the
  // first, and its output shows whole one step after its last characters; output before
  // any command shows in the first frame.
  let step = 1;
  let typed = false;
  for (const raw of text.replace(/\s+$/, '').split('\n')) {
    const command = raw.match(/^\$ (.*)$/);
    let segs = command ? [{ text: '$ ', tone: 'muted' }, ...ansiSegments(command[1])] : ansiSegments(raw);
    if (animate && command) {
      if (typed) step += 1;
      const [prompt, ...rest] = segs;
      segs = [{ ...prompt, step }];
      rest.forEach((s, i) => {
        for (let at = 0; at < s.text.length; at += TYPING.chars) {
          if (i > 0 || at > 0) step += 1;
          segs.push({ ...s, text: s.text.slice(at, at + TYPING.chars), step, hold: TYPING.ms });
        }
      });
      // The command typed whole is held a step, as if Enter were pressed, before its output.
      delete segs[segs.length - 1].hold;
      step += 1;
      typed = false;
    } else if (animate) {
      segs = segs.map((s) => ({ ...s, step }));
      typed = true;
    }
    rows.push(...wrap(segs.length ? segs : [{ text: '', tone: 'ink', ...(animate ? { step } : {}) }], cols));
  }
  const height = bar + pad * 2 + rows.length * lineHeight;
  const toneColor = { ink: '{{ink}}', muted: '{{muted}}', accent: '{{accent}}', error: '{{error}}' };
  const body = rows
    .map((row, i) => {
      const y = bar + pad + (i + 1) * lineHeight - Math.round((lineHeight - fontSize) / 2) - 2;
      const stepAttrs = (s) => (s.step ? ` data-step="${s.step}"${s.hold ? ` data-hold="${s.hold}"` : ''}` : '');
      const spans = row.map((s) => `<tspan fill="${toneColor[s.tone]}"${stepAttrs(s)}>${escapeXml(s.text)}</tspan>`).join('');
      return `    <text x="${pad}" y="${y}" xml:space="preserve">${spans}</text>`;
    })
    .join('\n');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="10" fill="{{ground}}" stroke="{{line}}"/>`,
    title ? `  <line x1="0" y1="${bar}" x2="${width}" y2="${bar}" stroke="{{line}}"/>` : null,
    title ? `  <text x="${width / 2}" y="${bar / 2 + 5}" text-anchor="middle" font-family="{{label}}" font-size="13" fill="{{muted}}">${escapeXml(title)}</text>` : null,
    `  <g font-family="{{code}}" font-size="${fontSize}">`,
    body,
    '  </g>',
    '</svg>',
    '',
  ]
    .filter((l) => l !== null)
    .join('\n');
}

/** A start tag that carries `data-step="<n>"`: its name, its step, and whether it closes itself. */
const STEP_TAG = /<([A-Za-z][\w:.-]*)\b([^<>]*?\sdata-step="([^"]*)"[^<>]*?)(\/?)>/g;

/**
 * A moving picture's steps, from its source's `data-step` attributes: each a whole
 * number from 1, in order, without repeats. Throws where a step is not such a number.
 */
export function stepsOf(svg) {
  const steps = new Set();
  for (const m of svg.matchAll(STEP_TAG)) {
    if (!/^[1-9]\d*$/.test(m[3])) throw new Error(`data-step="${m[3]}" on <${m[1]}> is not a whole number from 1`);
    steps.add(Number(m[3]));
  }
  return [...steps].sort((a, b) => a - b);
}

/** Frame `step` of a moving picture: its source with every element of a later step hidden (`display="none"`). */
export function frameSvg(svg, step) {
  return svg.replace(STEP_TAG, (all, name, attrs, n, close) => (Number(n) > step ? `<${name}${attrs} display="none"${close}>` : all));
}

/**
 * How long each frame is held, in milliseconds, one per step: the longest `data-hold`
 * of the elements the frame first shows, else `stepMs`; the last frame `holdMs`.
 */
export function frameHolds(svg, steps, { stepMs = MOTION.stepMs, holdMs = MOTION.holdMs } = {}) {
  const holds = new Map();
  for (const m of svg.matchAll(STEP_TAG)) {
    const hold = /\sdata-hold="(\d+)"/.exec(m[2]);
    if (hold) holds.set(Number(m[3]), Math.max(holds.get(Number(m[3])) ?? 0, Number(hold[1])));
  }
  return steps.map((step, i) => (i === steps.length - 1 ? holdMs : holds.get(step) ?? stepMs));
}

/**
 * The `<picture>` a README shows a picture with: the dark file for dark mode, the light one
 * and its description for the rest. A moving picture (`stillLight` and `stillDark` given)
 * shows its last frame, the still, to a reader who asks for reduced motion: those sources
 * come first, since a browser takes the first source whose media matches.
 */
export function pictureSnippet({ alt, light, dark, stillLight = null, stillDark = null, width = null }) {
  const w = width ? ` width="${width}"` : '';
  return [
    '<picture>',
    ...(stillLight && stillDark
      ? [
          `  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="${stillDark}">`,
          `  <source media="(prefers-reduced-motion: reduce)" srcset="${stillLight}">`,
        ]
      : []),
    `  <source media="(prefers-color-scheme: dark)" srcset="${dark}">`,
    `  <img alt="${escapeXml(alt)}" src="${light}"${w}>`,
    '</picture>',
  ].join('\n');
}

/**
 * `svg <source.svg> | terminal <session.txt>`, then `--design <DESIGN.md>`, `--out
 * <dir>`, `--name <n>`, `--alt <text>`, `--readme <README.md>`, `--width <css px>`,
 * `--font <file>`…, for a terminal `--title <t>`, `--cols <n>`, and for a moving picture
 * `--animate` with `--step-ms <ms>`, `--hold-ms <ms>`, `--frames-out <dir>`.
 */
export function parseArgs(argv) {
  const [mode, input, ...rest] = argv;
  if (mode === '--help' || mode === '-h') return { help: true };
  if (mode !== 'svg' && mode !== 'terminal') return { error: 'the first word is svg (a drawn picture) or terminal (a session)' };
  if (!input || input.startsWith('--')) return { error: `name the ${mode === 'svg' ? 'SVG source' : 'session file'}` };
  const opts = { mode, input, design: null, out: null, name: null, alt: null, readme: null, width: DEFAULTS.readme.columnWidth, fonts: [], title: '', cols: 80, animate: false, stepMs: MOTION.stepMs, holdMs: MOTION.holdMs, framesOut: null };
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--animate') {
      opts.animate = true;
      continue;
    }
    const v = rest[i + 1];
    if (v === undefined) return { error: `${a} needs a value` };
    i += 1;
    if (a === '--design') opts.design = v;
    else if (a === '--out') opts.out = v;
    else if (a === '--name') opts.name = v;
    else if (a === '--alt') opts.alt = v;
    else if (a === '--readme') opts.readme = v;
    else if (a === '--font') opts.fonts.push(v);
    else if (a === '--title' && mode === 'terminal') opts.title = v;
    else if (a === '--frames-out') opts.framesOut = v;
    else if (a === '--step-ms' || a === '--hold-ms') {
      const n = Number(v);
      if (!Number.isInteger(n) || n < 20 || n > 20_000) return { error: `${a} takes milliseconds, 20–20000` };
      opts[a === '--step-ms' ? 'stepMs' : 'holdMs'] = n;
    }
    else if (a === '--width' || (a === '--cols' && mode === 'terminal')) {
      const n = Number(v);
      if (!Number.isInteger(n) || n < 20) return { error: `${a} takes a whole number of at least 20` };
      opts[a === '--width' ? 'width' : 'cols'] = n;
    } else return { error: `unknown option ${a}` };
  }
  if (!opts.design) return { error: "--design names the DESIGN.md whose frontmatter holds the pictures' colours" };
  if (!opts.out) return { error: '--out names the folder the files go to (the surface\'s pictures folder)' };
  if (!opts.alt) return { error: '--alt gives the picture its text description' };
  if (opts.name && !/^[a-z0-9][a-z0-9-]*$/.test(opts.name)) return { error: '--name takes lower-case letters, digits and hyphens' };
  const moving = opts.framesOut !== null || opts.stepMs !== MOTION.stepMs || opts.holdMs !== MOTION.holdMs;
  if (moving && !opts.animate) return { error: '--step-ms, --hold-ms and --frames-out are for a moving picture: add --animate' };
  return opts;
}
