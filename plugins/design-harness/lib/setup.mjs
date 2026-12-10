/**
 * setup — detects the project's surfaces and writes design-harness.json, the settings file.
 *
 *   design-harness setup (--dry-run | --yes) [--surface <name>] [--json]
 *                        [--set <surface>.<key>=<value>]... [--drop <surface>]...
 *
 * Detects every surface of the project at the working directory and, per surface,
 * its kind, root, records folder, recordPaths, start command, URL, language, checks
 * and sign-in page, with where each value came from and which values the detection
 * could not settle (`unsure`: the kind of a surface with no records, a language
 * nothing states, a product UI's sign-in page no route names, a start command a
 * package with no dev script lacks). A records folder whose PRODUCT.md has „Who reads
 * the README" is the README's surface (kind `readme`), rooted at the folder of the
 * README file. With --yes it writes the file (version 2) and
 * prints it, and has git ignore the folders runs write into a tree (.design-harness/,
 * .impeccable/, .playwright-cli/, .claude/worktrees/) through the clone's
 * .git/info/exclude where the project does not already. docs/settings.md → „How
 * setup detects" says how each value is found.
 *
 * It asks no one: a skill runs --dry-run --json, asks the owner about the unsure
 * values only, then runs --yes with the answers as --set (docs/settings.md →
 * „Writing the settings").
 *
 *   --dry-run          print the detection and the file it would write; write nothing
 *   --yes              write the detection, with any --set and --drop
 *   --surface <name>   detect that surface only; the current file's other surfaces
 *                      are kept as they are
 *   --json             print the detection as JSON instead of text
 *   --set s.key=value  correct one value before asking (repeatable): `web.kind=ui`,
 *                      `web.language=cs`, `web.checks=["npm test"]`, `web.signIn=null`,
 *                      `web.recordPaths.facts=docs/product-facts.md`
 *   --drop <surface>   leave a detected surface out (repeatable)
 *
 * A version-1 file (the hand-written profile of design-harness 1.x) is replaced; it
 * is kept as <main tree>/.design-harness/design-harness.v1.json, and what of it the
 * settings file does not hold is listed with the record it belongs in.
 *
 * Exit codes: 0 written (or printed, with --dry-run) · 1 nothing to detect, or the
 * result is invalid · 2 used wrongly.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';

import { checkSettings, loadPreset, loadSchema, PLUGIN_ROOT, presetNames, relPath, surfaceLayout, validateSettings, versionProblem } from './config.mjs';
import { DEFAULTS, frameworkOf, RECORD_GROUPS, RECORD_PATH_KEYS, RECORDS, SETTINGS_VERSION } from './defaults.mjs';
import { HarnessError, UsageError } from './errors.mjs';
import { projectContext } from './projectRoot.mjs';

/** Folders the scan never enters. */
const SKIP = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'vendor', 'target', 'tmp', 'temp', 'public', 'static']);
const MAX_DEPTH = 4;

const SURFACE_KEYS = ['kind', 'root', 'records', 'recordPaths', 'start', 'url', 'urlCommand', 'language', 'checks', 'signIn'];

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

function readText(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
}

const isDir = (p) => {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
};

const isFile = (p) => {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
};

/** `rel` is `dir` or lies under it (both relative to the project root, '.' the root). */
export function within(rel, dir) {
  return dir === '.' || rel === dir || rel.startsWith(`${dir}/`);
}

/**
 * The project's package folders with a web framework and its record folders
 * (holding PRODUCT.md or DESIGN.md), each relative to the project root.
 */
export function scanProject(projectRoot) {
  const packages = [];
  const recordDirs = [];
  const walk = (abs, depth) => {
    let entries;
    try {
      entries = readdirSync(abs, { withFileTypes: true });
    } catch {
      return;
    }
    const names = new Set(entries.filter((e) => e.isFile()).map((e) => e.name));
    const rel = relPath(projectRoot, abs);
    if (names.has('package.json')) {
      const pkg = readJson(join(abs, 'package.json'));
      const framework = frameworkOf(pkg);
      if (framework) packages.push({ dir: rel, pkg, framework });
    }
    if (names.has('PRODUCT.md') || names.has('DESIGN.md')) recordDirs.push(rel);
    if (depth >= MAX_DEPTH) return;
    for (const e of entries) {
      if (!e.isDirectory() || e.name.startsWith('.') || SKIP.has(e.name)) continue;
      walk(join(abs, e.name), depth + 1);
    }
  };
  walk(projectRoot, 0);
  return { packages, recordDirs };
}

/** The kind a surface's records describe, with the reason. */
export function detectKind(recordsAbs) {
  if (recordsAbs && isFile(join(recordsAbs, 'IDENTITY.md'))) return { value: 'site', from: 'IDENTITY.md in the records folder: a marketing site' };
  const product = recordsAbs ? readText(join(recordsAbs, 'PRODUCT.md')) : null;
  if (product) {
    const visitor = /\bvisitors?\b/i.test(product);
    const path = product.match(/\b(free trial|trial|sign[- ]?up|book a demo|demo|purchase|buy|pricing|conversion|convert)\b/i);
    if (visitor && path) return { value: 'site', from: `PRODUCT.md names a visitor and a conversion path („${path[1]}"): a marketing site` };
    return { value: 'ui', from: 'no IDENTITY.md, and PRODUCT.md names no visitor with a conversion path' };
  }
  return { value: 'ui', from: 'no IDENTITY.md and no PRODUCT.md' };
}

/**
 * Whether a records folder is a README's: its PRODUCT.md has a heading, at level 2 or
 * 3, that opens with `defaults.readme.readerSection` („Who reads the README").
 */
