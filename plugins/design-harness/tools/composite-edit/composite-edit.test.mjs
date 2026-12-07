import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

import { afterAll, describe, expect, test } from 'vitest'

import { loadSharp } from '../../lib/deps.mjs'
import { BIN, cleanup, tempDir } from '../../tests/helpers.mjs'

import { boxBlur, boxMask, compositeThrough, matchDark, parseBox, toneTransfer } from './compositeEditLib.mjs'

afterAll(cleanup)

// A 12 × 8 painting, grey 100 everywhere. RGB buffers.
const W = 12
const H = 8
function rgb(fill) {
  const buf = new Uint8Array(W * H * 3)
  for (let p = 0; p < W * H; p++) buf.set(fill(p % W, Math.floor(p / W)), p * 3)
  return buf
}
const painting = rgb(() => [100, 100, 100])

describe('parseBox', () => {
  test('reads l,t,w,h', () => {
    expect(parseBox('1, 2,3,4')).toEqual({ left: 1, top: 2, width: 3, height: 4 })
  })
  test('refuses anything else', () => {
    expect(() => parseBox('1,2,3')).toThrow('four')
    expect(() => parseBox('1,2,0,4', 'keep')).toThrow('--keep')
    expect(() => parseBox('a,b,c,d')).toThrow()
  })
})

describe('boxMask', () => {
  test('is full inside the box, zero outside, and ramps over the feather', () => {
    const m = boxMask(W, H, { left: 2, top: 2, width: 6, height: 4 }, { feather: 2 })
    expect(m[4 * W + 4]).toBe(255) // deep inside: a full feather from every edge
    expect(m[0]).toBe(0) // far outside
    expect(m[2 * W + 2]).toBe(0) // on the edge: the ramp starts at zero
    expect(m[3 * W + 3]).toBe(128) // one px in: halfway
  })
  test('a shorter right feather ends the box earlier', () => {
    const wide = boxMask(W, H, { left: 0, top: 0, width: 8, height: H }, { feather: 4 })
    const tight = boxMask(W, H, { left: 0, top: 0, width: 8, height: H }, { feather: 4, featherRight: 0 })
    expect(wide[4 * W + 6]).toBeLessThan(255)
    expect(tight[4 * W + 6]).toBe(255)
    expect(tight[4 * W + 8]).toBe(0)
  })
  test('a keep box is cut out', () => {
    const m = boxMask(W, H, { left: 0, top: 0, width: W, height: H }, { feather: 0, keep: [{ left: 4, top: 2, width: 4, height: 4 }] })
    expect(m[4 * W + 6]).toBe(0)
    expect(m[0]).toBeGreaterThan(200)
  })
})

describe('boxBlur', () => {
  test('spreads a single pixel over its neighbours and keeps the sum', () => {
    const src = new Uint8Array(W * H)
    src[4 * W + 6] = 255
    const out = boxBlur(src, W, H, 1)
    expect(out[4 * W + 6]).toBe(28)
    expect(out[3 * W + 5]).toBe(28)
    expect(out[0]).toBe(0)
  })
})

describe('toneTransfer', () => {
  test('restores a flat tint the edit lost and leaves the new object alone', () => {
    // The edit is 10 levels paler everywhere, and paints a white "keyboard" at (4,4)-(7,5).
    const edit = rgb((x, y) => (x >= 4 && x <= 7 && y >= 4 && y <= 5 ? [250, 250, 250] : [110, 110, 110]))
    const { out, maxCorrection } = toneTransfer(painting, edit, W, H, { left: 0, top: 0, width: W, height: H }, { threshold: 28, radius: 3 })
    expect(maxCorrection).toBeCloseTo(10, 0)
    expect(out[(1 * W + 1) * 3]).toBe(100) // the tint is back
    expect(out[(4 * W + 5) * 3]).toBe(240) // the keyboard only took the same −10 as its surroundings
  })
})

describe('matchDark', () => {
  test('shifts the dark pixels of the edit box to the mean of the painting box', () => {
    const paintingWithMonitor = rgb((x) => (x < 4 ? [40, 40, 40] : [200, 200, 200]))
    const edit = rgb((x) => (x >= 6 && x < 10 ? [60, 60, 60] : [200, 200, 200]))
    const { out, shift } = matchDark(paintingWithMonitor, edit, W, { left: 6, top: 0, width: 4, height: H }, { left: 0, top: 0, width: 4, height: H })
    expect(shift.map(Math.round)).toEqual([-20, -20, -20])
    expect(out[(2 * W + 7) * 3]).toBe(40)
    expect(out[(2 * W + 1) * 3]).toBe(200) // outside the edit box: untouched
  })
  test('reports nothing to match when a box has no dark pixels', () => {
    const edit = rgb(() => [200, 200, 200])
    expect(matchDark(painting, edit, W, { left: 0, top: 0, width: 4, height: H }, { left: 0, top: 0, width: 4, height: H }).shift).toBeNull()
  })
})

describe('compositeThrough', () => {
  test('takes the edit where the mask is full, the painting where it is empty, and blends between', () => {
    const edit = rgb(() => [200, 200, 200])
    const mask = new Uint8Array(W * H)
    mask[0] = 255
    mask[1] = 128
    const out = compositeThrough(painting, edit, mask)
    expect(out[0]).toBe(200)
    expect(out[3]).toBe(150)
    expect(out[6]).toBe(100)
  })
})

describe('the CLI', () => {
  test('lets the edit through the box only, and writes the check sheet', async () => {
    const sharp = loadSharp()
    const dir = tempDir()
    const flat = (hex) => sharp({ create: { width: 40, height: 30, channels: 3, background: hex } }).png()
    await flat('#646464').toFile(join(dir, 'painting.png'))
    await flat('#c8c8c8').toFile(join(dir, 'edit.png'))
    const r = spawnSync(
      process.execPath,
      [BIN, 'composite-edit', join(dir, 'painting.png'), join(dir, 'edit.png'), join(dir, 'out.png'), '--box', '10,10,20,10', '--feather', '0', '--check', '5,5,30,20'],
      { encoding: 'utf8' },
    )
    expect(r.stderr).toBe('')
    expect(r.status).toBe(0)
    expect(r.stdout).toMatch(/out\.png: 40 × 30, the edit let through on 16\.67 % of the picture/)
    expect(r.stdout).toMatch(/out\.check\.png: the painting \| the result/)
    const { data } = await sharp(join(dir, 'out.png')).raw().toBuffer({ resolveWithObject: true })
    expect(data[0]).toBe(100) // outside the box: the painting's own
    expect(data[(15 * 40 + 20) * 3]).toBe(200) // inside: the edit
  })
})
