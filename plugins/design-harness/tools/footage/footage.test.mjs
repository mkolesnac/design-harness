import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { afterAll, describe, expect, test } from 'vitest'

import { DEFAULTS } from '../../lib/defaults.mjs'
import { ffmpegAvailable } from '../../lib/ffmpeg.mjs'
import { BIN, cleanup, tempDir } from '../../tests/helpers.mjs'

import {
  DEFAULT_TALL,
  DEFAULT_WIDE,
  cropFor,
  STILL_FLOOR,
  encodeArgs,
  findLoop,
  fitToBudget,
  frameDiff,
  judgeFootage,
  loopFilter,
  loopFps,
  parseDuration,
  parseFps,
  resolveFootageOptions,
  resolveStretch,
} from './footageLib.mjs'

afterAll(cleanup)

const PROBE = [
  "Input #0, mov,mp4,m4a,3gp,3g2,mj2, from 'src.mp4':",
  '  Duration: 00:00:21.16, start: 0.000000, bitrate: 1033 kb/s',
  '  Stream #0:0[0x1](und): Video: h264 (High) (avc1 / 0x31637661), yuv420p(progressive), 1920x1080, 1000 kb/s, 29.97 fps, 29.97 tbr, 30k tbn (default)',
].join('\n')

describe('options', () => {
  test('defaults: the whole source, a one-second blend, the two cuts at their sizes and budgets', () => {
    expect(resolveFootageOptions({})).toEqual({
      start: 0,
      length: null,
      fade: 1,
      wide: DEFAULT_WIDE,
      tall: DEFAULT_TALL,
      focus: { x: 0.5, y: 0.5 },
      tallFocus: { x: 0.5, y: 0.5 },
      wideKB: DEFAULTS.video.wideKB,
      tallKB: DEFAULTS.video.tallKB,
      fps: null,
      noTall: false,
      tallSource: null,
      findLoop: false,
    })
  })

  test('takes the tall cut from a second source where one is named', () => {
    expect(resolveFootageOptions({ 'tall-source': 'reel.tall.mp4' }).tallSource).toBe('reel.tall.mp4')
    expect(() => resolveFootageOptions({ 'tall-source': true })).toThrow(/names a video file/)
    expect(() => resolveFootageOptions({ 'tall-source': 'reel.tall.mp4', 'no-tall': true })).toThrow(/cannot go together/)
  })

  test('reads every flag, the tall focus defaulting to the focus', () => {
    const o = resolveFootageOptions({
      start: '2.5', length: '12', fade: '0', wide: '1920x850', tall: '1080x1440',
      focus: '0.3,0.6', 'wide-kb': '2500', 'tall-kb': '1200', fps: '24', 'no-tall': true,
    })
    expect(o).toMatchObject({ start: 2.5, length: 12, fade: 0, wide: { width: 1920, height: 850 }, tall: { width: 1080, height: 1440 }, wideKB: 2500, tallKB: 1200, fps: 24, noTall: true })
    expect(o.tallFocus).toEqual({ x: 0.3, y: 0.6 })
    expect(resolveFootageOptions({ focus: '0.3,0.6', 'tall-focus': '0.7,0.5' }).tallFocus).toEqual({ x: 0.7, y: 0.5 })
  })

  test('refuses what it cannot cut', () => {
    expect(() => resolveFootageOptions({ wide: '1920' })).toThrow(/--wide must be WIDTHxHEIGHT/)
    expect(() => resolveFootageOptions({ tall: '721x960' })).toThrow(/even sides/)
    expect(() => resolveFootageOptions({ focus: '1.2,0.5' })).toThrow(/--focus/)
    expect(() => resolveFootageOptions({ length: '0' })).toThrow(/--length/)
    expect(() => resolveFootageOptions({ start: '-1' })).toThrow(/--start/)
    expect(() => resolveFootageOptions({ 'wide-kb': '10' })).toThrow(/--wide-kb/)
    expect(() => resolveFootageOptions({ fps: '60' })).toThrow(/--fps/)
  })
})

