import { describe, expect, it } from 'vitest';

import {
  composeCode,
  composeHtml,
  ease,
  fitRect,
  frameBox,
  judgeLength,
  MAX_REEL_SECONDS,
  parseArgs,
  plannedShotMs,
  rawFrameName,
  recordCode,
  recordConfig,
  reelSeconds,
  timeline,
  validateScript,
} from './appReelLib.mjs';

const shot = (extra = {}) => ({ name: 'open-invoice', route: '/invoices/', ...extra });

describe('parseArgs', () => {
  it('reads record and compose', () => {
    expect(parseArgs(['record', 'reel.json', '--out', 'o', '--base', 'http://localhost:4799', '--session', 's'])).toMatchObject({
      command: 'record',
      script: 'reel.json',
      out: 'o',
      base: 'http://localhost:4799',
      session: 's',
    });
    expect(parseArgs(['compose', 'reel.json', '--out', 'o', '--only', 'tall'])).toMatchObject({ command: 'compose', only: 'tall' });
  });

  it('refuses what it cannot run', () => {
    expect(parseArgs(['film', 'reel.json', '--out', 'o']).error).toMatch(/record or compose/);
    expect(parseArgs(['record', '--out', 'o']).error).toMatch(/reel script/);
    expect(parseArgs(['record', 'reel.json']).error).toMatch(/--out/);
    expect(parseArgs(['compose', 'reel.json', '--out', 'o', '--only', 'square']).error).toMatch(/wide or tall/);
    expect(parseArgs(['compose', 'reel.json', '--out', 'o', '--base', 'x']).error).toMatch(/--base is for record/);
    expect(parseArgs(['record', 'reel.json', '--out', 'o', '--loud']).error).toMatch(/unknown option/);
  });
});

describe('validateScript', () => {
  it('fills the defaults', () => {
    const { script } = validateScript({ shots: [shot()] });
    expect(script).toMatchObject({ viewport: { width: 1366, height: 768 }, scale: 2, fps: 25, text: 'keep', cursor: true, transition: 0.6 });
    expect(script.sizes).toEqual({ wide: { width: 1920, height: 1080 }, tall: { width: 1080, height: 1440 } });
    expect(script.shots[0]).toMatchObject({ setup: [], steps: [], hold: 1200, from: 'full', to: 'full' });
  });

  it('takes the viewport it is given as the default', () => {
    expect(validateScript({ shots: [shot()] }, { viewport: '1440x900' }).script.viewport).toEqual({ width: 1440, height: 900 });
  });

  it('lets `to` default to `from`', () => {
    const from = { text: 'Atelier Morel', pad: 80 };
    expect(validateScript({ shots: [shot({ from })] }).script.shots[0].to).toEqual(from);
  });

  it('accepts every kind of step and zoom', () => {
    const { error } = validateScript({
      text: 'soft',
      ground: 'linear-gradient(135deg, #1b2440, #3a2a5c)',
      frame: { radius: 24 },
      shots: [
        shot({
          setup: [{ click: { role: 'button', name: 'New invoice' } }],
          steps: [
            { type: { label: 'Client', value: 'Atelier Morel' } },
            { fill: { placeholder: 'Words', value: '1980' } },
            { hover: { text: 'Send' } },
            { press: 'Enter' },
            { scroll: 'bottom' },
            { wait: 400 },
            { waitFor: 'Sent' },
          ],
          from: [0, 0, 800, 450],
          to: { selector: '.invoice', pad: 40 },
        }),
      ],
    });
    expect(error).toBeUndefined();
  });

  it('refuses a bad script', () => {
    const bad = (json) => validateScript(json).error;
    expect(bad([])).toMatch(/JSON object/);
    expect(bad({ shots: [] })).toMatch(/non-empty/);
    expect(bad({ fps: 60, shots: [shot()] })).toMatch(/fps/);
    expect(bad({ scale: 3, shots: [shot()] })).toMatch(/scale/);
    expect(bad({ text: 'hidden', shots: [shot()] })).toMatch(/text/);
    expect(bad({ ground: 'red; } body { display: none', shots: [shot()] })).toMatch(/ground/);
    expect(bad({ frame: { inset: 0.5 }, shots: [shot()] })).toMatch(/inset/);
    expect(bad({ sizes: { wide: '1921x1080' }, shots: [shot()] })).toMatch(/even sides/);
    expect(bad({ sizes: { square: '1080x1080' }, shots: [shot()] })).toMatch(/wide and tall/);
    expect(bad({ shots: [shot(), shot()] })).toMatch(/duplicate/);
    expect(bad({ shots: [shot({ name: 'a b' })] })).toMatch(/file-name-safe/);
    expect(bad({ shots: [shot({ route: 'invoices' })] })).toMatch(/starts with/);
    expect(bad({ shots: [shot({ steps: [{ click: {} }] })] })).toMatch(/click needs/);
    expect(bad({ shots: [shot({ steps: [{ type: { label: 'Client' } }] })] })).toMatch(/string "value"/);
    expect(bad({ shots: [shot({ steps: [{ press: 'Enter now' }] })] })).toMatch(/key name/);
    expect(bad({ shots: [shot({ steps: [{ wait: 20000 }] })] })).toMatch(/0–10000/);
    expect(bad({ shots: [shot({ steps: [{ shot: 'x' }] })] })).toMatch(/one of/);
    expect(bad({ shots: [shot({ from: [0, 0, 0, 10] })] })).toMatch(/x, y, width, height/);
    expect(bad({ shots: [shot({ to: 'half' })] })).toMatch(/"full"/);
    expect(bad({ shots: [shot({ to: { text: 'Sent', pad: -1 } })] })).toMatch(/pad/);
  });
});

