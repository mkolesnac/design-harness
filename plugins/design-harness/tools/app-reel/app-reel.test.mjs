import { describe, expect, it } from 'vitest';

import { HarnessError } from '../../lib/errors.mjs';
import { ffmpeg, requireFfmpeg } from '../../lib/ffmpeg.mjs';
import { blend, ease, extractOf, fitRect, MAX_KB, MAX_SECONDS, parseArgs, rawFrameName, recordCode, recordConfig, sheetFrames, timeline, validateScript, warningsOf } from './appReelLib.mjs';

const shot = (extra = {}) => ({ name: 'open-invoice', route: '/invoices/', ...extra });

describe('parseArgs', () => {
  it('reads the script, the file and the options', () => {
    expect(parseArgs(['reel.json', '--out', 'o/loop.mp4', '--base', 'http://localhost:4799', '--session', 's'])).toEqual({
      script: 'reel.json',
      out: 'o/loop.mp4',
      base: 'http://localhost:4799',
      session: 's',
    });
  });

  it('refuses what it cannot run', () => {
    expect(parseArgs(['--out', 'o.mp4']).error).toMatch(/name the script/);
    expect(parseArgs(['reel.json']).error).toMatch(/--out/);
    expect(parseArgs(['reel.json', '--out', 'folder']).error).toMatch(/file\.mp4/);
    expect(parseArgs(['reel.json', '--out']).error).toMatch(/needs a value/);
    expect(parseArgs(['reel.json', '--out', 'o.mp4', '--loud']).error).toMatch(/unknown option/);
    expect(parseArgs(['reel.json', 'more.json', '--out', 'o.mp4']).error).toMatch(/unexpected/);
  });
});

describe('validateScript', () => {
  it('fills the defaults', () => {
    const { script } = validateScript({ shots: [shot()] });
    expect(script).toMatchObject({ viewport: { width: 1366, height: 768 }, scale: 2, fps: 25, cursor: true, transition: 0.6, size: { width: 1200, height: 900 } });
    expect(script.shots[0]).toMatchObject({ setup: [], steps: [], hold: 1800, from: 'full', to: 'full' });
    expect(validateScript({ shots: [shot()] }, { viewport: '1440x900' }).script.viewport).toEqual({ width: 1440, height: 900 });
  });

  it('lets `to` default to `from`', () => {
    const from = { text: 'Atelier Morel', pad: 80 };
    expect(validateScript({ shots: [shot({ from })] }).script.shots[0].to).toEqual(from);
  });

  it('accepts every kind of step and zoom', () => {
    const steps = [
      { type: { label: 'Client', value: 'Atelier Morel' } },
      { fill: { placeholder: 'Words', value: '1980' } },
      { hover: { text: 'Send' } },
      { press: 'Enter' },
      { scroll: 'bottom' },
      { leave: true },
      { wait: 400 },
      { waitFor: 'Sent' },
    ];
    const setup = [{ click: { role: 'button', name: 'New invoice' } }];
    expect(validateScript({ shots: [shot({ setup, steps, from: [0, 0, 800, 450], to: { selector: '.invoice', pad: 40 } })] }).error).toBeUndefined();
  });

  it('refuses a bad script', () => {
    const bad = (json) => validateScript(json).error;
    expect(bad([])).toMatch(/JSON object/);
    expect(bad({ shots: [] })).toMatch(/non-empty/);
    expect(bad({ fps: 60, shots: [shot()] })).toMatch(/fps/);
    expect(bad({ scale: 4, shots: [shot()] })).toMatch(/scale/);
    expect(bad({ size: '1201x900', shots: [shot()] })).toMatch(/even sides/);
    expect(bad({ transition: 3, shots: [shot()] })).toMatch(/transition/);
    expect(bad({ shots: [shot(), shot()] })).toMatch(/duplicate/);
    expect(bad({ shots: [shot({ name: 'a b' })] })).toMatch(/file-name-safe/);
    expect(bad({ shots: [shot({ route: 'invoices' })] })).toMatch(/starts with/);
    expect(bad({ shots: [shot({ steps: [{ click: {} }] })] })).toMatch(/click needs/);
    expect(bad({ shots: [shot({ steps: [{ type: { label: 'Client' } }] })] })).toMatch(/string "value"/);
    expect(bad({ shots: [shot({ steps: [{ press: 'Enter now' }] })] })).toMatch(/key name/);
    expect(bad({ shots: [shot({ steps: [{ leave: 'now' }] })] })).toMatch(/leave is true/);
    expect(bad({ shots: [shot({ steps: [{ wait: 20000 }] })] })).toMatch(/0–10000/);
    expect(bad({ shots: [shot({ steps: [{ shot: 'x' }] })] })).toMatch(/one of/);
    expect(bad({ shots: [shot({ from: [0, 0, 0, 10] })] })).toMatch(/x, y, width, height/);
    expect(bad({ shots: [shot({ to: { text: 'Sent', pad: -1 } })] })).toMatch(/pad/);
  });
});

