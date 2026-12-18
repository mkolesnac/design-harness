#!/usr/bin/env node
/**
 * context — hands an agent the surface's records at the start of a design run:
 * PRODUCT.md and DESIGN.md, inlined (or named, where inlining them would push the
 * output past an agent's tool-output limit), where they resolved from, and what
 * the machine offers for pictures. `docs/engine/steps.md` → „The records and the
 * context" says when a run calls it.
 *
 *   design-harness context [--target <path>]
 *
 * Run from the surface's root (`surfaces.<s>.root`). In a monorepo the target
 * picks the workspace; at a monorepo's root without one it lists the workspaces
 * instead (TARGET_SELECTION_REQUIRED).
 *
 * Its blocks, separated by `---`: `# PRODUCT.md` (or, without it, NO_PRODUCT_MD and
 * EXISTING_VISUAL_SYSTEM), `# DESIGN.md`, RESOLVED_CONTEXT (JSON: the target, the project and repository
 * roots, the records' paths, whether code holds a look, the platform),
 * IMAGE_GEN_AVAILABLE where an OpenAI key is set, MONOREPO_TARGET_REQUIRED where
 * it applies, LOOK_UNDOCUMENTED or NO_LOOK_YET where PRODUCT.md has no DESIGN.md
 * beside it, IMAGE_TOOLS, and a WARNING for an unrecognised `## Platform`.
 *
 * Derived from Impeccable 0.1.18 (github.com/pbakaus/impeccable, Apache-2.0):
 * crates/context/src/context_cli.rs, ported to Node, with the project and
 * workspace resolution in lib/target/project.mjs. Changed from the engine: only
 * the blocks above are printed; the directives Impeccable's own guides relied on
 * (the detector, autonomy and sub-agent lines), its surface briefs, its checks of
 * its own settings and records' versions, and its update check are left out; the
 * lines for a folder without PRODUCT.md or DESIGN.md are the plugin's own.
 *
 * Exit codes: 0 done · 1 bad arguments.
 */
import { accessSync, constants, existsSync, statSync } from 'node:fs';
import { delimiter, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  charCount, extractSectionValue, hasTargetOption, loadContext, parseTargetOptions, resolveTargetPath, resolveTargetSelection, safeRead,
} from '../../lib/target/project.mjs';

/** The model the picture maker calls by default (`design-harness generate-image`). */
export const IMAGE_MODEL = 'gpt-image-2.5-flare';
// Claude Code cuts Bash output at 30,000 characters; the headroom keeps the trailing lines visible.
const OUTPUT_BUDGET_CHARS = 24_000;

// ─── the output's parts ──────────────────────────────────────────────────────

/** The output, part by part; over the budget, the largest sized parts take their compact form, one at a time. */
export class Parts {
  constructor(parts = []) {
    this.parts = parts;
  }
  push(text) {
    this.parts.push({ text });
  }
  sized(full, compact) {
    this.parts.push({ full, compact });
  }
  doc(heading, path, body) {
    const trimmed = body.trim();
    const pointer = `DOCUMENT_NOT_INLINED: ${path} (${charCount(trimmed)} characters) is omitted here because inlining it would push this output's directives past agent tool-output limits. Read ${path} in full with your file-read tool before any design decision. Do not rerun \`design-harness context\` to see it.`;
    this.sized(`${heading}\n\n${trimmed}`, `${heading}\n\n${pointer}`);
  }
  render() {
    for (;;) {
      const out = this.parts.map((p) => p.text ?? p.full).join('\n\n---\n\n');
      let largest = -1;
      let size = -1;
      this.parts.forEach((p, i) => {
        if (p.full === undefined) return;
        const n = charCount(p.full);
        if (n >= size) {
          size = n;
          largest = i;
        }
      });
      if (largest === -1 || charCount(out) <= OUTPUT_BUDGET_CHARS) return `${out}\n`;
      this.parts[largest] = { text: this.parts[largest].compact };
    }
  }
}

// ─── the blocks ──────────────────────────────────────────────────────────────

function appendImageGen(parts, env) {
  if (!env.OPENAI_API_KEY) return;
  parts.push([
    'IMAGE_GEN_AVAILABLE: an OpenAI key is set, so pictures can be made with',
    `\`design-harness generate-image --prompt "..." --out <file>\` (${IMAGE_MODEL}, billed to the owner's key; say so before the first one).`,
    'A design run makes its pictures with it, as its procedure says; outside a design run, a harness\'s own image tool comes first.',
  ].join(' '));
}

/** The image converters on PATH, in the engine's order. */
export function probeImageTools(env) {
  const dirs = (env.PATH ?? '').split(delimiter).filter(Boolean);
  return ['cwebp', 'sips', 'magick', 'ffmpeg'].filter((tool) =>
    dirs.some((d) => {
      const p = join(d, tool);
      try {
        if (!statSync(p).isFile()) return false;
        accessSync(p, constants.X_OK);
        return true;
      } catch {
        return false;
      }
    }),
  );
}

function appendImageTools(parts, env, probe) {
  const found = probe(env);
  parts.push(found.length === 0
    ? 'IMAGE_TOOLS: no image converter found (cwebp, sips, magick, ffmpeg). Ship PNG output unconverted rather than probing per image.'
    : `IMAGE_TOOLS: available image converters on this machine: ${found.join(', ')}. Use the first suitable one; never probe again this session.`);
}

