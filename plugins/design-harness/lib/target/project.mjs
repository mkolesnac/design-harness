/**
 * Where a product's records are: the project root a command run from `cwd` (and
 * an optional `--target`) works on, the repository or monorepo root above it,
 * the PRODUCT.md and DESIGN.md that apply, and a target's stable slug. Shared by
 * `design-harness context`, `concept-seed` and `critique-storage`.
 *
 * Derived from Impeccable 0.1.18 (github.com/pbakaus/impeccable, Apache-2.0):
 * crates/context/src/context.rs, target_slug.rs and target_args.rs, ported to
 * Node. The behaviour is the engine's, branch for branch, but that it reads no
 * Impeccable settings (`.impeccable/config.json`'s `projectRoots`, the
 * IMPECCABLE_CONTEXT_DIR variable) and no surface briefs.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir as osHomedir } from 'node:os';
import { basename, dirname, extname, isAbsolute, join, relative, resolve } from 'node:path';

import { parseEngineUrl } from './engineUrl.mjs';

export const PRODUCT_NAMES = ['PRODUCT.md', 'Product.md', 'product.md'];
export const DESIGN_NAMES = ['DESIGN.md', 'Design.md', 'design.md'];
export const FALLBACK_DIRS = ['.agents/context', 'docs'];
export const MONOREPO_MARKER_FILES = ['pnpm-workspace.yaml', 'turbo.json', 'nx.json', 'lerna.json'];
export const MONOREPO_FALLBACK_PROJECT_DIRS = ['apps', 'packages'];
export const WORKSPACE_DISCOVERY_IGNORED_DIRS = ['node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '.svelte-kit', '.turbo', '.cache', 'coverage', 'vendor', 'vendors'];
const VISUAL_SOURCE_DIRS = ['src', 'app', 'pages', 'components', 'site', 'public', 'styles'];
const STYLE_EXTENSIONS = ['.css', '.scss', '.sass', '.less', '.styl'];
const UI_EXTENSIONS = ['.html', '.htm', '.jsx', '.tsx', '.vue', '.svelte', '.astro'];
const VISUAL_SCAN_FILE_LIMIT = 250;
const VISUAL_SCAN_DEPTH_LIMIT = 4;

// ─── small helpers (the engine's util.rs) ─────────────────────────────────────

export const allContextNames = () => [...PRODUCT_NAMES, ...DESIGN_NAMES];
export const exists = (p) => existsSync(p);
/** The file as text, or null. */
export function safeRead(p) {
  try {
    return readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}
/** The file as JSON, or null. */
export function readJson(p) {
  const text = safeRead(p);
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
/** A folder's entries sorted by name; a symlink is neither a folder nor a file. */
export function readDirEntries(p) {
  let entries;
  try {
    entries = readdirSync(p, { withFileTypes: true });
  } catch {
    return null;
  }
  return entries
    .map((e) => ({ name: e.name, isDir: !e.isSymbolicLink() && e.isDirectory(), isFile: !e.isSymbolicLink() && e.isFile() }))
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}
/** `os.homedir()` the way Node computes it: $HOME first. */
export function homedir(env) {
  return env.HOME ? env.HOME : osHomedir();
}
export const jsTrim = (s) => s.trim();
/** Length in Unicode scalar values (Rust's `chars().count()`). */
export const charCount = (s) => [...s].length;
/** Whether a JSON value is truthy as JavaScript reads it. */
export function jsTruthy(v) {
  if (v === null || v === undefined) return false;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0 && !Number.isNaN(v);
  if (typeof v === 'string') return v !== '';
  return true;
}
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&');

// ─── --target ────────────────────────────────────────────────────────────────

export const TARGET_VALUE_MISSING = '--target requires a path value.';

/** `--target <path>` / `-t <path>` / `--target=<path>`; throws TARGET_VALUE_MISSING when strict. */
export function parseTargetPath(args, strict) {
  let target = null;
  for (let i = 0; i < args.length; ) {
    const arg = args[i];
    if (arg === '--target' || arg === '-t') {
      const next = args[i + 1];
      if (next !== undefined && next !== '' && !next.startsWith('-')) {
        target = next;
        i += 2;
        continue;
      }
      if (strict) throw new Error(TARGET_VALUE_MISSING);
      i += 1;
      continue;
    }
    if (arg.startsWith('--target=')) {
      const v = arg.slice('--target='.length);
      if (v !== '') {
        target = v;
        i += 1;
        continue;
      }
      if (strict) throw new Error(TARGET_VALUE_MISSING);
    }
    i += 1;
  }
  return target;
}

export function parseTargetOptions(args, strict) {
  const t = parseTargetPath(args, strict);
  return { targetPath: t ? t : null };
}

export const hasTargetOption = (o) => typeof o.targetPath === 'string' && o.targetPath.trim() !== '';

// ─── resolution ──────────────────────────────────────────────────────────────

export function firstExisting(dir, names) {
  for (const n of names) {
    const abs = join(dir, n);
    if (exists(abs)) return abs;
  }
  return null;
}

export const hasGitBoundary = (dir) => exists(join(dir, '.git'));

export function isPathInside(candidate, root) {
  const rel = relative(root, candidate);
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel);
}
export const isPathInsideOrEqual = (candidate, root) => resolve(candidate) === resolve(root) || isPathInside(candidate, root);

export function findGitBoundaryRoot(startDir, env) {
  let dir = resolve(startDir);
  const home = resolve(homedir(env));
  for (;;) {
    if (dir === home) return null;
    if (hasGitBoundary(dir)) return dir;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function resolveLocalContextDir(root) {
  const names = allContextNames();
  if (firstExisting(root, names)) return root;
  for (const rel of FALLBACK_DIRS) {
    const c = resolve(root, rel);
    if (firstExisting(c, names)) return c;
  }
  return null;
}


/** A target as given, made absolute; a bare workspace name that does not exist resolves to the one workspace of that name. */
export function resolveTargetPath(cwd, targetPath, env) {
  const abs = isAbsolute(targetPath) ? targetPath : resolve(cwd, targetPath);
  if (exists(abs)) return abs;
  return findUniqueBareTarget(cwd, targetPath, env) ?? abs;
}

function findUniqueBareTarget(cwd, targetPath, env) {
  const absCwd = resolve(cwd);
  const abs = isAbsolute(targetPath) ? targetPath : resolve(absCwd, targetPath);
  const rel = relative(absCwd, abs);
  if (rel === '' || rel.startsWith('..') || isAbsolute(rel)) return null;
  const segments = rel.split('/').filter(Boolean);
  if (segments.length !== 1) return null;
  const repoRoot = findMonorepoRoot(absCwd, env);
  if (!repoRoot) return null;
  const matches = discoverTargetCandidates(repoRoot, env).filter((c) => c.name === segments[0]);
  if (matches.length !== 1) return null;
  return resolve(repoRoot, matches[0].path);
}

function resolveTargetDir(cwd, options) {
  const tp = options.targetPath;
  if (tp === null || tp === undefined || tp.trim() === '') return cwd;
  const abs = isAbsolute(tp) ? tp : resolve(cwd, tp);
  try {
    return statSync(abs).isDirectory() ? abs : dirname(abs);
  } catch {
    return extname(abs) !== '' ? dirname(abs) : abs;
  }
}

function findMonorepoRoot(start, env) {
  let dir = resolve(start);
  const home = resolve(homedir(env));
  for (;;) {
    if (dir === home) return null;
    if (isMonorepoRoot(dir)) return dir;
    if (hasGitBoundary(dir)) return null;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function isMonorepoRoot(dir) {
  if (readProjectPatterns(dir).some((p) => !normalizeWorkspacePattern(p).startsWith('!'))) return true;
  if (!MONOREPO_MARKER_FILES.some((f) => exists(join(dir, f)))) return false;
  return hasFallbackWorkspaceChildren(dir);
}

function hasFallbackWorkspaceChildren(dir) {
  for (const name of MONOREPO_FALLBACK_PROJECT_DIRS) {
    const entries = readDirEntries(join(dir, name));
    if (entries && entries.some((e) => e.isDir && !isIgnoredWorkspaceDiscoveryDir(e.name))) return true;
  }
  return false;
}

export const isIgnoredWorkspaceDiscoveryDir = (name) => name.startsWith('.') || WORKSPACE_DISCOVERY_IGNORED_DIRS.includes(name);

/** The project a command works on: { targetDir, projectRoot, repoRoot, isMonorepo }. */
export function resolveProject(cwd, options, env) {
  const absCwd = resolve(cwd);
  const targetDir = resolveTargetDir(absCwd, options);
  const hasExplicitTarget = hasTargetOption(options) && targetDir !== absCwd;
  const targetGitRoot = hasExplicitTarget ? findGitBoundaryRoot(targetDir, env) : null;
  let repoRoot = findMonorepoRoot(targetDir, env);
  if (repoRoot === null && targetGitRoot !== null) {
    const cwdGitRoot = findGitBoundaryRoot(absCwd, env);
    if (targetGitRoot !== cwdGitRoot) {
      return { projectRoot: nearestTargetContextRoot(targetGitRoot, targetDir) ?? targetGitRoot, repoRoot: targetGitRoot, isMonorepo: false, targetDir };
    }
  }
  if (repoRoot === null && targetDir !== absCwd) {
    const cwdRoot = findMonorepoRoot(absCwd, env);
    if (cwdRoot !== null && isPathInside(targetDir, cwdRoot)) repoRoot = cwdRoot;
  }
  if (repoRoot === null) {
    const targetIsExternal = hasTargetOption(options) && targetDir !== absCwd && !isPathInside(targetDir, absCwd);
    if (targetIsExternal) {
      const targetRepoRoot = targetGitRoot ?? targetDir;
      return { projectRoot: nearestTargetContextRoot(targetRepoRoot, targetDir) ?? targetRepoRoot, repoRoot: targetRepoRoot, isMonorepo: false, targetDir };
    }
  }
  if (repoRoot === null) {
    return { projectRoot: nearestTargetContextRoot(absCwd, targetDir) ?? absCwd, repoRoot: absCwd, isMonorepo: false, targetDir };
  }
  return { projectRoot: resolveWorkspaceProjectRoot(repoRoot, targetDir) ?? repoRoot, repoRoot, isMonorepo: true, targetDir };
}

export const resolveProjectRoot = (cwd, options, env) => resolveProject(cwd, options, env).projectRoot;

/** The records' folder and files for a command: { contextDir, productPath, designPath, projectRoot, repoRoot, isMonorepo, targetDir } (paths absolute). */
export function resolveContext(cwd, options, env) {
  const absCwd = resolve(cwd);
  const project = resolveProject(absCwd, options, env);
  const projectContextDir = resolveLocalContextDir(project.projectRoot);
  const rootContextDir = project.repoRoot !== project.projectRoot ? resolveLocalContextDir(project.repoRoot) : null;
  const productPath = (projectContextDir && firstExisting(projectContextDir, PRODUCT_NAMES)) || (rootContextDir && firstExisting(rootContextDir, PRODUCT_NAMES)) || null;
  const designPath = (projectContextDir && firstExisting(projectContextDir, DESIGN_NAMES)) || (rootContextDir && firstExisting(rootContextDir, DESIGN_NAMES)) || null;
  const contextDir = productPath ? dirname(productPath) : designPath ? dirname(designPath) : project.projectRoot;
  return { contextDir, productPath, designPath, projectRoot: project.projectRoot, repoRoot: project.repoRoot, isMonorepo: project.isMonorepo, targetDir: project.targetDir };
}

/** Everything the context job reads: the records' text, the platform, whether the project already has a look. */
export function loadContext(cwd, options, env) {
  const resolved = resolveContext(cwd, options, env);
  const absCwd = resolve(cwd);
  const product = resolved.productPath ? safeRead(resolved.productPath) : null;
  const design = resolved.designPath ? safeRead(resolved.designPath) : null;
  return {
    hasProduct: product !== null && product !== '',
    product,
    productPath: resolved.productPath ? relative(absCwd, resolved.productPath) : null,
    hasDesign: design !== null && design !== '',
    design,
    designPath: resolved.designPath ? relative(absCwd, resolved.designPath) : null,
    contextDir: resolved.contextDir,
    hasVisualImplementation: hasVisualImplementation(resolved.projectRoot),
    platform: extractPlatform(product),
    projectRoot: resolved.projectRoot,
    repoRoot: resolved.repoRoot,
    isMonorepo: resolved.isMonorepo,
  };
}

// ─── monorepo workspaces ─────────────────────────────────────────────────────

/** The workspaces a monorepo root offers when a command names none: { projectRoot, repoRoot, targetCandidates, skippedNonUi } or null. */
export function resolveTargetSelection(cwd, options, env) {
  if (hasTargetOption(options)) return null;
  const project = resolveProject(cwd, { targetPath: null }, env);
  if (!project.isMonorepo || resolve(project.projectRoot) !== resolve(project.repoRoot)) return null;
  const { candidates, skippedNonUi } = discoverUiTargetCandidates(project.repoRoot, env);
  if (candidates.length === 0) return null;
  return { projectRoot: project.projectRoot, repoRoot: project.repoRoot, targetCandidates: candidates, skippedNonUi };
}

export function discoverTargetCandidates(repoRoot, env) {
  return discoverCandidateRoots(repoRoot).map((c) => buildTargetCandidate(repoRoot, c.rel, c.root, env));
}

function discoverUiTargetCandidates(repoRoot, env) {
  const all = discoverCandidateRoots(repoRoot);
  const kept = all.filter((c) => c.explicit || hasUiSignal(c.root));
  const [list, skippedNonUi] = kept.length === 0 ? [all, 0] : [kept, all.length - kept.length];
  return { candidates: list.map((c) => buildTargetCandidate(repoRoot, c.rel, c.root, env)), skippedNonUi };
}

function discoverCandidateRoots(repoRoot) {
  const order = [];
  const roots = new Map();
  const set = (rel, root, explicit) => {
    const prev = roots.get(rel);
    if (!prev) order.push(rel);
    roots.set(rel, { root, explicit: explicit || (prev ? prev.explicit : false) });
  };
  const groups = readProjectPatternGroups(repoRoot);
  groups.forEach((patterns, gi) => {
    for (const pattern of patterns) for (const root of discoverRootsForPattern(repoRoot, pattern)) set(relative(repoRoot, root), root, gi === 0);
  });
  if (MONOREPO_MARKER_FILES.some((f) => exists(join(repoRoot, f)))) {
    for (const name of MONOREPO_FALLBACK_PROJECT_DIRS) {
      const base = join(repoRoot, name);
      const entries = readDirEntries(base);
      if (!entries) continue;
      for (const e of entries) {
        if (!e.isDir || isIgnoredWorkspaceDiscoveryDir(e.name)) continue;
        const root = join(base, e.name);
        set(relative(repoRoot, root), root, false);
      }
    }
  }
  return order
    .filter((rel) => rel !== '' && !rel.startsWith('..'))
    .filter((rel) => isSelectableCandidate(repoRoot, rel, groups))
    .map((rel) => ({ rel, ...roots.get(rel) }))
    .sort((a, b) => localeCompare(a.rel, b.rel));
}

function buildTargetCandidate(repoRoot, rel, root, env) {
  const targetExample = findTargetExample(repoRoot, root);
  const ctx = resolveContext(repoRoot, { targetPath: targetExample }, env);
  return {
    name: basename(root),
    path: rel,
    targetExample,
    productStatus: contextSourceStatus(ctx.productPath, repoRoot, root),
    productPath: contextSourcePath(ctx.productPath, repoRoot),
    designStatus: contextSourceStatus(ctx.designPath, repoRoot, root),
    designPath: contextSourcePath(ctx.designPath, repoRoot),
  };
}

const UI_DEPENDENCIES = [
  'react', 'react-dom', 'react-native', '@react-native/metro-config', 'expo', 'next', 'gatsby', '@remix-run/react', 'react-router', 'vue', 'nuxt', 'svelte',
  '@sveltejs/kit', 'solid-js', '@solidjs/start', 'preact', 'lit', 'astro', '@angular/core', '@builder.io/qwik', 'ember-source', 'alpinejs', 'htmx.org', 'vite',
  'storybook', '@11ty/eleventy', '@docusaurus/core', 'vitepress', 'electron', '@tauri-apps/api', '@ionic/core', '@stencil/core',
];
const UI_DEPENDENCY_PREFIXES = ['@storybook/', '@remix-run/', '@react-router/'];
const UI_ENTRY_PATHS = ['index.html', 'public/index.html', 'src/index.html', 'ios/Podfile', 'ios/Runner.xcodeproj', 'android/build.gradle', 'android/build.gradle.kts', 'app/src/main/AndroidManifest.xml', 'src/main/AndroidManifest.xml', 'angular.json'];
const UI_SHALLOW_DIRS = ['', 'src', 'app', 'pages', 'components', 'public', 'static', 'styles', 'templates'];
const FLUTTER_PUBSPEC_RE = /^\s*(sdk:\s*flutter\b|flutter:\s*(#.*)?$)/m;
const RE_MIN = /\.min\.[a-z]+$/;

function hasUiSignal(root) {
  const pkg = readJson(join(root, 'package.json'));
  if (pkg !== null) {
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
      const deps = pkg[field];
      if (!deps || typeof deps !== 'object' || Array.isArray(deps)) continue;
      if (Object.keys(deps).some((k) => UI_DEPENDENCIES.includes(k) || UI_DEPENDENCY_PREFIXES.some((p) => k.startsWith(p)))) return true;
    }
  }
  if (firstExisting(root, allContextNames())) return true;
  if (UI_ENTRY_PATHS.some((rel) => exists(join(root, rel)))) return true;
  const pubspec = safeRead(join(root, 'pubspec.yaml'));
  if (pubspec !== null && FLUTTER_PUBSPEC_RE.test(pubspec)) return true;
  return UI_SHALLOW_DIRS.some((rel) => {
    const entries = readDirEntries(rel === '' ? root : join(root, rel));
    if (!entries) return false;
    return entries.some((e) => {
      const ext = extname(e.name).toLowerCase();
      if (e.isDir) return rel === '' && (ext === '.xcodeproj' || ext === '.xcworkspace');
      return e.isFile && (UI_EXTENSIONS.includes(ext) || STYLE_EXTENSIONS.includes(ext)) && !RE_MIN.test(e.name.toLowerCase());
    });
  });
}

/** The engine's approximation of ICU collation for ASCII path names. */
export function localeCompare(a, b) {
  const key = (c) => (/[A-Za-z0-9]/.test(c) ? [2, c.toLowerCase().codePointAt(0)] : [1, c.codePointAt(0)]);
  const ka = [...a].map(key);
  const kb = [...b].map(key);
  for (let i = 0; i < Math.min(ka.length, kb.length); i++) {
    if (ka[i][0] !== kb[i][0]) return ka[i][0] - kb[i][0];
    if (ka[i][1] !== kb[i][1]) return ka[i][1] - kb[i][1];
  }
  if (ka.length !== kb.length) return ka.length - kb.length;
  const la = [...a].map((c) => (/[A-Z]/.test(c) ? 1 : 0));
  const lb = [...b].map((c) => (/[A-Z]/.test(c) ? 1 : 0));
  for (let i = 0; i < Math.min(la.length, lb.length); i++) if (la[i] !== lb[i]) return la[i] - lb[i];
  return la.length - lb.length;
}

function contextSourceStatus(filePath, repoRoot, projectRoot) {
  if (!filePath) return 'missing';
  const abs = resolve(filePath);
  const absProject = resolve(projectRoot);
  const absRepo = resolve(repoRoot);
  if (isPathInsideOrEqual(abs, absProject)) return dirname(abs) === absProject ? 'child' : 'fallback';
  if (absProject !== absRepo && isPathInsideOrEqual(abs, absRepo)) return 'inherited';
  return 'fallback';
}

function contextSourcePath(filePath, repoRoot) {
  if (!filePath) return null;
  const rel = relative(repoRoot, filePath);
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel) ? rel : filePath;
}

function discoverRootsForPattern(repoRoot, raw) {
  const pattern = normalizeWorkspacePattern(raw);
  if (pattern === '' || pattern.startsWith('!')) return [];
  const segments = pattern.split('/').filter(Boolean);
  if (segments.length === 0) return [];
  const firstGlob = segments.findIndex((s) => s.includes('*'));
  const literalPrefix = firstGlob === -1 ? segments : segments.slice(0, firstGlob);
  const base = join(repoRoot, ...literalPrefix);
  if (!exists(base)) return [];
  if (segments.includes('**')) {
    const packageRoots = [];
    walkDirs(base, (dir) => {
      if (dir !== base && isCandidateProjectRoot(dir)) packageRoots.push(dir);
    });
    return packageRoots.length ? packageRoots : directChildDirs(base);
  }
  return expandSimplePattern(segments, 0, repoRoot);
}

function expandSimplePattern(segs, index, current) {
  if (index >= segs.length) return exists(current) ? [current] : [];
  const seg = segs[index];
  if (!seg.includes('*')) return expandSimplePattern(segs, index + 1, join(current, seg));
  const entries = readDirEntries(current);
  if (!entries) return [];
  const roots = [];
  for (const e of entries) {
    if (!e.isDir || isIgnoredWorkspaceDiscoveryDir(e.name)) continue;
    if (!segmentMatches(seg, e.name)) continue;
    roots.push(...expandSimplePattern(segs, index + 1, join(current, e.name)));
  }
  return roots;
}

function directChildDirs(dir) {
  const entries = readDirEntries(dir);
  return entries ? entries.filter((e) => e.isDir && !isIgnoredWorkspaceDiscoveryDir(e.name)).map((e) => join(dir, e.name)) : [];
}

function walkDirs(root, visit) {
  const entries = readDirEntries(root);
  if (!entries) return;
  for (const e of entries) {
    if (!e.isDir || isIgnoredWorkspaceDiscoveryDir(e.name)) continue;
    const dir = join(root, e.name);
    visit(dir);
    walkDirs(dir, visit);
  }
}

function isCandidateProjectRoot(dir) {
  return exists(join(dir, 'package.json')) || firstExisting(dir, allContextNames()) !== null || ['src', 'app', 'pages', 'public'].some((d) => exists(join(dir, d)));
}

function findTargetExample(repoRoot, projectRoot) {
  for (const rel of ['src/App.jsx', 'src/App.tsx', 'src/main.jsx', 'src/main.tsx', 'src/index.jsx', 'src/index.ts', 'app/page.tsx', 'pages/index.tsx', 'public/index.html']) {
    const abs = join(projectRoot, rel);
    if (exists(abs)) return relative(repoRoot, abs);
  }
  return relative(repoRoot, projectRoot);
}

function resolveWorkspaceProjectRoot(repoRoot, targetDir) {
  const rel = relative(repoRoot, targetDir);
  if (rel === '' || rel.startsWith('..') || isAbsolute(rel)) return repoRoot;
  const relSegments = rel.split('/').filter(Boolean);
  for (const patterns of readProjectPatternGroups(repoRoot)) {
    if (isExcludedByWorkspacePattern(relSegments, patterns)) return repoRoot;
    for (const pattern of patterns) {
      const pr = projectRootFromWorkspacePattern(repoRoot, relSegments, pattern);
      if (pr !== null) return pr;
    }
  }
  if (relSegments.length >= 2 && MONOREPO_FALLBACK_PROJECT_DIRS.includes(relSegments[0])) return join(repoRoot, relSegments[0], relSegments[1]);
  return nearestProjectLikeRoot(repoRoot, targetDir) ?? repoRoot;
}

function isSelectableCandidate(repoRoot, rel, groups) {
  const relSegments = rel.split('/').filter(Boolean);
  const [explicit, pkg] = groups;
  if (isExcludedByWorkspacePattern(relSegments, explicit)) return false;
  for (const pattern of explicit) {
    const boundary = projectRootFromWorkspacePattern(repoRoot, relSegments, pattern);
    if (boundary !== null) return resolve(boundary) === resolve(join(repoRoot, ...relSegments));
  }
  return !isExcludedByWorkspacePattern(relSegments, pkg);
}

function isExcludedByWorkspacePattern(relSegments, patterns) {
  return patterns.some((raw) => {
    const p = normalizeWorkspacePattern(raw);
    return p.startsWith('!') && workspacePatternMatchesRel(p.slice(1), relSegments);
  });
}

function nearestTargetContextRoot(absCwd, targetDir) {
  if (!isPathInside(targetDir, absCwd)) return null;
  const rootFallbacks = FALLBACK_DIRS.map((r) => resolve(absCwd, r));
  let dir = resolve(targetDir);
  while (dir !== '' && dir !== absCwd) {
    if (!rootFallbacks.includes(dir) && resolveLocalContextDir(dir) !== null) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function nearestProjectLikeRoot(repoRoot, targetDir) {
  let dir = resolve(targetDir);
  const stop = resolve(repoRoot);
  while (dir !== '' && dir !== stop) {
    if (firstExisting(dir, allContextNames()) !== null || exists(join(dir, 'package.json'))) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function nearestPackageRootBetween(repoRoot, targetDir, stopDir) {
  let dir = resolve(targetDir);
  const stop = resolve(stopDir);
  const root = resolve(repoRoot);
  while (dir !== '' && dir !== stop && isPathInsideOrEqual(dir, root)) {
    if (exists(join(dir, 'package.json'))) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

function prefixMatches(prefix, relSegments) {
  if (relSegments.length < prefix.length + 1) return false;
  return prefix.every((p, i) => segmentMatches(p, relSegments[i]));
}

function workspacePatternMatchesRel(pattern, relSegments) {
  const segs = normalizeWorkspacePattern(pattern).split('/').filter(Boolean);
  if (segs.length === 0) return false;
  if (segs.includes('**')) {
    const firstGlob = segs.findIndex((s) => s.includes('*'));
    return prefixMatches(firstGlob === -1 ? segs : segs.slice(0, firstGlob), relSegments);
  }
  if (relSegments.length < segs.length) return false;
  return segs.every((p, i) => segmentMatches(p, relSegments[i]));
}

/**
 * [explicit project roots, the package manager's workspace patterns]. The engine
 * read the first group from Impeccable's own settings (`projectRoots`); the plugin
 * reads none, so it is always empty and the workspaces decide.
 */
export function readProjectPatternGroups(repoRoot) {
  const pkg = [...readPackageWorkspaces(repoRoot), ...readPnpmWorkspaces(repoRoot), ...readLernaWorkspaces(repoRoot)].filter((p) => p !== '');
  return [[], pkg];
}

const readProjectPatterns = (repoRoot) => readProjectPatternGroups(repoRoot).flat();


function valueStrings(v) {
  if (!Array.isArray(v)) return [];
  return v.map((e) => (typeof e === 'string' ? e : e === null ? 'null' : JSON.stringify(e)));
}

function readPackageWorkspaces(repoRoot) {
  const pkg = readJson(join(repoRoot, 'package.json'));
  if (!pkg || typeof pkg !== 'object') return [];
  const ws = pkg.workspaces;
  if (ws === undefined || ws === null) return [];
  if (Array.isArray(ws)) return valueStrings(ws);
  if (typeof ws === 'object' && Array.isArray(ws.packages)) return valueStrings(ws.packages);
  return [];
}

function readLernaWorkspaces(repoRoot) {
  const lerna = readJson(join(repoRoot, 'lerna.json'));
  return lerna && typeof lerna === 'object' && Array.isArray(lerna.packages) ? valueStrings(lerna.packages) : [];
}

function readPnpmWorkspaces(repoRoot) {
  const body = safeRead(join(repoRoot, 'pnpm-workspace.yaml'));
  if (body === null) return [];
  const patterns = [];
  let inPackages = false;
  for (let line of body.split('\n')) {
    if (line.endsWith('\r')) line = line.slice(0, -1);
    const trimmed = stripYamlInlineComment(line).trim();
    if (trimmed === '' || trimmed.startsWith('#')) continue;
    const flow = trimmed.match(/^packages:\s*\[(.*)\]\s*$/);
    if (flow) {
      patterns.push(...parseYamlFlowList(flow[1]));
      inPackages = false;
      continue;
    }
    if (/^packages:\s*$/.test(trimmed)) {
      inPackages = true;
      continue;
    }
    if (inPackages && /^[A-Za-z0-9_-]+:\s*/.test(trimmed)) break;
    if (inPackages) {
      const item = trimmed.match(/^-\s*(.+)$/);
      if (item) patterns.push(unquoteYamlValue(item[1]));
    }
  }
  return patterns;
}

function stripYamlInlineComment(line) {
  const chars = [...line];
  let quote = null;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if ((ch === '"' || ch === "'") && (i === 0 || chars[i - 1] !== '\\')) {
      quote = quote === ch ? null : quote ?? ch;
      continue;
    }
    if (ch === '#' && quote === null) return chars.slice(0, i).join('');
  }
  return line;
}

function parseYamlFlowList(body) {
  const chars = [...body];
  const items = [];
  let quote = null;
  let current = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if ((ch === '"' || ch === "'") && (i === 0 || chars[i - 1] !== '\\')) {
      quote = quote === ch ? null : quote ?? ch;
      current += ch;
      continue;
    }
    if (ch === ',' && quote === null) {
      const v = unquoteYamlValue(current);
      if (v) items.push(v);
      current = '';
      continue;
    }
    current += ch;
  }
  const v = unquoteYamlValue(current);
  if (v) items.push(v);
  return items;
}

const unquoteYamlValue = (v) => stripOneQuoteEachEnd(v.trim());

/** JS `.replace(/^['"]|['"]$/g, '')`. */
export function stripOneQuoteEachEnd(t) {
  let s = t;
  if (s.startsWith("'") || s.startsWith('"')) s = s.slice(1);
  if (s.endsWith("'") || s.endsWith('"')) s = s.slice(0, -1);
  return s;
}

function projectRootFromWorkspacePattern(repoRoot, relSegments, raw) {
  const pattern = normalizeWorkspacePattern(raw);
  if (pattern === '' || pattern.startsWith('!')) return null;
  const segs = pattern.split('/').filter(Boolean);
  if (segs.length === 0) return null;
  if (segs.includes('**')) {
    const firstGlob = segs.findIndex((s) => s.includes('*'));
    const prefix = firstGlob === -1 ? segs : segs.slice(0, firstGlob);
    if (!prefixMatches(prefix, relSegments)) return null;
    const pr = nearestPackageRootBetween(repoRoot, join(repoRoot, ...relSegments), join(repoRoot, ...prefix));
    return pr ?? join(repoRoot, ...relSegments.slice(0, prefix.length + 1));
  }
  if (relSegments.length < segs.length) return null;
  if (!segs.every((p, i) => segmentMatches(p, relSegments[i]))) return null;
  return join(repoRoot, ...relSegments.slice(0, segs.length));
}

export function normalizeWorkspacePattern(p) {
  let s = stripOneQuoteEachEnd(p.trim());
  if (s.startsWith('./')) s = s.slice(2);
  return s.replace(/\/+$/, '');
}

function segmentMatches(patternSegment, relSegment) {
  if (patternSegment === '*') return true;
  if (!patternSegment.includes('*')) return patternSegment === relSegment;
  const re = new RegExp(`^${[...patternSegment].map((c) => (c === '*' ? '[^/]*' : escapeRe(c))).join('')}$`, 'u');
  return re.test(relSegment);
}

// ─── PRODUCT.md fields ───────────────────────────────────────────────────────

/** The first non-blank line under `## <heading>`, or null. */
export function extractSectionValue(product, heading) {
  if (!product) return null;
  const headingRe = new RegExp(`^##\\s+${escapeRe(heading)}\\s*$`, 'i');
  const lines = product.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (!headingRe.test(lines[i].trim())) continue;
    for (let j = i + 1; j < lines.length; j++) {
      const next = lines[j].trim();
      if (/^#{1,6}\s/.test(next)) return null;
      if (next !== '') return next;
    }
  }
  return null;
}

export function extractPlatform(product) {
  const value = (extractSectionValue(product, 'Platform') ?? '').toLowerCase();
  if (!value) return null;
  if (['web', 'ios', 'android', 'adaptive'].includes(value)) return value;
  const tokens = value.split(/[\s,+&/]/u).filter((t) => t !== '' && t !== 'and');
  if (tokens.length >= 2 && tokens.every((t) => t === 'ios' || t === 'android') && tokens.includes('ios') && tokens.includes('android')) return 'adaptive';
  return null;
}

// ─── whether the code already carries a look ─────────────────────────────────

const RE_BLOCK_COMMENT = /\/\*[\s\S]*?\*\//g;
const RE_HTML_COMMENT = /<!--[\s\S]*?-->/g;
const RE_LINE_COMMENT = /^\s*\/\/[^\n]*$/gm;
const RE_CUSTOM_PROP = /--[a-z0-9_-]+\s*:/gi;
const RE_VISUAL_DECL = /\b(?:color|background(?:-color)?|border(?:-color)?|font-family)\s*:/gi;
const RE_TOKEN_NAME = /\b(?:tokens?|theme|design-system)\b/;
const RE_STYLE_LINK = /<style\b|<link[^>]+stylesheet/i;
const RE_CLASS_ATTR = /class(?:Name)?\s*=\s*["'`]([^"'`]+)["'`]/gi;
const RE_STYLED = /class(?:Name)?\s*=|style\s*=|styled\(|css`/i;
const count = (re, s) => (s.match(re) || []).length;
const utf16Len = (s) => s.length;

/** At most `n` UTF-16 units, never splitting a character. */
function sliceUtf16(s, n) {
  if (s.length <= n) return s;
  let units = 0;
  let out = '';
  for (const c of s) {
    if (units + c.length > n) break;
    units += c.length;
    out += c;
  }
  return out;
}

/** Whether the project's code already carries visual decisions (styles, tokens, styled markup). */
export function hasVisualImplementation(projectRoot) {
  if (!projectRoot) return false;
  const root = resolve(projectRoot);
  const queue = VISUAL_SOURCE_DIRS.map((rel) => join(root, rel)).filter(exists).map((dir) => [dir, 0]);
  const state = { scanned: 0, styled: 0 };
  const inspect = (filePath) => {
    const ext = extname(filePath).toLowerCase();
    const isStyle = STYLE_EXTENSIONS.includes(ext);
    const isUi = UI_EXTENSIONS.includes(ext);
    if (!isStyle && !isUi) return false;
    const base = basename(filePath).toLowerCase();
    if (RE_MIN.test(base)) return false;
    const n = state.scanned;
    state.scanned += 1;
    if (n >= VISUAL_SCAN_FILE_LIMIT) return false;
    const raw = safeRead(filePath);
    if (raw === null) return false;
    const evidence = sliceUtf16(raw, 64 * 1024).replace(RE_BLOCK_COMMENT, '').replace(RE_HTML_COMMENT, '').replace(RE_LINE_COMMENT, '');
    const evLen = utf16Len(evidence);
    if (isStyle) {
      if (RE_TOKEN_NAME.test(base) && evidence.trim().length > 80) return true;
      if (count(RE_CUSTOM_PROP, evidence) >= 3 || count(RE_VISUAL_DECL, evidence) >= 5) return true;
    }
    const isHtml = ext === '.html' || ext === '.htm';
    if (isHtml && evLen > 600 && RE_STYLE_LINK.test(evidence)) return true;
    if (!isHtml && evLen > 300) {
      const custom = count(RE_CUSTOM_PROP, evidence);
      const visual = count(RE_VISUAL_DECL, evidence);
      let classTokens = 0;
      for (const m of evidence.matchAll(RE_CLASS_ATTR)) {
        const t = m[1].trim();
        classTokens += t === '' ? 1 : t.split(/\s+/u).filter(Boolean).length;
      }
      if ((custom >= 3 && visual >= 3) || visual >= 5 || classTokens >= 12) return true;
    }
    if (!isHtml && evLen > 300 && RE_STYLED.test(evidence)) {
      state.styled += 1;
      if (state.styled >= 3) return true;
    }
    return false;
  };
  for (const e of readDirEntries(root) ?? []) if (e.isFile && inspect(join(root, e.name))) return true;
  while (queue.length) {
    if (state.scanned >= VISUAL_SCAN_FILE_LIMIT) break;
    const [dir, depth] = queue.shift();
    const entries = readDirEntries(dir);
    if (!entries) continue;
    for (const e of entries) {
      if (e.isDir) {
        if (depth >= VISUAL_SCAN_DEPTH_LIMIT || e.name.startsWith('.') || WORKSPACE_DISCOVERY_IGNORED_DIRS.includes(e.name)) continue;
        queue.push([join(dir, e.name), depth + 1]);
      } else if (e.isFile && inspect(join(dir, e.name))) return true;
      if (state.scanned >= VISUAL_SCAN_FILE_LIMIT) break;
    }
  }
  return state.styled >= 3;
}

// ─── surface briefs (read only) ──────────────────────────────────────────────

const SLUG_MAX = 50;
const SLUG_HASH_LEN = 8;




function normalizedKebab(value) {
  const n = value.toLowerCase().split(/[^a-z0-9]/).filter(Boolean).join('-');
  return n || null;
}

/** A target's slug, as critique-storage and surface briefs name their files. */
export function kebab(value) {
  const u = normalizedKebab(value);
  if (u === null || u.length <= SLUG_MAX) return u;
  const hash = createHash('sha256').update(u).digest('hex');
  const tail = u.slice(u.length - (SLUG_MAX - SLUG_HASH_LEN - 1)).replace(/^-/, '');
  return `${tail}-${hash.slice(0, SLUG_HASH_LEN)}`;
}

export function legacyKebab(value) {
  const u = normalizedKebab(value);
  if (u === null || u.length <= SLUG_MAX) return u;
  return u.slice(u.length - SLUG_MAX).replace(/^-/, '');
}

function slugFromTargetUsing(resolved, cwd, slugger) {
  if (resolved === null || resolved === undefined) return null;
  const trimmed = resolved.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('http://') || lower.startsWith('https://')) {
    const u = parseEngineUrl(trimmed);
    return u ? slugger(`${u.hostname}${u.pathname}`) : null;
  }
  const abs = isAbsolute(trimmed) ? trimmed : resolve(cwd, trimmed);
  let rel = relative(cwd, abs);
  if (rel.startsWith('..') || isAbsolute(rel)) rel = basename(abs);
  if (rel === '' || rel === '.') return null;
  return slugger(rel);
}

export const slugFromTarget = (resolved, cwd) => slugFromTargetUsing(resolved, cwd, kebab);
export const legacySlugFromTarget = (resolved, cwd) => slugFromTargetUsing(resolved, cwd, legacyKebab);