describe('what part of the screen is seen', () => {
  const viewport = { width: 1366, height: 768 };

  it('grows a rectangle to the shape round its centre, inside the window', () => {
    const [x, y, w, h] = fitRect([600, 300, 100, 100], 16 / 9, viewport);
    expect(w / h).toBeCloseTo(16 / 9, 5);
    expect([x + w / 2, y + h / 2]).toEqual([expect.closeTo(650, 5), expect.closeTo(350, 5)]);
    const edge = fitRect([1300, 700, 60, 60], 1, viewport);
    expect(edge[0] + edge[2]).toBeLessThanOrEqual(1366);
    expect(edge[1] + edge[3]).toBeLessThanOrEqual(768);
  });

  it('keeps what the shot is about where the whole window does not fit an upright loop', () => {
    const [x, , w, h] = fitRect([0, 0, 1366, 768], 0.75, viewport, [200, 300]);
    expect([x, w, h]).toEqual([0, expect.closeTo(576, 5), expect.closeTo(768, 5)]);
  });

  it('cuts it out of the raw picture in whole pixels, never past its edge', () => {
    expect(extractOf([10.2, 20, 100, 50], { viewport, scale: 2 })).toEqual({ left: 20, top: 40, width: 200, height: 100 });
    const e = extractOf([1265.9, 700, 100.4, 68.3], { viewport, scale: 2 });
    expect(e.left + e.width).toBeLessThanOrEqual(2732);
    expect(e.top + e.height).toBeLessThanOrEqual(1536);
  });

  it('eases in and out', () => {
    expect([ease(-1), ease(0), ease(0.5), ease(1)]).toEqual([0, 0, 0.5, 1]);
    expect(ease(0.1)).toBeLessThan(0.1);
  });
});

describe('timeline', () => {
  const viewport = { width: 1366, height: 768 };
  const full = [0, 0, 1366, 768];
  const shots = [
    { frames: 50, from: full, to: [100, 100, 400, 225] },
    { frames: 40, from: full, to: full },
  ];
  const at = (transition, list = shots) => timeline(list, { fps: 25, transition, aspect: 1366 / 768, viewport });

  it('fades each shot into the next, and the last into the first', () => {
    const frames = at(0.4);
    expect(frames).toHaveLength(50 + 40 - 2 * 10);
    expect(frames[45].map((l) => [l.shot, l.frame, l.opacity])).toEqual([[0, 45, 1], [1, 5, 0.5]]);
    expect(frames[10].map((l) => [l.shot, l.frame, l.opacity])).toEqual([[0, 10, 1]]);
  });

  it('opens on the finished state, and closes with no jump', () => {
    const frames = at(0.4);
    expect(frames[0].map((l) => [l.shot, l.frame, l.opacity])).toEqual([[1, 30, 1], [0, 0, 0]]);
    expect(frames.at(-1).map((l) => [l.shot, l.frame])).toEqual([[1, 29]]);
    const one = at(0.4, [shots[0]]);
    expect(one[0].map((l) => [l.shot, l.frame, l.opacity])).toEqual([[0, 40, 1], [0, 0, 0]]);
    expect(one.at(-1).map((l) => l.frame)).toEqual([39]);
  });

  it('zooms from `from` to `to` over the shot, and cuts with no fade', () => {
    const frames = at(0);
    expect(frames).toHaveLength(90);
    expect(frames[0][0].rect).toEqual(full);
    expect(frames[49][0].rect[0]).toBeCloseTo(100, 0);
  });

  it('never fades longer than half its shortest shot', () => {
    expect(at(2, [{ frames: 10, from: full, to: full }])).toHaveLength(5);
  });
});

describe('the pictures and the code it runs', () => {
  const { script } = validateScript({ shots: [shot({ steps: [{ type: { label: 'Note', value: 'ok' } }, { leave: true }], to: { text: 'Sent' } })] });

  it('names the raw frames as the recorder writes them', () => {
    expect(rawFrameName('open-invoice', 0)).toBe('open-invoice/00001.jpg');
  });

  it('lays one picture over another', () => {
    expect([...blend(Buffer.from([0, 100, 200]), Buffer.from([100, 100, 0]), 0.5)]).toEqual([50, 100, 100]);
  });

  it('records at the script viewport and pixel ratio, on a held clock', () => {
    expect(recordConfig(script)).toEqual({ browser: { contextOptions: { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 } } });
    const code = recordCode({ script, base: 'http://localhost:4799/', outDir: '/tmp/o', hideCss: '.toolbar{display:none}' });
    expect(() => new Function(`return (${code});`)).not.toThrow();
    for (const part of ['http://localhost:4799/invoices/', 'page.clock.runFor(step)', 'const step = 40.0000', '.toolbar{display:none}']) expect(code).toContain(part);
  });

  it('judges by nine frames, the last among them', () => {
    expect(sheetFrames(89)).toEqual([0, 11, 22, 33, 44, 55, 66, 77, 88]);
    expect(sheetFrames(5)).toEqual([0, 1, 2, 3, 4]);
  });

  it('warns of a loop too long, too short or too heavy for a page', () => {
    expect(warningsOf({ seconds: 8, kb: 400 })).toEqual([]);
    expect(warningsOf({ seconds: MAX_SECONDS + 1, kb: MAX_KB + 1 })).toEqual([expect.stringMatching(/a film/), expect.stringMatching(/heavy/)]);
    expect(warningsOf({ seconds: 2, kb: 100 })).toEqual([expect.stringMatching(/too short/)]);
  });
});

describe('ffmpeg from PATH', () => {
  it('reports a missing one, never a bare ENOENT', () => {
    const missing = '/nonexistent/ffmpeg-for-a-test';
    expect(() => requireFfmpeg('app-reel', missing)).toThrow(HarnessError);
    expect(() => requireFfmpeg('app-reel', missing)).toThrow(/app-reel needs ffmpeg on PATH/);
    expect(() => ffmpeg(['-version'], missing)).toThrow(/must be on PATH/);
  });
});