function appendResolvedContext(parts, ctx, options, targetExists) {
  const targetPath = hasTargetOption(options) ? options.targetPath : null;
  const m = { targetPath };
  if (targetPath !== null) m.targetExists = targetExists;
  Object.assign(m, {
    projectRoot: ctx.projectRoot,
    repoRoot: ctx.repoRoot,
    productPath: ctx.productPath,
    designPath: ctx.designPath,
    hasVisualImplementation: ctx.hasVisualImplementation,
    platform: ctx.platform,
  });
  parts.push(`RESOLVED_CONTEXT:\n${JSON.stringify(m, null, 2)}`);
}

function shouldWarnMissingTarget(ctx, targetProvided, targetExists) {
  if (ctx.isMonorepo && targetProvided && targetExists === false) return true;
  return ctx.isMonorepo && (!targetProvided || targetExists === false) && !!ctx.projectRoot && !!ctx.repoRoot && resolve(ctx.projectRoot) === resolve(ctx.repoRoot);
}

const missingTargetDirective = () =>
  `MONOREPO_TARGET_REQUIRED: This is a monorepo and \`design-harness context\` ran without --target. If the user named a file, route, or child app, do not answer from this output. Rerun \`design-harness context --target <path>\` and answer from that run's RESOLVED_CONTEXT fields.`;

function targetSelectionDirective(sel) {
  const m = { targetPath: null, projectRoot: sel.projectRoot, repoRoot: sel.repoRoot, targetCandidates: sel.targetCandidates };
  if (sel.skippedNonUi > 0) m.skippedNonUiWorkspaces = sel.skippedNonUi;
  const one = sel.skippedNonUi === 1;
  const skipped = sel.skippedNonUi > 0
    ? ` ${sel.skippedNonUi} workspace${one ? '' : 's'} without a UI signal (no UI framework dependency, HTML entry, native app marker, or UI source file) ${one ? 'is' : 'are'} not listed; reach one with \`--target <path>\` only when the user names it.`
    : '';
  return `TARGET_SELECTION_REQUIRED:\n${JSON.stringify(m, null, 2)}\n\nShow each app with its productStatus/productPath and designStatus/designPath so the user can see child overrides, inherited root files, fallback files, or missing files before choosing. Ask the user which app to use, then rerun \`design-harness context\` from that app's folder. Use \`--target <path>\` only as a fallback when changing folder is not possible, or when the user explicitly named a file/path.${skipped}`;
}

// ─── the job ─────────────────────────────────────────────────────────────────

const NO_PRODUCT = 'NO_PRODUCT_MD: This folder has no PRODUCT.md, so there is no product truth to judge against. The surface\'s setup writes it (docs/engine/setup.md); run this from the surface\'s root (`surfaces.<s>.root`).';

/**
 * Runs `context` with its arguments. `io` = { cwd, env, out, err, probe? };
 * returns the exit code.
 */
export async function runContext(args, io) {
  const { cwd, env } = io;
  const probe = io.probe ?? probeImageTools;
  let options;
  try {
    options = parseTargetOptions(args, true);
  } catch (e) {
    io.err(`${e.message}\n`);
    return 1;
  }
  const targetProvided = hasTargetOption(options);
  const resolvedTarget = targetProvided ? resolveTargetPath(cwd, options.targetPath, env) : null;
  const targetExists = resolvedTarget === null ? null : existsSync(resolvedTarget);
  const sel = resolveTargetSelection(cwd, options, env);
  if (sel) {
    io.out(`${targetSelectionDirective(sel)}\n`);
    return 0;
  }
  const ctx = loadContext(cwd, resolvedTarget === null ? options : { targetPath: resolvedTarget }, env);

  const parts = new Parts();
  if (ctx.hasProduct) parts.doc('# PRODUCT.md', ctx.productPath ?? '', ctx.product ?? '');
  else {
    parts.push(NO_PRODUCT);
    if (ctx.hasVisualImplementation) parts.push('EXISTING_VISUAL_SYSTEM: The code and assets here are the look as built; a missing DESIGN.md is a documentation gap, not a missing look (docs/engine/directions.md).');
  }
  if (ctx.hasDesign) parts.doc('# DESIGN.md', ctx.designPath ?? '', ctx.design ?? '');
  appendResolvedContext(parts, ctx, options, targetExists);
  appendImageGen(parts, env);
  if (shouldWarnMissingTarget(ctx, targetProvided, targetExists)) parts.push(missingTargetDirective());
  if (ctx.hasProduct && !ctx.hasDesign) {
    parts.push(ctx.hasVisualImplementation
      ? 'LOOK_UNDOCUMENTED: PRODUCT.md exists and DESIGN.md is missing, but the code holds the look as built: a change inherits it, and the missing DESIGN.md is a documentation gap (docs/engine/directions.md).'
      : 'NO_LOOK_YET: PRODUCT.md exists, but there is no DESIGN.md and no look in code yet: a look is made only where the surface\'s procedure opens one (docs/engine/directions.md).');
  }
  appendImageTools(parts, env, probe);
  if (ctx.hasProduct && ctx.platform === null) {
    const raw = extractSectionValue(ctx.product, 'Platform');
    if (raw) parts.push(`WARNING: PRODUCT.md's \`## Platform\` value \`${raw}\` is not recognized; treating the project as \`web\`. Valid values are \`web\`, \`ios\`, \`android\`, or \`adaptive\` (cross-platform, ships both). If this project is native, fix the field (name the design language the app renders, not the toolchain) and surface it to the user.`);
  }
  io.out(parts.render());
  return 0;
}

export { safeRead };

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await runContext(process.argv.slice(2), {
    cwd: process.cwd(),
    env: process.env,
    out: (t) => process.stdout.write(t),
    err: (t) => process.stderr.write(t),
  });
}