describe('the probe', () => {
  test('reads the duration and the frame rate', () => {
    expect(parseDuration(PROBE)).toBeCloseTo(21.16)
    expect(parseFps(PROBE)).toBeCloseTo(29.97)
    expect(() => parseDuration('nothing here')).toThrow(/no duration/)
    expect(parseFps('no stream')).toBeNull()
  })

  test("the loop keeps the source's rate, capped at 30, or 25 when unknown", () => {
    expect(loopFps(null, 29.97)).toBe(30)
    expect(loopFps(null, 59.94)).toBe(30)
    expect(loopFps(null, 24)).toBe(24)
    expect(loopFps(null, null)).toBe(25)
    expect(loopFps(20, 60)).toBe(20)
  })
})

describe('the stretch and the loop', () => {
  test('the rest of the source by default; the loop is the stretch less the blend', () => {
    expect(resolveStretch({ start: 1, length: null, fade: 1 }, 21.16)).toEqual({ start: 1, length: 20.16, fade: 1, loopSeconds: 19.16 })
    expect(resolveStretch({ start: 0, length: 8, fade: 0 }, 21.16).loopSeconds).toBe(8)
  })

  test('refuses a stretch past the end, or too short to blend', () => {
    expect(() => resolveStretch({ start: 30, length: null, fade: 1 }, 21.16)).toThrow(/past the end/)
    expect(() => resolveStretch({ start: 15, length: 10, fade: 1 }, 21.16)).toThrow(/runs past/)
    expect(() => resolveStretch({ start: 0, length: 2, fade: 1 }, 21.16)).toThrow(/longer than twice --fade/)
  })

  test("the blend lays the stretch's first seconds over its last ones", () => {
    expect(loopFilter({ start: 1, length: 6, fade: 1 }, 25)).toBe(
      '[0:v]trim=start=1:duration=6,setpts=PTS-STARTPTS,fps=25,split[a][b];' +
        '[a]trim=start=1,setpts=PTS-STARTPTS[main];' +
        '[b]trim=duration=1,setpts=PTS-STARTPTS[head];' +
        '[main][head]xfade=transition=fade:duration=1:offset=4,format=yuv420p[loop]',
    )
    expect(loopFilter({ start: 2, length: 8, fade: 0 }, 24)).toBe('[0:v]trim=start=2:duration=8,setpts=PTS-STARTPTS,fps=24[loop]')
  })
})