export function isReadmeRecords(recordsAbs) {
  const product = recordsAbs ? readText(join(recordsAbs, 'PRODUCT.md')) : null;
  if (!product) return false;
  const want = DEFAULTS.readme.readerSection.toLowerCase();
  return product.split('\n').some((l) => /^#{2,3}\s/.test(l) && l.replace(/^#{2,3}\s+/, '').toLowerCase().startsWith(want));
}

/** Whether a folder holds the README file (`defaults.readme.file`, its case ignored). */
export function hasReadme(dirAbs) {
  try {
    return readdirSync(dirAbs, { withFileTypes: true }).some((e) => e.isFile() && e.name.toLowerCase() === DEFAULTS.readme.file.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * The root of a README's surface: the nearest folder, from its records folder up to the
 * project root, that holds the README file; the project root where none does.
 */
export function readmeRoot(projectRoot, recordsRel) {
  for (let dir = resolve(projectRoot, recordsRel); !relative(projectRoot, dir).startsWith('..'); dir = dirname(dir)) {
    if (hasReadme(dir)) return relPath(projectRoot, dir);
    if (dir === projectRoot || dirname(dir) === dir) break;
  }
  return '.';
}

/** The package manager of a folder: the first lockfile found from it up to the project root. */
export function packageManager(projectRoot, dirAbs) {
  for (let dir = dirAbs; !relative(projectRoot, dir).startsWith('..'); dir = dirname(dir)) {
    if (isFile(join(dir, 'pnpm-lock.yaml'))) return 'pnpm';
    if (isFile(join(dir, 'yarn.lock'))) return 'yarn';
    if (isFile(join(dir, 'bun.lockb')) || isFile(join(dir, 'bun.lock'))) return 'bun';
    if (isFile(join(dir, 'package-lock.json'))) return 'npm';
    if (dir === projectRoot || dirname(dir) === dir) break;
  }
  return 'npm';
}

/** The command that runs `script` of the package at `dirRel`, from the project root. */
export function scriptCommand(manager, dirRel, script, extra = '') {
  const at = dirRel === '.' ? '' : dirRel;
  const tail = extra ? ` ${extra}` : '';
  if (manager === 'pnpm') return `pnpm${at ? ` --dir ${at}` : ''} run ${script}${tail}`;
  if (manager === 'yarn') return `yarn${at ? ` --cwd ${at}` : ''} ${script}${tail}`;
  if (manager === 'bun') return `bun${at ? ` --cwd ${at}` : ''} run ${script}${tail}`;
  if (script === 'test' && !extra) return `npm${at ? ` --prefix ${at}` : ''} test`;
  return `npm${at ? ` --prefix ${at}` : ''} run ${script}${extra ? ` -- ${extra}` : ''}`;
}

/** The `lang` of a page's <html> element in `text`, lower case and without its region, or null. */
export function htmlLang(text) {
  if (typeof text !== 'string') return null;
  const m = text.match(/<html\b[^>]*?\blang\s*=\s*["']([A-Za-z]{2,3})(?:[-_][A-Za-z0-9]+)*["']/i) ?? text.match(/htmlAttrs\s*:\s*\{[^}]*?\blang\s*:\s*["']([A-Za-z]{2,3})(?:[-_][A-Za-z0-9]+)*["']/);
  return m ? m[1].toLowerCase() : null;
}

const BUILT_PAGES = ['dist/index.html', 'build/index.html', 'out/index.html', '.output/public/index.html', 'build/client/index.html'];
const SOURCE_EXT = /\.(html|astro|tsx|jsx|vue|svelte|ts|js|mjs)$/;

function sourceFiles(rootAbs, limit = 400) {
  const out = [];
  for (const top of ['index.html', 'nuxt.config.ts', 'nuxt.config.js', 'app.vue']) if (isFile(join(rootAbs, top))) out.push(join(rootAbs, top));
  const walk = (abs, depth) => {
    if (out.length >= limit) return;
    let entries;
    try {
      entries = readdirSync(abs, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (out.length >= limit) return;
      const p = join(abs, e.name);
      if (e.isDirectory() && !e.name.startsWith('.') && !SKIP.has(e.name) && depth < 6) walk(p, depth + 1);
      else if (e.isFile() && SOURCE_EXT.test(e.name)) out.push(p);
    }
  };
  for (const dir of ['src', 'app', 'pages', 'layouts']) if (isDir(join(rootAbs, dir))) walk(join(rootAbs, dir), 1);
  return out;
}

/** The language of the records' text by the presets' common words, or null when unclear. */
export function recordsLanguage(text, presets) {
  if (typeof text !== 'string' || !text.trim()) return null;
  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  const scores = presets
    .map((p) => {
      const common = new Set(p.commonWords ?? []);
      return { code: p.code, name: p.name, hits: words.filter((w) => common.has(w)).length };
    })
    .sort((a, b) => b.hits - a.hits);
  const [best, next] = scores;
  if (!best || best.hits < 5 || (next && best.hits < 2 * next.hits)) return null;
  return best;
}

/** The surface's language: a built page's <html lang>, a source page's, the records', else null. */
export function detectLanguage(projectRoot, rootAbs, recordsAbs, presets) {
  for (const page of BUILT_PAGES) {
    const lang = htmlLang(readText(join(rootAbs, page)));
    if (lang) return { value: lang, from: `<html lang="${lang}"> in the built page ${relPath(projectRoot, join(rootAbs, page))}` };
  }
  for (const file of sourceFiles(rootAbs)) {
    const lang = htmlLang(readText(file));
    if (lang) return { value: lang, from: `<html lang="${lang}"> in ${relPath(projectRoot, file)}` };
  }
  if (recordsAbs) {
    const text = ['PRODUCT.md', 'DESIGN.md'].map((f) => readText(join(recordsAbs, f)) ?? '').join('\n');
    const found = recordsLanguage(text, presets);
    if (found) return { value: found.code, from: `the records read as ${found.name} (PRODUCT.md, DESIGN.md)` };
  }
  return { value: null, from: 'no <html lang> in a built or source page, and the records’ language is unclear' };
}

const fold = (s) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[-_\s]/g, '');

const NOT_A_SEGMENT = new Set(['+page', 'page', 'index', 'route', 'layout', '+layout', '_index']);

/** The route path of a page file or folder `relParts` (under the routes folder), up to the part that matched. */
function routeSegments(relParts) {
  const out = [];
  relParts.forEach((part, i) => {
    let name = part;
    if (i === relParts.length - 1) name = name.replace(/\.[^.]+$/, '');
    for (const piece of name.split('.')) {
      if (!piece || /^\(.*\)$/.test(piece) || NOT_A_SEGMENT.has(piece.toLowerCase())) continue;
      out.push(piece.replace(/^[_$]+/, ''));
    }
  });
  return out.filter(Boolean);
}

/**
 * The sign-in page of a surface: a route named login or signin (or one of the
 * language presets' sign-in words) in its routes folder, else a route literal of
 * that name in its source (`path: '/login'`), else null.
 */
export function detectSignIn(projectRoot, rootAbs, pagesAbs, words) {
  const want = new Set(['login', 'signin', ...words].map(fold));
  const matches = (seg) => want.has(fold(seg));
  if (pagesAbs && isDir(pagesAbs) && pagesAbs !== rootAbs) {
    const found = [];
    const walk = (abs, parts, depth) => {
      let entries;
      try {
        entries = readdirSync(abs, { withFileTypes: true });
      } catch {
        return;
      }
      for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
        const next = [...parts, e.name];
        const segs = routeSegments(next);
        if (segs.length && matches(segs.at(-1))) found.push({ path: `/${segs.join('/')}`, file: join(abs, e.name) });
        if (e.isDirectory() && depth < 5 && !e.name.startsWith('.')) walk(join(abs, e.name), next, depth + 1);
      }
    };
    walk(pagesAbs, [], 0);
    if (found.length) {
      found.sort((a, b) => a.path.length - b.path.length);
      return { value: found[0].path, from: `the route ${relPath(projectRoot, found[0].file)}` };
    }
  }
  for (const file of sourceFiles(rootAbs)) {
    const text = readText(file) ?? '';
    for (const m of text.matchAll(/\b(?:path|href|to)\s*[:=]\s*\{?\s*["'`](\/[\p{L}0-9/_-]*)["'`]/gu)) {
      const segs = m[1].split('/').filter(Boolean);
      if (segs.length && matches(segs.at(-1))) return { value: m[1], from: `the route ${m[1]} in ${relPath(projectRoot, file)}` };
    }
  }
  return { value: null, from: 'no route named login or signin, nor by the language’s sign-in words' };
}

/** The 1.0.0 profile's record keys, as recordPaths candidates (record name → path). */
export function legacyRecordPaths(v1) {
  if (!v1 || typeof v1 !== 'object') return {};
  const out = {};
  const put = (name, value) => {
    if (typeof value === 'string' && value) out[name] = value.replace(/^\.\//, '').replace(/\/+$/, '');
  };
  put('facts', v1.product?.factsFile);
  put('personas', v1.audience?.personasFile);
  put('voice', v1.audience?.voiceFile);
  put('reader', v1.audience?.readerFile);
  put('calibration', v1.calibration?.dir);
  put('copyExamples', v1.copy?.examplesDir);
  put('imageStyles', v1.images?.stylesDir);
  return out;
}

/** Where 1.0.0's site-init put the records it wrote outside a surface's folder. */
export const ONE_ZERO_PLACES = {
  facts: ['docs/product-facts.md'],
  audience: ['docs/design/audience'],
  calibration: ['docs/design/site-calibration', 'docs/design/calibration'],
  copyExamples: ['docs/design/copy-examples'],
  imageStyles: ['docs/design/image-styles'],
};

/**
 * The recordPaths of a surface: for each record not in the layout under its
 * records folder, the place it is found instead — the previous file's record keys
 * first, then where 1.0.0 put it. Three audience records in one folder under their
 * layout names become one `audience` entry.
 */
export function detectRecordPaths(projectRoot, recordsRel, candidates = {}, candidatesFrom = 'the current file', kind = null) {
  const recordsAbs = resolve(projectRoot, recordsRel);
  const out = {};
  const from = {};
  // A record limited to other kinds is never looked for (a README has no facts or gallery).
  const forKind = (name) => !kind || !RECORDS[name].kinds || RECORDS[name].kinds.includes(kind);
  const exists = (rel, want) => (want === 'dir' ? isDir(resolve(projectRoot, rel)) : isFile(resolve(projectRoot, rel)));
  const inLayout = (name) => (RECORDS[name].want === 'dir' ? isDir : isFile)(join(recordsAbs, RECORDS[name].path));

  // The audience folder: when none of its records is in the layout, and they are found together elsewhere.
  const group = RECORD_GROUPS.audience;
  if (group.records.some(forKind) && !group.records.some(inLayout)) {
    const folders = [];
    for (const name of group.records) if (candidates[name]) folders.push(dirname(candidates[name]));
    const sameNames = group.records.every((n) => !candidates[n] || basename(candidates[n]) === basename(RECORDS[n].path));
    const fromKeys = folders.length && folders.every((f) => f === folders[0]) && sameNames ? folders[0] : null;
    const folder = [fromKeys, ...ONE_ZERO_PLACES.audience].find((f) => f && isDir(resolve(projectRoot, f)) && group.records.some((n) => isFile(join(resolve(projectRoot, f), basename(RECORDS[n].path)))));
    if (folder && relPath(projectRoot, resolve(projectRoot, folder)) !== relPath(projectRoot, join(recordsAbs, group.folder))) {
      out.audience = folder;
      from.audience = folder === fromKeys ? candidatesFrom : 'where 1.0.0 put it';
    }
  }
  for (const [name, rec] of Object.entries(RECORDS)) {
    if (!forKind(name)) continue;
    if (rec.group && out[rec.group]) continue;
    if (inLayout(name)) continue;
    const options = [candidates[name], ...(ONE_ZERO_PLACES[name] ?? [])].filter(Boolean);
    const hit = options.find((rel) => exists(rel, rec.want));
    if (hit && resolve(projectRoot, hit) !== join(recordsAbs, rec.path)) {
      out[name] = hit;
      from[name] = hit === candidates[name] ? candidatesFrom : 'where 1.0.0 put it';
    }
  }
  return { value: out, from };
}

/** What a version-1 file holds that the settings file does not, each with where it belongs now. */
export function notCarriedOver(v1, { surfaceRecords = {} } = {}) {
  if (!v1 || typeof v1 !== 'object') return [];
  const lines = [];
  const productOf = (name) => `${surfaceRecords[name] ?? '<records>'}/PRODUCT.md`;
  const first = Object.keys(v1.surfaces ?? {})[0];
  const sites = v1.craftBar?.sites;
  if (Array.isArray(sites) && sites.length) {
    lines.push(`craftBar.sites (${sites.join(', ')}) → ${productOf(first)} → „The craft bar", one URL per bullet, with the owner's reason where they gave one`);
  }
  if (typeof v1.product?.oneParagraph === 'string') {
    lines.push('product.oneParagraph → the product facts → „In one paragraph" (where it differs), and product.name → the facts\' title „# What <name> does"');
  }
  for (const [name, s] of Object.entries(v1.surfaces ?? {})) {
    if (s?.records?.siteRules) lines.push(`surfaces.${name}.records.siteRules (${s.records.siteRules}) → ${productOf(name)} → „Design-run instructions", one heading per step`);
    if (s?.walks) lines.push(`surfaces.${name}.walks (${s.walks}) → dropped: the plugin's own walker finds the forms and flows`);
    if (s?.login) lines.push(`surfaces.${name}.login (${s.login}) → dropped: \`design-harness login ${name}\` signs in once and keeps the browser state`);
    if (Array.isArray(s?.viewports?.owner) && s.viewports.owner.length) lines.push(`surfaces.${name}.viewports.owner (${s.viewports.owner.join(', ')}) → dropped: the plugin's viewports are defaults`);
    if (s?.canvasHex) lines.push(`surfaces.${name}.canvasHex (${s.canvasHex}) → DESIGN.md's frontmatter colour \`canvas\` (where it is not there)`);
    if (s?.devServer?.env && Object.keys(s.devServer.env).length) lines.push(`surfaces.${name}.devServer.env → dropped: put the variables in the start command`);
    if (Array.isArray(s?.inboundSources) && s.inboundSources.length) lines.push(`surfaces.${name}.inboundSources → ${productOf(name)} → „Design-run instructions"`);
  }
  for (const [hook, value] of Object.entries(v1.hooks ?? {})) {
    if (value !== null && value !== undefined && !(hook === 'isolation' && value === 'worktree')) {
      lines.push(`hooks.${hook} (${JSON.stringify(value)}) → dropped: the plugin's built-in behaviour replaces it (docs/settings.md → „What 1.0.0's extension points became")`);
    }
  }
  if (v1.pictures?.appCapture) lines.push('pictures.appCapture → dropped: pictures of the product are captured from a ui surface with a saved sign-in');
  for (const [mode, m] of Object.entries(v1.copy?.modes ?? {})) {
    if (mode !== 'site' && m) lines.push(`copy.modes.${mode} → dropped: \`design-harness evaluate-copy\` takes --context, --rules-file and --rules-section`);
  }
  if (v1.product?.facts?.countsCommand) lines.push('product.facts.countsCommand → dropped: no run starts a project command');
  return lines;
}

function surfaceName(rootRel, kind, taken, previousByRoot) {
  const prev = previousByRoot[rootRel];
  let name = prev && !taken.has(prev) ? prev : null;
  if (!name) {
    const base = rootRel === '.' ? (kind === 'site' ? 'web' : 'app') : basename(rootRel);
    name =
      base
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^[^a-z]+|-+$/g, '') || (kind === 'site' ? 'web' : 'app');
  }
  let unique = name;
  for (let i = 2; taken.has(unique); i++) unique = `${name}-${i}`;
  taken.add(unique);
  return unique;
}

const normRoot = (r) => (typeof r === 'string' ? r.replace(/^\.\//, '').replace(/\/+$/, '') || '.' : null);

/**
 * Detects the project's surfaces. `previous` is the current settings file's
 * content (any version) or null. Returns { surfaces: [{ name, settings, from }] }
 * where `from` says, per key, where the value came from.
 */
export async function detectSurfaces(projectRoot, { previous = null, pluginRoot = PLUGIN_ROOT } = {}) {
  const presets = await Promise.all(presetNames('languages', pluginRoot).map((n) => loadPreset('languages', n, pluginRoot)));
  const isV2 = previous && versionProblem(previous) === null;
  const v1 = previous && !isV2 ? previous : null;
  const scanned = scanProject(projectRoot);
  const { packages } = scanned;
  // A README's records folder is a surface of its own, never another surface's records.
  const readmeDirs = scanned.recordDirs.filter((d) => isReadmeRecords(resolve(projectRoot, d)));
  const recordDirs = scanned.recordDirs.filter((d) => !readmeDirs.includes(d));

  // Surfaces: the framework packages; the root only when it alone is one or it has a dev script.
  let roots = packages.map((p) => p.dir);
  if (roots.includes('.') && roots.length > 1 && !packages.find((p) => p.dir === '.').pkg?.scripts?.dev) roots = roots.filter((r) => r !== '.');
  const records = {};
  for (const root of roots) {
    const inside = recordDirs.filter((d) => within(d, root) && !roots.some((other) => other !== root && within(other, root) && within(d, other)));
    inside.sort((a, b) => Number(!isFile(join(projectRoot, a, 'PRODUCT.md'))) - Number(!isFile(join(projectRoot, b, 'PRODUCT.md'))) || a.split('/').length - b.split('/').length);
    if (inside.length) records[root] = inside[0];
  }
  for (const dir of recordDirs) {
    if (Object.values(records).includes(dir)) continue;
    // Records inside a surface's root are that surface's — unless they hold a PRODUCT.md
    // of their own while that surface's records are another folder: a second product the
    // repository serves with no framework package of its own (a worker, a generated
    // site), which is a surface of its own.
    const owner = roots.filter((r) => within(dir, r)).sort((a, b) => b.split('/').length - a.split('/').length)[0];
    if (owner !== undefined) {
      const secondProduct = records[owner] && records[owner] !== dir && isFile(join(projectRoot, dir, 'PRODUCT.md'));
      if (secondProduct && !roots.includes(dir)) {
        roots.push(dir);
        records[dir] = dir;
      }
      continue;
    }
    // Records outside every surface belong to the project's one surface where it has
    // none of its own; otherwise they are a surface of their own.
    const lone = roots.length === 1 && !records[roots[0]] && within(roots[0], dir);
    if (lone) records[roots[0]] = dir;
    else {
      roots.push(dir);
      records[dir] = dir;
    }
  }

  const previousByRoot = {};
  // A README shares its root with the project's other surfaces: it is named by its records (detectReadme).
  for (const [n, s] of Object.entries(previous?.surfaces ?? {})) if (s && s.kind !== 'readme' && normRoot(s.root)) previousByRoot[normRoot(s.root)] = n;
  const taken = new Set();
  const out = [];
  for (const root of roots) {
    const rootAbs = resolve(projectRoot, root);
    const recordsRel = records[root] ?? root;
    const recordsAbs = resolve(projectRoot, recordsRel);
    const pkgEntry = packages.find((p) => p.dir === root);
    const pkg = pkgEntry?.pkg ?? readJson(join(rootAbs, 'package.json'));
    const from = {};
    const kind = detectKind(records[root] ? recordsAbs : null);
    from.kind = kind.from;
    from.root = pkgEntry ? `package.json with ${pkgEntry.framework.name}` : 'a records folder with no web framework';
    from.records = records[root]
      ? ['PRODUCT.md', 'DESIGN.md', 'IDENTITY.md'].filter((f) => isFile(join(recordsAbs, f))).join(', ') + ` in ${recordsRel === '.' ? 'the project root' : `${recordsRel}/`}`
      : 'no PRODUCT.md or DESIGN.md found: the layout starts at the root';
    const manager = packageManager(projectRoot, rootAbs);
    const scripts = pkg?.scripts ?? {};
    const start = scripts.dev ? scriptCommand(manager, root, 'dev', '--port {port}') : null;
    from.start = scripts.dev ? `the dev script (${manager})` : 'no dev script: the surface has no server of its own';
    from.url = 'the plugin default';
    const checks = DEFAULTS.checkScripts.filter((s) => s in scripts).map((s) => scriptCommand(manager, root, s));
    from.checks = checks.length ? `package.json scripts: ${DEFAULTS.checkScripts.filter((s) => s in scripts).join(', ')}` : 'no check, typecheck, lint, test or build script';
    const language = detectLanguage(projectRoot, rootAbs, records[root] ? recordsAbs : null, presets);
    if (!language.value && typeof v1?.language === 'string') {
      language.value = v1.language;
      language.from = 'the version-1 file’s language';
    }
    from.language = language.from;
    let signIn = { value: null, from: 'a marketing site signs no one in' };
    if (kind.value === 'ui') {
      const preset = presets.find((p) => p.code === language.value);
      const words = (preset ? [preset] : presets).flatMap((p) => p.signInWords ?? []);
      signIn = detectSignIn(projectRoot, rootAbs, surfaceLayout(projectRoot, rootAbs).pagesDir, words);
    }
    from.signIn = signIn.from;
    const v1Surface = v1 ? Object.values(v1.surfaces ?? {}).find((s) => normRoot(s?.root) === root) : null;
    const urlCommand = v1Surface?.devServer?.urlCommand ?? null;
    from.urlCommand = urlCommand ? 'the version-1 file' : 'none: the URL is `url` with its placeholders filled';
    const paths = detectRecordPaths(projectRoot, recordsRel, legacyRecordPaths(v1), 'the version-1 file’s record keys');
    from.recordPaths = Object.keys(paths.value).length
      ? Object.entries(paths.from)
          .map(([k, f]) => `${k} from ${f}`)
          .join('; ')
      : 'every record in the layout (or not written yet)';
    const settings = {
      kind: kind.value,
      root,
      records: recordsRel,
      recordPaths: paths.value,
      start,
      url: DEFAULTS.url,
      urlCommand,
      language: language.value,
      checks,
      signIn: signIn.value,
    };
    // What the detection could not settle, for the owner to answer (docs/settings.md →
    // „Writing the settings"): everything else is written without a question.
    let unsure = [];
    if (!records[root]) unsure.push('kind');
    if (!language.value) unsure.push('language');
    if (kind.value === 'ui' && !signIn.value) unsure.push('signIn');
    if (!start && pkg) unsure.push('start');
    const name = surfaceName(root, kind.value, taken, previousByRoot);
    if (isV2 && previous.surfaces[name] && previous.surfaces[name].kind !== 'readme' && normRoot(previous.surfaces[name].root) === root) {
      // A value the current file holds was the owner's to correct, and stands.
      const prev = previous.surfaces[name];
      keepPrevious(settings, from, prev, projectRoot);
      unsure = unsure.filter((k) => !(k in prev));
    }
    out.push({ name, settings, from, unsure });
  }
  for (const recordsRel of readmeDirs) out.push(detectReadme(projectRoot, recordsRel, { previous: isV2 ? previous : null, presets, taken }));
  // The current file's order first, then sites, other web surfaces and READMEs, then by folder.
  const order = Object.keys(previous?.surfaces ?? {});
  const rank = (x) => (order.includes(x.name) ? order.indexOf(x.name) : order.length + ['site', 'ui', 'readme'].indexOf(x.settings.kind));
  out.sort((a, b) => rank(a) - rank(b) || a.settings.root.localeCompare(b.settings.root));
  return { surfaces: out };
}

/**
 * A README's surface (kind `readme`), from its records folder: its root the folder of
 * the README file, no server and no checks of its own (a run shows the README as GitHub
 * does, with `design-harness md-preview`), and its language the records'.
 */
function detectReadme(projectRoot, recordsRel, { previous, presets, taken }) {
  const recordsAbs = resolve(projectRoot, recordsRel);
  const root = readmeRoot(projectRoot, recordsRel);
  const from = {
    kind: `PRODUCT.md has „${DEFAULTS.readme.readerSection}": the repository's README`,
    root: hasReadme(resolve(projectRoot, root)) ? `the folder of ${DEFAULTS.readme.file} nearest the records` : `no ${DEFAULTS.readme.file} above the records: the project root`,
    records: `PRODUCT.md in ${recordsRel}/`,
    start: 'a README has no server of its own',
    url: 'the plugin default',
    urlCommand: 'none: a README has no server of its own',
    checks: 'a README has no checks of its own',
    signIn: 'a README signs no one in',
  };
  const found = recordsLanguage(['PRODUCT.md', 'DESIGN.md'].map((f) => readText(join(recordsAbs, f)) ?? '').join('\n'), presets);
  from.language = found ? `the records read as ${found.name} (PRODUCT.md, DESIGN.md)` : 'the records’ language is unclear';
  const paths = detectRecordPaths(projectRoot, recordsRel, {}, 'the current file', 'readme');
  from.recordPaths = Object.keys(paths.value).length
    ? Object.entries(paths.from)
        .map(([k, f]) => `${k} from ${f}`)
        .join('; ')
    : 'every record in the layout (or not written yet)';
  const settings = {
    kind: 'readme',
    root,
    records: recordsRel,
    recordPaths: paths.value,
    start: null,
    url: DEFAULTS.url,
    urlCommand: null,
    language: found?.code ?? null,
    checks: [],
    signIn: null,
  };
  let unsure = found ? [] : ['language'];
  const prevEntry = Object.entries(previous?.surfaces ?? {}).find(([n, s]) => s?.kind === 'readme' && normRoot(s.records) === recordsRel && !taken.has(n));
  let name = prevEntry?.[0];
  if (!name) {
    name = 'readme';
    for (let i = 2; taken.has(name); i++) name = `readme-${i}`;
  }
  taken.add(name);
  if (prevEntry) {
    keepPrevious(settings, from, prevEntry[1], projectRoot);
    unsure = unsure.filter((k) => !(k in prevEntry[1]));
  }
  return { name, settings, from, unsure };
}

/**
 * A surface the current (version-2) file already has keeps every value of it that
 * still holds (the owner's corrections survive a second setup); only a folder or a
 * record path that is gone is detected again.
 */
function keepPrevious(settings, from, prev, projectRoot) {
  const keep = (key) => {
    const detected = settings[key];
    settings[key] = structuredClone(prev[key]);
    if (JSON.stringify(detected) !== JSON.stringify(prev[key])) from[key] = `kept from the current file (detected: ${show(detected)})`;
  };
  for (const key of ['kind', 'start', 'url', 'urlCommand', 'language', 'checks', 'signIn']) {
    if (key in prev && !(key === 'signIn' && prev.kind !== 'ui')) keep(key);
  }
  if (typeof prev.records === 'string' && isDir(resolve(projectRoot, prev.records))) keep('records');
  if (prev.recordPaths && typeof prev.recordPaths === 'object') {
    const still = Object.fromEntries(Object.entries(prev.recordPaths).filter(([, p]) => typeof p === 'string' && existsSync(resolve(projectRoot, p))));
    const merged = { ...settings.recordPaths, ...still };
    const added = Object.keys(still).filter((k) => settings.recordPaths[k] !== still[k]);
    settings.recordPaths = merged;
    if (added.length) from.recordPaths = `${from.recordPaths}; kept from the current file: ${added.join(', ')}`;
  }
}

/** A `key=value` correction's value: JSON where it parses as JSON (arrays, null, quoted strings), else the text. */
export function parseValue(text) {
  const t = text.trim();
  if (/^(\[|\{|"|null$|true$|false$|-?\d)/.test(t)) {
    try {
      return JSON.parse(t);
    } catch {
      // not JSON: the text itself
    }
  }
  return t;
}

/** Applies `key=value` to a surface's settings (`recordPaths.<name>` sets one record path; an empty value removes it). */
export function applyCorrection(settings, key, value) {
  if (key.startsWith('recordPaths.')) {
    const rec = key.slice('recordPaths.'.length);
    if (!RECORD_PATH_KEYS.includes(rec)) throw new UsageError(`recordPaths takes ${RECORD_PATH_KEYS.join(', ')} (got "${rec}")`);
    const next = { ...settings.recordPaths };
    if (value === null || value === '') delete next[rec];
    else next[rec] = String(value);
    settings.recordPaths = next;
    return;
  }
  if (!SURFACE_KEYS.includes(key)) throw new UsageError(`"${key}" is no key of a surface (${SURFACE_KEYS.join(', ')}, recordPaths.<record>)`);
  settings[key] = key === 'checks' && typeof value === 'string' ? (value ? [value] : []) : value;
}

/** Parses setup's arguments. */
export function parseSetupArgs(args) {
  const opts = { yes: false, dryRun: false, json: false, help: false, set: [], drop: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    const [flag, inline] = a.startsWith('--') && a.includes('=') ? [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)] : [a, undefined];
    const value = () => {
      const v = inline ?? args[++i];
      if (v === undefined || v === '') throw new UsageError(`${flag} needs a value`);
      return v;
    };
    if (flag === '--help' || flag === '-h') opts.help = true;
    else if (flag === '--yes' || flag === '-y') opts.yes = true;
    else if (flag === '--dry-run') opts.dryRun = true;
    else if (flag === '--json') opts.json = true;
    else if (flag === '--surface') opts.surface = value();
    else if (flag === '--drop') opts.drop.push(value());
    else if (flag === '--set') {
      const v = value();
      const m = v.match(/^([a-z][a-z0-9-]*)\.([A-Za-z][A-Za-z.]*)=(.*)$/s);
      if (!m) throw new UsageError(`--set takes <surface>.<key>=<value> (got "${v}")`);
      opts.set.push({ surface: m[1], key: m[2], value: parseValue(m[3]) });
    } else throw new UsageError(`setup: unknown argument "${a}" (takes --surface <name>, --yes, --dry-run, --json, --set <surface>.<key>=<value>, --drop <surface>)`);
  }
  return opts;
}

/** The settings object of the surfaces, in the file's key order. */
export function settingsFile(surfaces) {
  const out = { version: SETTINGS_VERSION, surfaces: {} };
  for (const [name, s] of Object.entries(surfaces)) {
    out.surfaces[name] = Object.fromEntries(SURFACE_KEYS.map((k) => [k, s[k] ?? (k === 'recordPaths' ? {} : k === 'checks' ? [] : null)]));
  }
  return out;
}

/** Problems with one surface's settings: the schema's and the paths that must exist. */
export function surfaceProblems(name, settings, projectRoot, { schema, pluginRoot }) {
  const problems = [];
  if (settings.language === null || settings.language === undefined) {
    problems.push(`surfaces.${name}.language: not detected — answer language=<code> (known: ${presetNames('languages', pluginRoot).join(', ')})`);
  }
  const file = settingsFile({ [name]: { ...settings, language: settings.language ?? 'en' } });
  for (const e of validateSettings(file, { schema, pluginRoot })) problems.push(`${e.path}: ${e.message}`);
  if (typeof settings.root === 'string' && !isDir(resolve(projectRoot, settings.root))) problems.push(`surfaces.${name}.root: ${settings.root} is not a folder`);
  if (typeof settings.records === 'string' && !isDir(resolve(projectRoot, settings.records))) problems.push(`surfaces.${name}.records: ${settings.records} is not a folder`);
  for (const [k, p] of Object.entries(settings.recordPaths ?? {})) {
    if (typeof p === 'string' && !existsSync(resolve(projectRoot, p))) problems.push(`surfaces.${name}.recordPaths.${k}: ${p} does not exist`);
  }
  return problems;
}

const show = (v) => (v === null || v === undefined ? 'null' : typeof v === 'string' ? v : JSON.stringify(v));

/** The detection of one surface as lines: key, value, where it came from, and whether it is unsure. */
export function formatSurface(name, settings, from, unsure = []) {
  const lines = [`Surface "${name}":`];
  for (const k of SURFACE_KEYS) {
    let value = show(settings[k]);
    if (k === 'recordPaths') {
      const e = Object.entries(settings.recordPaths ?? {});
      value = e.length ? e.map(([r, p]) => `${r} → ${p}`).join(', ') : '{}';
    }
    if (k === 'checks') value = settings.checks?.length ? settings.checks.join(' · ') : '[]';
    lines.push(`  ${k.padEnd(11)} ${value}${from?.[k] ? `   (${from[k]})` : ''}${unsure.includes(k) ? '   — unsure: the owner is asked' : ''}`);
  }
  return lines;
}

function backupPath(stateDir) {
  let p = join(stateDir, 'design-harness.v1.json');
  for (let i = 2; existsSync(p); i++) p = join(stateDir, `design-harness.v1.${i}.json`);
  return p;
}

/**
 * Runs `design-harness setup`. `io`: { cwd, out, err, pluginRoot }.
 */
export async function runSetup(args, io) {
  const pluginRoot = io.pluginRoot ?? PLUGIN_ROOT;
  const opts = parseSetupArgs(args);
  if (opts.help) {
    io.out(setupUsage());
    return 0;
  }
  if (opts.yes === opts.dryRun) {
    throw new UsageError('setup takes one of --dry-run (print the detection) and --yes (write it); it asks no one: a skill asks the owner (docs/settings.md → „Writing the settings")');
  }
  const ctx = projectContext(io.cwd);
  const schema = loadSchema(pluginRoot);
  const previous = existsSync(ctx.settingsPath) ? readJson(ctx.settingsPath) : null;
  const previousState = !previous ? (existsSync(ctx.settingsPath) ? 'unreadable' : 'none') : versionProblem(previous) === null ? 'v2' : 'v1';
  const detection = await detectSurfaces(ctx.projectRoot, { previous, pluginRoot });
  let found = detection.surfaces;
  if (opts.surface !== undefined) {
    found = found.filter((s) => s.name === opts.surface);
    if (!found.length) {
      throw new HarnessError(`--surface ${opts.surface}: no such surface detected (detected: ${detection.surfaces.map((s) => s.name).join(', ') || 'none'})`);
    }
  }
  for (const name of opts.drop) if (!detection.surfaces.some((s) => s.name === name)) throw new UsageError(`--drop ${name}: no such surface detected`);
  found = found.filter((s) => !opts.drop.includes(s.name));
  for (const c of opts.set) {
    const s = found.find((x) => x.name === c.surface);
    if (!s) throw new UsageError(`--set ${c.surface}.${c.key}: no such surface detected (${found.map((x) => x.name).join(', ') || 'none'})`);
    applyCorrection(s.settings, c.key, c.value);
    s.from[c.key.split('.')[0]] = 'set on the command line';
    s.unsure = s.unsure.filter((k) => k !== c.key);
  }
  if (!found.length && !opts.surface) {
    throw new HarnessError(
      `no surface found in ${ctx.projectRoot}: no package.json with a web framework (${['astro', 'next', 'nuxt', '@sveltejs/kit', '@remix-run/*', 'vite'].join(', ')}) and no folder holding PRODUCT.md or DESIGN.md`,
    );
  }

  const keptOthers = previousState === 'v2' && opts.surface !== undefined ? Object.fromEntries(Object.entries(previous.surfaces).filter(([n]) => n !== opts.surface)) : {};
  const v1 = previousState === 'v1' ? previous : null;
  const notCarried = notCarriedOver(v1, { surfaceRecords: Object.fromEntries(found.map((s) => [s.name, s.settings.records])) });

  const text = !opts.json;
  if (text) {
    io.out(`design-harness setup: ${ctx.projectRoot}`);
    if (previousState === 'v1') io.out(`The settings file ${ctx.settingsPath} is version 1 (design-harness 1.x): it is replaced.`);
    else if (previousState === 'v2') io.out(`The settings file ${ctx.settingsPath} exists: what of it still holds is kept, the rest detected again.`);
    else if (previousState === 'unreadable') io.out(`The settings file ${ctx.settingsPath} is not valid JSON: it is replaced.`);
    io.out('');
  }

  const confirmed = [];
  for (const s of found) {
    if (text) io.out(formatSurface(s.name, s.settings, s.from, s.unsure).join('\n'));
    const problems = surfaceProblems(s.name, s.settings, ctx.projectRoot, { schema, pluginRoot });
    s.problems = problems;
    if (text && problems.length) io.out(problems.map((p) => `  to correct: ${p}`).join('\n'));
    if (text) io.out('');
    if (problems.length && !opts.dryRun) {
      throw new HarnessError(`surface "${s.name}" cannot be written as detected; nothing was written:`, { details: [...problems, `correct it with --set ${s.name}.<key>=<value>`] });
    }
    confirmed.push(s);
  }

  const surfaces = { ...keptOthers };
  for (const s of confirmed) surfaces[s.name] = s.settings;
  if (!Object.keys(surfaces).length) throw new HarnessError('every surface was left out; nothing was written');
  const file = settingsFile(surfaces);
  const content = `${JSON.stringify(file, null, 2)}\n`;

  let backup = null;
  if (!opts.dryRun) {
    if (previousState === 'v1' || previousState === 'unreadable') {
      mkdirSync(ctx.stateDir, { recursive: true });
      backup = backupPath(ctx.stateDir);
      writeFileSync(backup, readFileSync(ctx.settingsPath));
    }
    writeFileSync(ctx.settingsPath, content);
  }
  const excluded = opts.dryRun ? [] : excludeRunFolders(ctx.projectRoot);

  if (opts.json) {
    io.out(
      JSON.stringify(
        {
          projectRoot: ctx.projectRoot,
          settingsPath: ctx.settingsPath,
          previous: previousState,
          surfaces: Object.fromEntries(found.map((s) => [s.name, { settings: s.settings, from: s.from, unsure: s.unsure, problems: s.problems ?? [] }])),
          notCarriedOver: notCarried,
          written: !opts.dryRun,
          excluded,
          ...(backup ? { previousKeptAt: backup } : {}),
          file,
        },
        null,
        2,
      ),
    );
    return 0;
  }
  if (notCarried.length) {
    io.out('Not carried over from the version-1 file (the settings file holds none of it):');
    for (const line of notCarried) io.out(`  - ${line}`);
    io.out('');
  }
  if (backup) io.out(`The version-1 file is kept as ${backup}.`);
  io.out(opts.dryRun ? `Would write ${ctx.settingsPath} (--dry-run: nothing written):` : `Wrote ${ctx.settingsPath}:`);
  io.out(content.trimEnd());
  if (excluded.length) io.out(`git now ignores ${excluded.join(', ')} in this clone (added to its .git/info/exclude): design runs write them into the tree.`);
  if (!opts.dryRun) {
    const check = await checkSettings({ cwd: io.cwd, pluginRoot });
    for (const w of check.warnings) io.out(`warning: ${w}`);
  }
  return 0;
}

/**
 * The folders runs write into a tree that git must not track: the plugin's state
 * folder, Impeccable's run-state folder (`.impeccable/`, in a surface's root),
 * playwright-cli's (`.playwright-cli/`, in the folder a browser tool runs from) and
 * Claude Code's worktrees (`.claude/worktrees/`, where EnterWorktree makes a run's tree).
 */
export const UNTRACKED_FOLDERS = ['.design-harness/', '.impeccable/', '.playwright-cli/', '.claude/worktrees/'];

/**
 * Adds each of UNTRACKED_FOLDERS that git does not ignore yet to the repository's
 * own exclude file (`<git common dir>/info/exclude`: this clone and every worktree
 * of it, never a tracked file). Returns the patterns added.
 */
export function excludeRunFolders(projectRoot) {
  const git = (args) => execFileSync('git', args, { cwd: projectRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const ignored = (pattern) => {
    try {
      git(['check-ignore', '-q', '--no-index', `${pattern}probe`]);
      return true;
    } catch {
      return false;
    }
  };
  const missing = UNTRACKED_FOLDERS.filter((p) => !ignored(p));
  if (!missing.length) return [];
  const exclude = join(git(['rev-parse', '--path-format=absolute', '--git-common-dir']), 'info', 'exclude');
  mkdirSync(dirname(exclude), { recursive: true });
  const before = existsSync(exclude) ? readFileSync(exclude, 'utf8') : '';
  const lead = before && !before.endsWith('\n') ? '\n' : '';
  appendFileSync(exclude, `${lead}# design-harness: folders design runs write into a tree\n${missing.join('\n')}\n`);
  return missing;
}

/** The usage text: this file's header comment. */
export function setupUsage() {
  const src = readFileSync(new URL(import.meta.url), 'utf8');
  const head = src.slice(src.indexOf('/**') + 3, src.indexOf('*/'));
  return head
    .split('\n')
    .map((l) => l.replace(/^\s*\* ?/, ''))
    .join('\n')
    .trim();
}
