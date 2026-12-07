import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { afterAll, describe, expect, test } from 'vitest'

import { BIN, cleanup, tempDir } from '../../tests/helpers.mjs'

import {
  blendTowardFirst,
  boxesMask,
  clipFilter,
  compositeFrame,
  coreMask,
  dilate,
  footprintMask,
  maskCoverage,
  motionMask,
  parseClipSpec,
  resolveMaskedOptions,
  seamWeight,
  unionMasks,
} from './maskedClipLib.mjs'

afterAll(cleanup)

// A 6 × 4 still: every pixel grey 100, except a 2 × 2 "plant" at (2,1)-(3,2)
// in green. RGB buffers.
const W = 6
const H = 4
function rgb(fill) {
  const buf = new Uint8Array(W * H * 3)
  for (let p = 0; p < W * H; p++) buf.set(fill(p % W, Math.floor(p / W)), p * 3)
  return buf
}
const inPlant = (x, y) => x >= 2 && x <= 3 && y >= 1 && y <= 2
const still = rgb((x, y) => (inPlant(x, y) ? [40, 160, 60] : [100, 100, 100]))
const without = rgb(() => [100, 100, 100])

describe('parseClipSpec', () => {
  test('reads the path, the crop, several boxes and the full flag', () => {
    expect(parseClipSpec('/tmp/a.mp4@50,20,270,480@108,28,184,160;108,196,184,398@full')).toEqual({
      path: '/tmp/a.mp4',
      left: 50,
      top: 20,
      width: 270,
      height: 480,
      boxes: [
        { x0: 108, y0: 28, x1: 184, y1: 160 },
        { x0: 108, y0: 196, x1: 184, y1: 398 },
      ],
      full: true,
    })
    expect(parseClipSpec('a.mp4@0,0,10,10@0,0,10,10').full).toBe(false)
  })

  test('rejects a malformed spec', () => {
    expect(() => parseClipSpec('a.mp4@0,0,10')).toThrow(/needs/)
    expect(() => parseClipSpec('a.mp4@0,0,10,10@0,0,10')).toThrow(/4 integers/)
    expect(() => parseClipSpec('a.mp4@0,0,10,10@5,5,5,10')).toThrow(/x1 > x0/)
    expect(() => parseClipSpec('a.mp4@0,0,0,10@0,0,10,10')).toThrow(/positive/)
    expect(() => parseClipSpec('a.mp4@0,0,10,10@0,0,10,10@half')).toThrow(/Unknown clip kind/)
  })
})

describe('masks', () => {
  test('boxesMask sets the box and clips it to the frame', () => {
    const m = boxesMask([{ x0: 4, y0: 2, x1: 9, y1: 9 }], W, H)
    expect(maskCoverage(m)).toBeCloseTo(4 / 24)
    expect(m[2 * W + 4]).toBe(255)
    expect(m[2 * W + 3]).toBe(0)
  })

  test('footprintMask finds the thing against the still without it, inside the boxes only', () => {
    const all = footprintMask(still, without, [{ x0: 0, y0: 0, x1: W, y1: H }], W, H)
    expect([...all].filter((v) => v).length).toBe(4)
    expect(all[1 * W + 2]).toBe(255)
    const half = footprintMask(still, without, [{ x0: 0, y0: 0, x1: 3, y1: H }], W, H)
    expect([...half].filter((v) => v).length).toBe(2)
  })

  test('dilate grows a pixel into a disc and radius 0 copies', () => {
    const one = new Uint8Array(W * H)
    one[1 * W + 2] = 255
    const grown = dilate(one, W, H, 1)
    expect([...grown].filter((v) => v).length).toBe(5) // a plus shape
    expect(grown[0 * W + 2]).toBe(255)
    expect(grown[0 * W + 1]).toBe(0)
    const copy = dilate(one, W, H, 0)
    expect(copy).toEqual(one)
    expect(copy).not.toBe(one)
  })

  test('motionMask marks only allowed pixels that change in a sampled frame', () => {
    // A 2 × 2 clip placed at (2,1): three frames; pixel (0,0) changes in frame 2, (1,1) in frame 1 only.
    const cw = 2
    const ch = 2
    const frames = new Uint8Array(cw * ch * 3 * 3).fill(50)
    frames[2 * (cw * ch * 3) + 0] = 200 // frame 2, pixel 0, red
    frames[1 * (cw * ch * 3) + 3 * 3] = 200 // frame 1, pixel 3
    const clip = { frames, width: cw, height: ch, left: 2, top: 1 }
    const allowed = boxesMask([{ x0: 0, y0: 0, x1: W, y1: H }], W, H)
    const m = motionMask(clip, allowed, W, H, { every: 2 })
    expect(m[1 * W + 2]).toBe(255) // pixel 0 → still (2,1), moved in frame 2 (sampled)
    expect(m[2 * W + 3]).toBe(0) // pixel 3 moved only in frame 1, not sampled
    const none = motionMask(clip, new Uint8Array(W * H), W, H, { every: 2 })
    expect(maskCoverage(none)).toBe(0)
  })

  test('coreMask without a footprint is motion inside the boxes; with one it is footprint plus nearby motion', () => {
    const cw = 2
    const ch = 2
    // One frame pair: the clip's pixel 1 (still (3,1)) moves; pixel 0 is static.
    const frames = new Uint8Array(cw * ch * 3 * 2).fill(50)
    frames[1 * (cw * ch * 3) + 3] = 250
    const clip = { frames, width: cw, height: ch, left: 2, top: 1 }
    const allowed = boxesMask([{ x0: 2, y0: 1, x1: 4, y1: 3 }], W, H)
    const motionOnly = coreMask({ footprint: null, allowed, clip, width: W, height: H, near: 0 })
    expect([...motionOnly].filter((v) => v).length).toBe(1)
    const footprint = footprintMask(still, without, [{ x0: 2, y0: 1, x1: 4, y1: 3 }], W, H)
    const withFootprint = coreMask({ footprint, allowed, clip, width: W, height: H, near: 1 })
    expect([...withFootprint].filter((v) => v).length).toBe(4) // the footprint itself; the moving pixel is already in it
  })

  test('unionMasks keeps the larger value per pixel', () => {
    const a = Uint8Array.from([0, 100, 255, 0])
    const b = Uint8Array.from([10, 50, 0, 0])
    expect([...unionMasks(a, b)]).toEqual([10, 100, 255, 0])
  })
})

