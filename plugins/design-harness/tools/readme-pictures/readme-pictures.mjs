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
 *   either, moving:                [--animate [--step-ms 700] [--hold-ms 3000] [--frames-out <dir>]]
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
 *
 * --animate makes a moving picture, which shows a sequence one step at a time. An svg
 * source marks each element with the step it first shows in, `data-step="1"`, `"2"` …
 * (an element without one shows from the first frame), and may give an element
 * `data-hold="<ms>"`, how long the frame it first shows in is held; a terminal session
 * is marked by the tool: each command typed a few characters a frame, then its output.
 * Frame n is the source with every element of a later step hidden; each frame is held
 * --step-ms (700) unless an element it first shows says otherwise, the last --hold-ms
 * (3000), and the picture loops. It writes `<out>/<name>-light.webp` and
 * `<out>/<name>-dark.webp`, the frames as one animated WebP each, beside the two PNGs,
 * which are its last frame, the still a reader who asks for reduced motion is shown;
 * prints every file with its size in kilobytes; and prints the <picture> with all four,
 * the stills first. --frames-out writes the light frames as PNGs, `<name>-f01.png` …, for
 * judging the motion frame by frame. A source with no step, or more than 120 frames,
 * stops it.
 * `<name>` is the source's file name without its extension, unless --name gives one.
 *
 * Exit codes: 0 written · 1 bad arguments, a missing file or a missing token · 2 resvg
 * could not render the source.
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';

import { loadResvg, loadSharp } from '../../lib/deps.mjs';
import { designTokens, fill, frameHolds, frameSvg, MODES, MOTION, palettes, parseArgs, pictureSnippet, resolveGenericFonts, stepsOf, terminalSvg } from './readmePicturesLib.mjs';

const USAGE = [
  'usage: design-harness readme-pictures svg <source.svg> --design <DESIGN.md> --out <dir> --alt <text> [--name <n>] [--readme <README.md>] [--width <px>] [--font <file>]...',
  '       design-harness readme-pictures terminal <session.txt> --design <DESIGN.md> --out <dir> --alt <text> [--title <t>] [--cols 80] [--name <n>] [--readme <README.md>] [--width <px>] [--font <file>]...',
  '  either, as a moving picture: --animate [--step-ms 700] [--hold-ms 3000] [--frames-out <dir>]',
  '    an svg source marks each element\'s step with data-step="1", "2" … (data-hold="<ms>" to hold its frame longer);',
  '    writes <name>-light.webp and <name>-dark.webp (animated) beside the PNGs, which are the still for reduced motion',
].join('\n');

function read(path, what) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    throw new Error(`no ${what}: ${path}`);
  }
}

async function main() {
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
  let steps = [];
  try {
    modes = palettes(designTokens(read(resolve(opts.design), 'DESIGN.md')));
    const input = read(resolve(opts.input), opts.mode === 'svg' ? 'SVG source' : 'session file');
    source = opts.mode === 'svg' ? input : terminalSvg(input, { title: opts.title, cols: opts.cols, width: opts.width, animate: opts.animate });
    // Every placeholder must be there before anything is written.
    for (const mode of MODES) fill(source, modes[mode]);
    if (opts.animate) {
      steps = stepsOf(source);
      if (steps.length < 2) throw new Error(`a moving picture needs at least two steps: mark its elements data-step="1", "2" … (${opts.input} has ${steps.length})`);
      if (steps.length > MOTION.maxFrames) throw new Error(`${steps.length} frames, more than ${MOTION.maxFrames}: show the sequence in fewer steps`);
    }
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
  const render = (svg) =>
    new Resvg(resolveGenericFonts(svg), {
      fitTo: { mode: 'width', value: opts.width * 2 },
      font: { loadSystemFonts: true, fontFiles: opts.fonts.map((f) => resolve(f)), defaultFontFamily: 'Helvetica' },
    })
      .render()
      .asPng();
  const kb = (file) => `${Math.ceil(statSync(file).size / 1024)} KB`;
  const files = {};
  const moving = {};
  for (const mode of MODES) {
    try {
      const filled = fill(source, modes[mode]);
      files[mode] = join(out, `${name}-${mode}.png`);
      writeFileSync(files[mode], render(filled));
      console.log(opts.animate ? `${files[mode]} (${kb(files[mode])})` : files[mode]);
      if (opts.animate) {
        const frames = steps.map((step) => render(frameSvg(filled, step)));
        if (opts.framesOut && mode === 'light') {
          const dir = resolve(opts.framesOut);
          mkdirSync(dir, { recursive: true });
          frames.forEach((png, i) => writeFileSync(join(dir, `${name}-f${String(i + 1).padStart(2, '0')}.png`), png));
          console.log(`${dir}/${name}-f01.png … -f${String(frames.length).padStart(2, '0')}.png (${frames.length} frames)`);
        }
        moving[mode] = join(out, `${name}-${mode}.webp`);
        const sharp = loadSharp();
        await sharp(frames, { join: { animated: true } })
          .webp({ loop: 0, delay: frameHolds(source, steps, opts), lossless: true, effort: 6 })
          .toFile(moving[mode]);
        console.log(`${moving[mode]} (${kb(moving[mode])}, ${frames.length} frames)`);
      }
    } catch (err) {
      console.error(`readme-pictures: could not render ${opts.input} (${mode}): ${err.message}`);
      return 2;
    }
  }
  const from = opts.readme ? dirname(resolve(opts.readme)) : process.cwd();
  const rel = (p) => relative(from, p).split(sep).join('/');
  console.log('');
  console.log(
    opts.animate
      ? pictureSnippet({ alt: opts.alt, light: rel(moving.light), dark: rel(moving.dark), stillLight: rel(files.light), stillDark: rel(files.dark), width: opts.width })
      : pictureSnippet({ alt: opts.alt, light: rel(files.light), dark: rel(files.dark), width: opts.width }),
  );
  return 0;
}

process.exit(await main());