describe('the cuts', () => {
  test('a wide cut covers the frame and keeps the focus in view, clamped to the edge', () => {
    const src = { width: 3840, height: 2160 }
    expect(cropFor(src, { width: 1920, height: 850 }, { x: 0.5, y: 0.5 })).toEqual({
      filter: 'scale=1920:1080:flags=lanczos,crop=1920:850:0:115',
      upscaled: false,
      scale: 0.5,
    })
    expect(cropFor(src, { width: 1920, height: 850 }, { x: 0.5, y: 0 }).filter).toBe('scale=1920:1080:flags=lanczos,crop=1920:850:0:0')
  })

  test('a tall cut from a wide source crops round the focus', () => {
    const c = cropFor({ width: 1920, height: 1080 }, { width: 720, height: 960 }, { x: 0.25, y: 0.5 })
    expect(c.filter).toBe('scale=1706:960:flags=lanczos,crop=720:960:67:0')
    expect(cropFor({ width: 1920, height: 1080 }, { width: 720, height: 960 }, { x: 0, y: 0.5 }).filter).toMatch(/crop=720:960:0:0$/)
    expect(cropFor({ width: 1920, height: 1080 }, { width: 720, height: 960 }, { x: 1, y: 0.5 }).filter).toMatch(/crop=720:960:986:0$/)
  })

  test('a source smaller than its cut is marked upscaled', () => {
    expect(cropFor({ width: 1280, height: 720 }, { width: 1920, height: 1080 }, { x: 0.5, y: 0.5 }).upscaled).toBe(true)
  })

  test('both encodings are silent and BT.709; the MP4 starts fast', () => {
    const webm = encodeArgs('webm', 37)
    const mp4 = encodeArgs('mp4', 26)
    expect(webm).toEqual(expect.arrayContaining(['-an', 'libvpx-vp9', '37', 'bt709']))
    expect(mp4).toEqual(expect.arrayContaining(['-an', 'libx264', '26', '+faststart']))
    expect(() => encodeArgs('gif', 1)).toThrow()
  })

  test('the ladder stops at the first rung under the budget, and marks a miss past the last', () => {
    const sizes = { 33: 4000, 37: 3100, 41: 2900 }
    const tried = []
    const fit = fitToBudget([33, 37, 41, 45], 3000 / 1024, (crf) => (tried.push(crf), sizes[crf]))
    expect(fit).toEqual({ crf: 41, bytes: 2900, over: false })
    expect(tried).toEqual([33, 37, 41])
    expect(fitToBudget([33, 37], 1, () => 5000)).toEqual({ crf: 37, bytes: 5000, over: true })
  })

  test('warns of a loop that reads as a still', () => {
    const still = { movingArea: STILL_FLOOR / 10, peakFrameArea: 0, biggestStep: 0, seam: 0 }
    expect(judgeFootage(still, { upscaled: false, over: false, budgetKB: 3000, name: 'wide', sourceWidth: 1920 })).toEqual([
      expect.stringMatching(/a visitor sees a still/),
    ])
  })

  test('warns of a jump inside the loop, at its seam, a soft enlargement and a missed budget', () => {
    const calm = { movingArea: 0.9, peakFrameArea: 0.5, biggestStep: 0.05, seam: 0.01 }
    expect(judgeFootage(calm, { upscaled: false, over: false, budgetKB: 3000, name: 'wide', sourceWidth: 1920 })).toEqual([])
    const bad = judgeFootage({ ...calm, biggestStep: 0.4, seam: 0.2 }, { upscaled: true, over: true, budgetKB: 3000, name: 'wide', sourceWidth: 1280 })
    expect(bad).toHaveLength(4)
    expect(bad.join('\n')).toMatch(/a cut or a jump/)
    expect(bad.join('\n')).toMatch(/the loop will jump/)
    expect(bad.join('\n')).toMatch(/1280 px wide source/)
    expect(bad.join('\n')).toMatch(/--wide/)
  })
})

describe('finding the loop', () => {
  test('--find-loop needs a --length and a fade, and picks the start itself', () => {
    expect(resolveFootageOptions({ 'find-loop': true, length: '8' })).toMatchObject({ findLoop: true, length: 8, fade: 1 })
    expect(() => resolveFootageOptions({ 'find-loop': true })).toThrow(/needs --length/)
    expect(() => resolveFootageOptions({ 'find-loop': true, length: '8', start: '2' })).toThrow(/leave out --start/)
    expect(() => resolveFootageOptions({ 'find-loop': true, length: '8', fade: '0' })).toThrow(/--fade above 0/)
  })

  // One-pixel frames: each frame is its brightness, so the seam is 0 where the
  // frames that meet are equal and 1 where they differ.
  const clip = (values) => values.map((v) => Uint8Array.of(v))
  const diff = (a, b) => frameDiff(a, b, 8)

  test('frameDiff counts the pixels that differ past the threshold', () => {
    expect(frameDiff(Uint8Array.of(100, 100, 100, 100), Uint8Array.of(108, 109, 0, 100), 8)).toBe(0.5)
  })

  test('takes the stretch whose end meets its start, the longest of the equally clean', () => {
    // 1 fps, 12 s: a curtain at rest (10) billows in at 4 s and stays in (200).
    const frames = clip([10, 10, 10, 10, 200, 200, 200, 200, 200, 200, 200, 200])
    const found = findLoop(frames, 1, { minLength: 4, fade: 1, step: 1, diff })
    expect(found).toMatchObject({ start: 4, length: 8, seam: 0 })
    expect(found.best[0].seam).toBe(0)
  })

  test('takes no stretch longer than its longest', () => {
    const frames = clip(Array(40).fill(10))
    expect(findLoop(frames, 1, { minLength: 4, maxLength: 21, fade: 1, step: 1, diff }).length).toBe(21)
  })

  test('a source shorter than --length is refused', () => {
    expect(() => findLoop(clip([1, 2, 3]), 1, { minLength: 8, fade: 1, step: 1, diff })).toThrow(/shorter than --length 8 s/)
  })
})