describe('compositing', () => {
  test('compositeFrame mixes the clip in by the soft mask and leaves the rest the ground', () => {
    const cw = 1
    const ch = 1
    const frames = Uint8Array.from([200, 200, 200, 0, 0, 0]) // two frames of one pixel
    const mask = new Float32Array(W * H)
    mask[1 * W + 2] = 0.5
    const clip = { frames, width: cw, height: ch, left: 2, top: 1, mask }
    const out = Buffer.alloc(W * H * 3)
    compositeFrame(out, still, [clip], 0, W, H)
    expect([...out.subarray((1 * W + 2) * 3, (1 * W + 2) * 3 + 3)]).toEqual([120, 180, 130]) // (40+200)/2, (160+200)/2, (60+200)/2
    expect([...out.subarray(0, 3)]).toEqual([100, 100, 100])
    compositeFrame(out, still, [clip], 1, W, H)
    expect([...out.subarray((1 * W + 2) * 3, (1 * W + 2) * 3 + 3)]).toEqual([20, 80, 30])
  })

  test('blendTowardFirst and seamWeight land the last frame on the first inside the mask', () => {
    const first = Uint8Array.from([0, 0, 0, 10, 10, 10])
    const frame = Uint8Array.from([100, 100, 100, 90, 90, 90])
    const mask = Uint8Array.from([255, 0])
    blendTowardFirst(frame, first, mask, 0.5)
    expect([...frame]).toEqual([50, 50, 50, 90, 90, 90])
    expect(seamWeight(0, 24, 12)).toBe(0)
    expect(seamWeight(11, 24, 12)).toBe(0)
    expect(seamWeight(12, 24, 12)).toBeCloseTo(1 / 13)
    expect(seamWeight(23, 24, 12)).toBeCloseTo(12 / 13)
  })
})

describe('options and filters', () => {
  test('resolveMaskedOptions defaults and bounds', () => {
    expect(resolveMaskedOptions({})).toEqual({ slow: 1, near: 10, seam: 12, fps: 24, without: null })
    expect(resolveMaskedOptions({ slow: '2', near: '6', seam: '8', fps: '30', without: '/x.png' })).toEqual({ slow: 2, near: 6, seam: 8, fps: 30, without: '/x.png' })
    expect(() => resolveMaskedOptions({ slow: '8' })).toThrow(/--slow/)
    expect(() => resolveMaskedOptions({ near: '1.5' })).toThrow(/--near/)
    expect(() => resolveMaskedOptions({ seam: '-1' })).toThrow(/--seam/)
    expect(() => resolveMaskedOptions({ fps: '5' })).toThrow(/--fps/)
    expect(resolveMaskedOptions({ without: true }).without).toBeNull()
  })

  test('clipFilter scales a crop clip, cuts a full clip, and slows only when asked', () => {
    const crop = { left: 50, top: 20, width: 270, height: 480, full: false }
    expect(clipFilter(crop, { stillWidth: 1376, stillHeight: 768 })).toBe('scale=270:480:flags=lanczos')
    expect(clipFilter({ ...crop, full: true }, { stillWidth: 1376, stillHeight: 768 })).toBe('scale=1376:768:flags=lanczos,crop=270:480:50:20')
    expect(clipFilter(crop, { stillWidth: 1376, stillHeight: 768, slow: 2, fps: 24 })).toBe(
      'scale=270:480:flags=lanczos,setpts=2*PTS,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1',
    )
  })
})

describe('the CLI', () => {
  test('refuses to start without ffmpeg on PATH, naming it', () => {
    const dir = tempDir()
    writeFileSync(join(dir, 'still.png'), 'x')
    writeFileSync(join(dir, 'clip.mp4'), 'x')
    const r = spawnSync(process.execPath, [BIN, 'composite-masked', join(dir, 'still.png'), join(dir, 'out'), `${join(dir, 'clip.mp4')}@0,0,10,10@0,0,10,10`], {
      encoding: 'utf8',
      env: { ...process.env, DESIGN_HARNESS_FFMPEG: '/nonexistent/ffmpeg' },
    })
    expect(r.status).toBe(1)
    expect(r.stderr).toMatch(/composite-masked needs ffmpeg on PATH/)
    const usage = spawnSync(process.execPath, [BIN, 'composite-masked', join(dir, 'still.png')], { encoding: 'utf8' })
    expect(usage.status).toBe(1)
    expect(usage.stderr).toMatch(/^Usage: design-harness composite-masked/)
  })
})