describe('the length of a reel', () => {
  it('counts a shot by the pace the recorder keeps', () => {
    const s = validateScript({ shots: [shot({ steps: [{ click: { text: 'Send' } }, { type: { label: 'Client', value: 'abc' } }, { wait: 300 }], hold: 1000 })] }).script.shots[0];
    // glide 600 + click 700; glide 600 + 3 keys × 70 + 500; wait 300; hold 1000
    expect(plannedShotMs(s)).toBe(600 + 700 + 600 + 210 + 500 + 300 + 1000);
    expect(plannedShotMs(s, { cursor: false })).toBe(700 + 210 + 500 + 300 + 1000);
  });

  it('takes the cross-fades off the sum', () => {
    expect(reelSeconds([5, 4, 3], 0.5)).toBe(11);
    expect(reelSeconds([5], 0.5)).toBe(5);
  });

  it('warns of a reel too long or too short', () => {
    expect(judgeLength(MAX_REEL_SECONDS + 1)).toMatch(/hero loop/);
    expect(judgeLength(2)).toMatch(/too short/);
    expect(judgeLength(12)).toBeNull();
  });
});

describe('the geometry', () => {
  const viewport = { width: 1366, height: 768 };

  it('grows a rectangle to the aspect round its centre', () => {
    const [x, y, w, h] = fitRect([600, 300, 100, 100], 16 / 9, viewport);
    expect(w / h).toBeCloseTo(16 / 9, 5);
    expect(h).toBe(100);
    expect(x + w / 2).toBeCloseTo(650, 5);
    expect(y + h / 2).toBeCloseTo(350, 5);
  });

  it('keeps it inside the window', () => {
    const [x, y, w, h] = fitRect([0, 0, 200, 100], 2, viewport);
    expect([x, y, w, h]).toEqual([0, 0, 200, 100]);
    const edge = fitRect([1300, 700, 60, 60], 1, viewport);
    expect(edge[0] + edge[2]).toBeLessThanOrEqual(1366);
    expect(edge[1] + edge[3]).toBeLessThanOrEqual(768);
  });

  it('shrinks the whole window into a tall reel round the focus', () => {
    const [x, , w, h] = fitRect([0, 0, 1366, 768], 0.75, viewport, [200, 300]);
    expect(h).toBeCloseTo(768, 5);
    expect(w).toBeCloseTo(576, 5);
    expect(x).toBe(0);
    const centred = fitRect([0, 0, 1366, 768], 0.75, viewport);
    expect(centred[0]).toBeCloseTo(395, 5);
  });

  it('sets the window in the reel', () => {
    const wide = frameBox({ width: 1920, height: 1080 }, viewport, 0.08);
    expect(wide.width / wide.height).toBeCloseTo(1366 / 768, 5);
    expect(wide.height).toBeLessThanOrEqual(1080 * 0.84 + 1e-9);
    expect(wide.x).toBeCloseTo((1920 - wide.width) / 2, 5);
    const tall = frameBox({ width: 1080, height: 1440 }, viewport, 0.08, { fill: true });
    expect(tall.width).toBeCloseTo(1080 * 0.84, 5);
    expect(tall.height).toBeCloseTo(1440 * 0.84, 5);
  });

  it('eases in and out', () => {
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    expect(ease(0.5)).toBeCloseTo(0.5, 5);
    expect(ease(0.1)).toBeLessThan(0.1);
    expect(ease(-1)).toBe(0);
  });
});