describe('the CLI', () => {
  test('prints its usage, and refuses to start without ffmpeg, naming it', () => {
    const dir = tempDir()
    writeFileSync(join(dir, 'src.mp4'), 'x')
    const usage = spawnSync(process.execPath, [BIN, 'footage', join(dir, 'src.mp4')], { encoding: 'utf8' })
    expect(usage.status).toBe(1)
    expect(usage.stderr).toMatch(/^Usage: design-harness footage/)
    const r = spawnSync(process.execPath, [BIN, 'footage', join(dir, 'src.mp4'), join(dir, 'out')], {
      encoding: 'utf8',
      env: { ...process.env, DESIGN_HARNESS_FFMPEG: '/nonexistent/ffmpeg' },
    })
    expect(r.status).toBe(1)
    expect(r.stderr).toMatch(/footage needs ffmpeg on PATH/)
  })

  test.skipIf(!ffmpegAvailable())('makes both cuts of a real clip, each under its budget, with a clean loop', () => {
    const dir = tempDir()
    const src = join(dir, 'src.mp4')
    spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=25:duration=5', '-c:v', 'libx264', src])
    const base = join(dir, 'out', 'hero')
    const r = spawnSync(process.execPath, [BIN, 'footage', src, base, '--start', '0.5', '--length', '4', '--wide', '320x180', '--tall', '120x160', '--wide-kb', '400', '--tall-kb', '200'], { encoding: 'utf8' })
    expect(r.stderr).toBe('')
    expect(r.status).toBe(0)
    expect(r.stdout).toMatch(/a 3\.00 s loop at 25 fps/)
    for (const cut of ['wide', 'tall']) {
      for (const ext of ['webm', 'mp4', 'poster.webp', 'frames.png']) expect(existsSync(`${base}.${cut}.${ext}`)).toBe(true)
      expect(readdirSync(`${base}.${cut}.frames`)).toHaveLength(8)
    }
    const manifest = JSON.parse(readFileSync(`${base}.json`, 'utf8'))
    expect(manifest.cuts.map((c) => c.size)).toEqual(['320x180', '120x160'])
    expect(manifest.cuts[0].webm.kb).toBeLessThanOrEqual(400)
    // A clean loop's seam is one more step: no bigger than its largest frame-to-frame change.
    expect(manifest.cuts[0].metrics.seam).toBeLessThanOrEqual(manifest.cuts[0].metrics.biggestStep)
    expect(existsSync(`${base}.tmp`)).toBe(false)
  }, 120000)

  test.skipIf(!ffmpegAvailable())('--find-loop finds the stretch and says which it took', () => {
    const dir = tempDir()
    const src = join(dir, 'src.mp4')
    spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=size=320x180:rate=12:duration=5', '-c:v', 'libx264', src])
    const base = join(dir, 'out', 'hero')
    const r = spawnSync(process.execPath, [BIN, 'footage', src, base, '--find-loop', '--length', '3', '--no-tall', '--wide', '320x180', '--wide-kb', '400'], { encoding: 'utf8' })
    expect(r.stderr).toBe('')
    expect(r.status).toBe(0)
    expect(r.stdout).toMatch(/Found the loop: from [\d.]+ s for [\d.]+ s/)
    const manifest = JSON.parse(readFileSync(`${base}.json`, 'utf8'))
    expect(manifest.stretch.length).toBeGreaterThanOrEqual(3)
  }, 120000)
})
