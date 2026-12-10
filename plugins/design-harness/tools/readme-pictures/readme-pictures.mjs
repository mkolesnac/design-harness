#!/usr/bin/env node
/**
 * readme-pictures — make a README's picture in GitHub's light and dark mode, from one
 * source drawn in the README's colours, and print the <picture> the README shows it with.
 *
 *   design-harness readme-pictures svg <source.svg> --design <DESIGN.md> --out <dir>
 *                                  --alt <text> [--name <n>] [--readme <README.md>]
 *                                  [--width <css px>] [--font <file>]...
 *   design-harness readme-pictures terminal <session.txt> --design <DESIGN.md> --out <dir>
 *                                  --alt <text> [--title <t>] [--cols 80] [--name <n>]
 *                                  [--readme <README.md>] [--width <css px>] [--font <file>]...
 *
 * svg: a picture drawn by hand (a diagram, a banner) whose colours and faces are
 * placeholders, `{{accent}}`, `{{ground}}`, `{{label}}` …, named as the tokens of the
 * DESIGN.md's frontmatter (`colors:` and `typography:`). Each placeholder is filled with
 * the token for the light mode, then with its `-dark` twin for the dark mode (the light
 * value where there is none); a placeholder the frontmatter lacks stops it, naming it.
 *
 * terminal: a session a run really ran, as text: `$ ` opens a command, every other line
 * is its output, and ANSI colour codes are read as the accent (green), the muted colour
 * (grey, dim) or `{{error}}` (red). It is drawn as a window with a thin frame in the
 * DESIGN.md's code face, written beside the pictures as `<name>.svg` (its source), and
 * then made like an svg picture.
 *
 * Writes `<out>/<name>-light.png` and `<out>/<name>-dark.png` at twice `--width` (default
 * `defaults.readme.columnWidth`, the README column), rendered by resvg with the system's
 * fonts and any --font files; prints each file's path, then the <picture> element, its
 * paths relative to the README's folder (--readme; else the working directory).
 * `<name>` is the source's file name without its extension, unless --name gives one.
 *
 * Exit codes: 0 written · 1 bad arguments, a missing file or a missing token · 2 resvg
 * could not render the source.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';

import { loadResvg } from '../../lib/deps.mjs';
import { designTokens, fill, MODES, palettes, parseArgs, pictureSnippet, resolveGenericFonts, terminalSvg } from './readmePicturesLib.mjs';

const USAGE = [
  'usage: design-harness readme-pictures svg <source.svg> --design <DESIGN.md> --out <dir> --alt <text> [--name <n>] [--readme <README.md>] [--width <px>] [--font <file>]...',
  '       design-harness readme-pictures terminal <session.txt> --design <DESIGN.md> --out <dir> --alt <text> [--title <t>] [--cols 80] [--name <n>] [--readme <README.md>] [--width <px>] [--font <file>]...',
].join('\n');

function read(path, what) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    throw new Error(`no ${what}: ${path}`);
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(USAGE);
    return 0;
  }
  if (opts.error) {
    console.error(`readme-pictures: ${opts.error}\n${USAGE}`);
    return 1;
  }
  const out = resolve(opts.out);
  const name = opts.name ?? basename(opts.input, extname(opts.input)).toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  let modes;
  let source;
  try {
    modes = palettes(designTokens(read(resolve(opts.design), 'DESIGN.md')));
    const input = read(resolve(opts.input), opts.mode === 'svg' ? 'SVG source' : 'session file');
    source = opts.mode === 'svg' ? input : terminalSvg(input, { title: opts.title, cols: opts.cols, width: opts.width });
    // Every placeholder must be there before anything is written.
    for (const mode of MODES) fill(source, modes[mode]);
  } catch (err) {
    console.error(`readme-pictures: ${err.message}`);
    return 1;
  }
  mkdirSync(out, { recursive: true });
  if (opts.mode === 'terminal') {
    const src = join(out, `${name}.svg`);
    writeFileSync(src, source);
    console.log(src);
  }
  const { Resvg } = loadResvg();
  const files = {};
  for (const mode of MODES) {
    try {
      const png = new Resvg(resolveGenericFonts(fill(source, modes[mode])), {
        fitTo: { mode: 'width', value: opts.width * 2 },
        font: { loadSystemFonts: true, fontFiles: opts.fonts.map((f) => resolve(f)), defaultFontFamily: 'Helvetica' },
      })
        .render()
        .asPng();
      files[mode] = join(out, `${name}-${mode}.png`);
      writeFileSync(files[mode], png);
      console.log(files[mode]);
    } catch (err) {
      console.error(`readme-pictures: resvg could not render ${opts.input} (${mode}): ${err.message}`);
      return 2;
    }
  }
  const from = opts.readme ? dirname(resolve(opts.readme)) : process.cwd();
  const rel = (p) => relative(from, p).split(sep).join('/');
  console.log('');
  console.log(pictureSnippet({ alt: opts.alt, light: rel(files.light), dark: rel(files.dark), width: opts.width }));
  return 0;
}

process.exit(main());