describe('timeline', () => {
  const viewport = { width: 1366, height: 768 };
  const full = [0, 0, 1366, 768];
  const shots = [
    { name: 'a', frames: 50, from: full, to: [100, 100, 400, 225] },
    { name: 'b', frames: 40, from: full, to: full },
  ];
  const frames = timeline(shots, { fps: 25, transition: 0.4, aspect: 1366 / 768, viewport });

  it('overlaps the shots by the cross-fade', () => {
    expect(frames).toHaveLength(50 + 40 - 10);
    expect(frames[0].layers).toHaveLength(1);
    expect(frames[40].layers.map((l) => l.shot)).toEqual([0, 1]);
    expect(frames[39].layers).toHaveLength(1);
    expect(frames[50].layers.map((l) => l.shot)).toEqual([1]);
  });

  it('fades the later shot in, the earlier one stays whole', () => {
    expect(frames[40].layers[0].opacity).toBe(1);
    expect(frames[40].layers[1].opacity).toBe(0);
    expect(frames[45].layers[1].opacity).toBeCloseTo(0.5, 5);
    expect(frames[50].layers[0].opacity).toBe(1);
  });

  it('zooms from `from` to `to` over the shot', () => {
    expect(frames[0].layers[0].rect).toEqual(full);
    const last = frames[49].layers[0].rect;
    expect(last[2] / last[3]).toBeCloseTo(1366 / 768, 2);
    expect(last[0]).toBeCloseTo(100, 0);
  });

  it('cuts with no fade', () => {
    expect(timeline(shots, { fps: 25, transition: 0, aspect: 1366 / 768, viewport })).toHaveLength(90);
  });
});

describe('the pages and code it runs', () => {
  const { script } = validateScript({
    text: 'soft',
    shots: [shot({ setup: [{ click: { text: 'Atelier Morel' } }], steps: [{ type: { label: 'Note', value: 'ok' } }, { press: 'Enter' }], to: { text: 'Sent' } })],
  });

  it('names the raw frames as the recorder writes them', () => {
    expect(rawFrameName('open-invoice', 0)).toBe('raw/open-invoice/00001.jpg');
  });

  it('records at the script viewport and pixel ratio', () => {
    expect(recordConfig(script)).toEqual({ browser: { contextOptions: { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 } } });
  });

  it('writes recording code that parses and holds the clock', () => {
    const code = recordCode({ script, base: 'http://localhost:4799/', outDir: '/tmp/o', hideCss: '.toolbar{display:none}' });
    expect(() => new Function(`return (${code});`)).not.toThrow();
    expect(code).toContain('http://localhost:4799/invoices/');
    expect(code).toContain('page.clock.install()');
    expect(code).toContain('page.clock.runFor(step)');
    expect(code).toContain('const step = 40.0000');
    expect(code).toContain('.toolbar{display:none}');
    expect(code).toContain("text-shadow");
    expect(code).toContain("'/raw/'");
  });

  it('draws the reel on a page that parses', () => {
    const box = frameBox({ width: 1920, height: 1080 }, script.viewport, 0.08);
    const html = composeHtml({ size: { width: 1920, height: 1080 }, ground: '#111', frame: script.frame, box, shots: [{ name: 'open-invoice' }], viewport: script.viewport });
    expect(html).toContain('width: 1920px; height: 1080px');
    expect(html).toContain('data-shot="open-invoice"');
    const js = /<script>([\s\S]*)<\/script>/.exec(html)[1];
    expect(() => new Function(js)).not.toThrow();
    const code = composeCode({ url: 'file:///tmp/o/compose-wide.html', size: { width: 1920, height: 1080 }, frames: [{ layers: [] }], outDir: '/tmp/o/frames-wide' });
    expect(() => new Function(`return (${code});`)).not.toThrow();
    expect(code).toContain('/tmp/o/frames-wide');
  });
});
