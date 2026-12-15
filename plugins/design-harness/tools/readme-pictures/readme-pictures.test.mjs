import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { cleanup, PLUGIN_ROOT, tempDir } from '../../tests/helpers.mjs';
import { ansiSegments, designTokens, fill, frameHolds, frameSvg, MOTION, palettes, parseArgs, pictureSnippet, resolveGenericFonts, stepsOf, terminalSvg, TYPING, wrap } from './readmePicturesLib.mjs';

afterAll(cleanup);

const DESIGN = join(PLUGIN_ROOT, 'tests/fixtures/profile/docs/readme/DESIGN.md');

describe('readme-pictures', () => {
  test("the fixture DESIGN.md's colours and faces, and the two palettes they make", () => {
    const tokens = designTokens(readFileSync(DESIGN, 'utf8'));
    expect(tokens.colors).toMatchObject({ ground: '#ffffff', 'ground-dark': '#0d1117', accent: '#1a7f5a' });
    expect(tokens.typography.code).toBe('JetBrains Mono, ui-monospace, monospace');
    const { light, dark } = palettes(tokens);
    expect(light).toMatchObject({ ground: '#ffffff', accent: '#1a7f5a', label: 'Inter, system-ui, sans-serif' });
    expect(dark).toMatchObject({ ground: '#0d1117', accent: '#3fb98a', label: 'Inter, system-ui, sans-serif' });
    expect(light).not.toHaveProperty('ground-dark');
    // A token with no dark twin keeps its value in dark mode.
    expect(palettes({ colors: { brand: '#123456' } }).dark.brand).toBe('#123456');
    expect(designTokens('# No frontmatter')).toEqual({ colors: {}, typography: {} });
  });

  test('placeholders filled per mode; every missing token named before anything is drawn', () => {
    expect(fill('<rect fill="{{ground}}" stroke="{{ Line }}"/>', { ground: '#fff', line: '#ccc' })).toBe('<rect fill="#fff" stroke="#ccc"/>');
    expect(() => fill('{{ground}} {{brand}} {{error}}', { ground: '#fff' })).toThrow(/no token brand, error .* \(it has: ground\)/);
  });

  test('generic families spelt out as real faces, a named face kept first', () => {
    expect(resolveGenericFonts('<g font-family="JetBrains Mono, ui-monospace, monospace">')).toBe(
      `<g font-family="JetBrains Mono, Menlo, Consolas, 'DejaVu Sans Mono', 'Liberation Mono'">`,
    );
    expect(resolveGenericFonts('<style>text { font-family: Inter, sans-serif; }</style>')).toContain('font-family: Inter, \'Helvetica Neue\', Helvetica, Arial');
    expect(resolveGenericFonts('<text font-family="Georgia">')).toBe('<text font-family="Georgia">');
  });

  test('a terminal line: its colour codes read as tones, its other escape codes dropped', () => {
    expect(ansiSegments('\x1b[2m> vite\x1b[0m ready \x1b[32mok\x1b[0m \x1b[31mfail\x1b[39m.\x1b[K')).toEqual([
      { text: '> vite', tone: 'muted' },
      { text: ' ready ', tone: 'ink' },
      { text: 'ok', tone: 'accent' },
      { text: ' ', tone: 'ink' },
      { text: 'fail', tone: 'error' },
      { text: '.', tone: 'ink' },
    ]);
    expect(wrap([{ text: 'abcdefghij', tone: 'ink' }], 6).map((r) => r.map((s) => s.text).join(''))).toEqual(['abcdef', '  ghij']);
  });

  test('a session drawn as a window: the prompt muted, the command in the ink, XML escaped, an error colour only where used', () => {
    const svg = terminalSvg('$ npm test <x>\nok\n', { title: 'wordbill', width: 600 });
    expect(svg).toContain('<tspan fill="{{muted}}">$ </tspan><tspan fill="{{ink}}">npm test &lt;x&gt;</tspan>');
    expect(svg).toContain('font-family="{{code}}"');
    expect(svg).toContain('>wordbill</text>');
    expect(svg).toMatch(/^<svg [^>]*width="600"/);
    expect(svg).not.toContain('{{error}}');
    expect(terminalSvg('\x1b[31mfailed\x1b[0m')).toContain('{{error}}');
  });

  test('the <picture>: the dark file for dark mode, the light one with the description', () => {
    expect(pictureSnippet({ alt: 'How "a" job is billed', light: 'p/a-light.png', dark: 'p/a-dark.png', width: 830 })).toBe(
      [
        '<picture>',
        '  <source media="(prefers-color-scheme: dark)" srcset="p/a-dark.png">',
        '  <img alt="How &quot;a&quot; job is billed" src="p/a-light.png" width="830">',
        '</picture>',
      ].join('\n'),
    );
  });

  test('arguments: a mode and its input, the DESIGN.md, the folder and the description required', () => {
    expect(parseArgs(['svg', 'a.svg', '--design', 'D.md', '--out', 'p', '--alt', 'x'])).toMatchObject({ mode: 'svg', input: 'a.svg', width: 830, fonts: [] });
    expect(parseArgs(['terminal', 's.txt', '--design', 'D.md', '--out', 'p', '--alt', 'x', '--cols', '60', '--title', 't'])).toMatchObject({ cols: 60, title: 't' });
    expect(parseArgs(['png', 'a']).error).toMatch(/svg .* or terminal/);
    expect(parseArgs(['svg', 'a.svg', '--out', 'p', '--alt', 'x']).error).toMatch(/--design/);
    expect(parseArgs(['svg', 'a.svg', '--design', 'D', '--out', 'p']).error).toMatch(/--alt/);
    expect(parseArgs(['svg', 'a.svg', '--design', 'D', '--out', 'p', '--alt', 'x', '--title', 't']).error).toMatch(/unknown option --title/);
    expect(parseArgs(['svg', 'a.svg', '--design', 'D', '--out', 'p', '--alt', 'x', '--name', 'Big Name']).error).toMatch(/lower-case/);
  });

  test("the CLI draws the fixture's terminal session in both modes, and stops on a token the DESIGN.md lacks", () => {
    const dir = tempDir('dh-rp-');
    writeFileSync(join(dir, 'run.txt'), '$ npm --prefix app test\n\x1b[32m✔\x1b[0m 12 tests passed\n');
    const run = (args) => spawnSync(process.execPath, [join(PLUGIN_ROOT, 'tools/readme-pictures/readme-pictures.mjs'), ...args], { cwd: dir, encoding: 'utf8' });
    const r = run(['terminal', 'run.txt', '--design', DESIGN, '--out', 'pictures', '--alt', 'The app tests passing', '--readme', 'README.md']);
    expect(r.status, r.stderr).toBe(0);
    for (const f of ['run.svg', 'run-light.png', 'run-dark.png']) expect(existsSync(join(dir, 'pictures', f))).toBe(true);
    expect(readFileSync(join(dir, 'pictures/run-dark.png')).subarray(1, 4).toString()).toBe('PNG');
    expect(r.stdout).toContain('srcset="pictures/run-dark.png"');
    writeFileSync(join(dir, 'bad.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect fill="{{brand}}"/></svg>');
    const bad = run(['svg', 'bad.svg', '--design', DESIGN, '--out', 'pictures', '--alt', 'x']);
    expect(bad.status).toBe(1);
    expect(bad.stderr).toMatch(/no token brand/);
    expect(existsSync(join(dir, 'pictures/bad-light.png'))).toBe(false);
  });
});

describe('moving pictures', () => {
  const SOURCE = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="60">',
    '  <rect width="300" height="60" fill="{{ground}}"/>',
    '  <g data-step="1"><rect x="10" y="10" width="80" height="40" fill="none" stroke="{{line}}"/></g>',
    '  <line data-step="2" x1="90" y1="30" x2="110" y2="30" stroke="{{muted}}"/>',
    '  <g data-step="3" data-hold="1500"><rect x="110" y="10" width="80" height="40" fill="none" stroke="{{accent}}"/></g>',
    '</svg>',
  ].join('\n');

  test('its steps are the source\'s data-step numbers, and a frame hides every later step', () => {
    expect(stepsOf(SOURCE)).toEqual([1, 2, 3]);
    expect(stepsOf('<svg><g/></svg>')).toEqual([]);
    expect(() => stepsOf('<svg><g data-step="0"/></svg>')).toThrow(/whole number from 1/);
    expect(() => stepsOf('<svg><g data-step="two"/></svg>')).toThrow(/whole number from 1/);
    const first = frameSvg(SOURCE, 1);
    expect(first).toContain('<g data-step="1">');
    expect(first).toContain('<line data-step="2" x1="90" y1="30" x2="110" y2="30" stroke="{{muted}}" display="none"/>');
    expect(first).toContain('<g data-step="3" data-hold="1500" display="none">');
    expect(frameSvg(SOURCE, 3)).toBe(SOURCE);
  });

  test('each frame is held a step, or the longest data-hold it first shows, and the last frame longest', () => {
    expect(frameHolds(SOURCE, [1, 2, 3])).toEqual([MOTION.stepMs, MOTION.stepMs, MOTION.holdMs]);
    expect(frameHolds(SOURCE.replace('data-step="2"', 'data-step="2" data-hold="90"'), [1, 2, 3], { stepMs: 500, holdMs: 4000 })).toEqual([500, 90, 4000]);
  });

  test('a moving terminal types each command a few characters a frame, holds it typed, then shows its output', () => {
    const svg = terminalSvg('$ npm test\nok 3 tests\n$ ls\na b', { animate: true });
    expect(stepsOf(svg)).toEqual([1, 2, 3, 4, 5]);
    expect(svg).toContain(`<tspan fill="{{muted}}" data-step="1">$ </tspan><tspan fill="{{ink}}" data-step="1" data-hold="${TYPING.ms}">npm </tspan><tspan fill="{{ink}}" data-step="2">test</tspan>`);
    expect(svg).toContain('<tspan fill="{{ink}}" data-step="3">ok 3 tests</tspan>');
    expect(frameHolds(svg, stepsOf(svg))).toEqual([TYPING.ms, MOTION.stepMs, MOTION.stepMs, MOTION.stepMs, MOTION.holdMs]);
    expect(terminalSvg('$ npm test\nok', {})).not.toContain('data-step');
  });

  test('its <picture> shows the still to a reader who asks for reduced motion, before the moving files', () => {
    const snippet = pictureSnippet({ alt: 'A flow', light: 'p/a-light.webp', dark: 'p/a-dark.webp', stillLight: 'p/a-light.png', stillDark: 'p/a-dark.png', width: 830 });
    const lines = snippet.split('\n');
    expect(lines[1]).toBe('  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="p/a-dark.png">');
    expect(lines[2]).toBe('  <source media="(prefers-reduced-motion: reduce)" srcset="p/a-light.png">');
    expect(lines[3]).toBe('  <source media="(prefers-color-scheme: dark)" srcset="p/a-dark.webp">');
    expect(lines[4]).toBe('  <img alt="A flow" src="p/a-light.webp" width="830">');
  });

  test('--step-ms, --hold-ms and --frames-out need --animate', () => {
    const base = ['svg', 'a.svg', '--design', 'D', '--out', 'p', '--alt', 'x'];
    expect(parseArgs([...base, '--animate', '--step-ms', '400', '--frames-out', 'f'])).toMatchObject({ animate: true, stepMs: 400, framesOut: 'f' });
    expect(parseArgs([...base, '--hold-ms', '4000']).error).toMatch(/add --animate/);
    expect(parseArgs([...base, '--animate', '--step-ms', '5']).error).toMatch(/20–20000/);
  });

  test('the CLI writes the animated WebP in both modes beside the stills, its frames on request, and stops on a source with one step', () => {
    const dir = tempDir('dh-rp-moving-');
    writeFileSync(join(dir, 'flow.svg'), SOURCE);
    const run = (args) => spawnSync(process.execPath, [join(PLUGIN_ROOT, 'tools/readme-pictures/readme-pictures.mjs'), ...args], { cwd: dir, encoding: 'utf8' });
    const r = run(['svg', 'flow.svg', '--design', DESIGN, '--out', 'pictures', '--alt', 'A flow', '--readme', 'README.md', '--animate', '--frames-out', 'frames']);
    expect(r.status, r.stderr).toBe(0);
    for (const f of ['flow-light.png', 'flow-dark.png', 'flow-light.webp', 'flow-dark.webp']) expect(existsSync(join(dir, 'pictures', f))).toBe(true);
    const webp = readFileSync(join(dir, 'pictures/flow-dark.webp'));
    expect(webp.subarray(0, 4).toString()).toBe('RIFF');
    expect(webp.includes(Buffer.from('ANIM'))).toBe(true);
    for (const f of ['flow-f01.png', 'flow-f02.png', 'flow-f03.png']) expect(existsSync(join(dir, 'frames', f))).toBe(true);
    expect(r.stdout).toContain('<source media="(prefers-reduced-motion: reduce)" srcset="pictures/flow-light.png">');
    expect(r.stdout).toContain('<img alt="A flow" src="pictures/flow-light.webp" width="830">');
    writeFileSync(join(dir, 'still.svg'), SOURCE.replace(/ data-step="[23]"/g, ''));
    const one = run(['svg', 'still.svg', '--design', DESIGN, '--out', 'pictures', '--alt', 'x', '--animate']);
    expect(one.status).toBe(1);
    expect(one.stderr).toMatch(/at least two steps/);
  });
});
