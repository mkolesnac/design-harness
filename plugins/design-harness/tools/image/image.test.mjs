import { spawnSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { afterAll, describe, expect, test } from 'vitest'

import { loadConfig } from '../../lib/config.mjs'
import { BIN, FIXTURE_PROFILE, cleanup, makeRepo, tempDir } from '../../tests/helpers.mjs'

import {
  ANIMATE_CLIP_CAP,
  clipCapStatus,
  estimateClipCostUsd,
  validateAnimateBrief,
  EDIT_RULE,
  ENDPOINTS,
  LOOP_RULE,
  MOTION_NEGATIVE_PROMPT,
  MOTION_RULE,
  MOTION_RULE_NATURAL_PACE,
  MOTION_RULE_SCENE,
  SCENE_NEGATIVE_PROMPT,
  NO_TEXT_RULE,
  VIDEO_MODELS,
  buildMotionPrompt,
  buildPrompt,
  resolveStyleLocation,
  buildRequests,
  buildVideoRequests,
  applyLut,
  cubeLut3d,
  detectPaperColour,
  fitAffine,
  fitColourMatch,
  meanAbsDiff,
  clearFaintAlpha,
  extensionFor,
  falKey,
  hexToRgb,
  judgeMotion,
  metricsHeight,
  motionMetrics,
  parseArgs,
  parseVideoSize,
  resolveAnimateOptions,
  resolveOptions,
  runFolderName,
  slugify,
  stretchPixels,
  validateStyle,
  whiteStretchMultipliers,
} from './imageLib.mjs'

afterAll(cleanup)

// The fixture project's image styles (its web surface's recordPaths.imageStyles).
const STYLES_DIR = join(FIXTURE_PROFILE, 'docs', 'design', 'image-styles')

const style = {
  description: 'test',
  prompt: 'Ink drawing.',
  rules: ['No faces.'],
  palette: [
    { hex: '#191c18', name: 'ink' },
    { hex: '#453a7a', name: 'stamp' },
  ],
  defaultEngine: 'vector',
  aspect: '4:3',
  vector: { style: 'vector_illustration/line_art', styleId: null },
}

describe("the fixture project's styles", () => {
  const files = readdirSync(STYLES_DIR).filter((f) => f.endsWith('.json'))
  test('there is at least one', () => {
    expect(files).toContain('ink-line.json')
  })
  for (const file of files) {
    test(`${file} is valid`, () => {
      const parsed = JSON.parse(readFileSync(join(STYLES_DIR, file), 'utf8'))
      expect(() => validateStyle(parsed, file)).not.toThrow()
    })
  }

  test('ink-line builds a vector request with its palette as colours and the no-text rule last', () => {
    const style = validateStyle(JSON.parse(readFileSync(join(STYLES_DIR, 'ink-line.json'), 'utf8')), 'ink-line')
    const [request] = buildRequests({ subject: 'A cup beside a sheet of paper', style, options: resolveOptions(style, {}) })
    expect(request.endpoint).toBe(ENDPOINTS.vector)
    expect(request.body).toMatchObject({ image_size: 'landscape_4_3', style: 'digital_illustration/hand_drawn' })
    expect(request.body.colors).toHaveLength(3)
    expect(request.body.prompt.startsWith('A cup beside a sheet of paper. A quiet hand-drawn illustration')).toBe(true)
    expect(request.body.prompt.endsWith(NO_TEXT_RULE)).toBe(true)
  })
})

describe('parseArgs', () => {
  test('splits positionals from flags, with boolean flags', () => {
    expect(parseArgs(['generate', 'ink-line', 'a pen', '--n', '2', '--dry'])).toEqual({
      positional: ['generate', 'ink-line', 'a pen'],
      flags: { n: '2', dry: true },
    })
  })
})

describe('validateStyle', () => {
  test('rejects a bad palette hex and a missing prompt', () => {
    expect(() =>
      validateStyle({ ...style, prompt: '', palette: [{ hex: 'teal', name: 'x' }] }, 'bad'),
    ).toThrow(/prompt missing.*#rrggbb/)
  })

  test('accepts a style without motion and rejects an empty motion prompt', () => {
    expect(() => validateStyle(style, 'ok')).not.toThrow()
    expect(() => validateStyle({ ...style, motion: { prompt: '' } }, 'bad')).toThrow(/motion/)
  })
})

describe('hexToRgb', () => {
  test('converts', () => {
    expect(hexToRgb('#453a7a')).toEqual({ r: 69, g: 58, b: 122 })
  })
})

describe('buildPrompt', () => {
  test('always ends with the no-text rule', () => {
    expect(buildPrompt('A stack of pages', style, 'vector').endsWith(NO_TEXT_RULE)).toBe(true)
  })

  test('names the palette for the raster engine only, never by hex code', () => {
    const raster = buildPrompt('A stack of pages.', style, 'raster')
    expect(raster).toContain('Use only these colours: ink; stamp.')
    expect(raster).not.toMatch(/#[0-9a-f]{6}/i)
    expect(buildPrompt('A stack of pages.', style, 'vector')).not.toContain('Use only these colours')
  })

  test('does not double the subject full stop', () => {
    expect(buildPrompt('A stack of pages.', style, 'vector')).toMatch(/^A stack of pages\. Ink drawing\./)
  })
})

describe('resolveOptions', () => {
  test('defaults come from the style', () => {
    expect(resolveOptions(style, {})).toEqual({ engine: 'vector', n: 1, aspect: '4:3', seed: undefined })
  })

  test('rejects an aspect the vector engine has no size for', () => {
    expect(() => resolveOptions(style, { aspect: '3:2' })).toThrow(/vector engine/)
    expect(resolveOptions(style, { aspect: '3:2', engine: 'raster' }).aspect).toBe('3:2')
  })

  test('bounds n and seed', () => {
    expect(() => resolveOptions(style, { n: '5' })).toThrow(/--n/)
    expect(() => resolveOptions(style, { seed: '-1' })).toThrow(/--seed/)
  })
})

describe('buildRequests', () => {
  test('vector: one request per image, palette as colours, seeds stepped', () => {
    const requests = buildRequests({
      subject: 'A stack of pages',
      style,
      options: { engine: 'vector', n: 2, aspect: '4:3', seed: 10 },
    })
    expect(requests).toHaveLength(2)
    expect(requests[0].endpoint).toBe(ENDPOINTS.vector)
    expect(requests[0].body).toMatchObject({
      image_size: 'landscape_4_3',
      style: 'vector_illustration/line_art',
      colors: [{ r: 25, g: 28, b: 24 }, { r: 69, g: 58, b: 122 }],
      seed: 10,
    })
    expect(requests[1].body.seed).toBe(11)
  })

  test('vector: a trained style id replaces the base style', () => {
    const [request] = buildRequests({
      subject: 'x',
      style: { ...style, vector: { ...style.vector, styleId: 'abc' } },
      options: { engine: 'vector', n: 1, aspect: '1:1' },
    })
    expect(request.body.style_id).toBe('abc')
    expect(request.body).not.toHaveProperty('style')
  })

  test('raster: one request for n images, edit endpoint only with references', () => {
    const options = { engine: 'raster', n: 3, aspect: '16:9' }
    const [plain] = buildRequests({ subject: 'x', style, options })
    expect(plain.endpoint).toBe(ENDPOINTS.raster)
    expect(plain.body).toMatchObject({ num_images: 3, aspect_ratio: '16:9' })
    expect(plain.body).not.toHaveProperty('image_urls')

    const [withRefs] = buildRequests({ subject: 'x', style, options, referenceDataUris: ['data:image/png;base64,AA'] })
    expect(withRefs.endpoint).toBe(ENDPOINTS.rasterWithRefs)
    expect(withRefs.body.image_urls).toEqual(['data:image/png;base64,AA'])
    expect(withRefs.body.prompt).not.toContain(EDIT_RULE)
  })

  test('raster --edit: the picture goes first, before the references, and the prompt opens with the edit rule', () => {
    const options = { engine: 'raster', n: 3, aspect: '16:9', edit: '/tmp/room.png' }
    const [request] = buildRequests({
      subject: 'The cup becomes a teapot',
      style,
      options,
      referenceDataUris: ['data:image/png;base64,R1', 'data:image/png;base64,R2'],
      editDataUri: 'data:image/png;base64,ED',
    })
    expect(request.endpoint).toBe(ENDPOINTS.rasterWithRefs)
    expect(request.body.image_urls).toEqual(['data:image/png;base64,ED', 'data:image/png;base64,R1', 'data:image/png;base64,R2'])
    expect(request.body.prompt.startsWith(`${EDIT_RULE} The cup becomes a teapot.`)).toBe(true)
    expect(request.body.prompt.endsWith(NO_TEXT_RULE)).toBe(true)
    expect(request.body).toMatchObject({ num_images: 3, aspect_ratio: '16:9' })
  })

  test('raster --edit without references still takes the edit endpoint', () => {
    const [request] = buildRequests({
      subject: 'x',
      style,
      options: { engine: 'raster', n: 1, aspect: '16:9' },
      editDataUri: 'data:image/png;base64,ED',
    })
    expect(request.endpoint).toBe(ENDPOINTS.rasterWithRefs)
    expect(request.body.image_urls).toEqual(['data:image/png;base64,ED'])
  })

  test('--edit is refused for the vector engine', () => {
    expect(() =>
      buildRequests({ subject: 'x', style, options: { engine: 'vector', n: 1, aspect: '4:3' }, editDataUri: 'data:,' }),
    ).toThrow(/raster engine only/)
  })
})

describe('resolveOptions --edit', () => {
  test('carries the path for the raster engine', () => {
    expect(resolveOptions(style, { engine: 'raster', edit: 'room.png' })).toEqual({
      engine: 'raster',
      n: 1,
      aspect: '4:3',
      seed: undefined,
      edit: 'room.png',
    })
  })

  test('refuses the vector engine and a missing path', () => {
    expect(() => resolveOptions(style, { edit: 'room.png' })).toThrow(/raster engine only/)
    expect(() => resolveOptions(style, { engine: 'raster', edit: true })).toThrow(/--edit needs/)
  })

  test('without --edit the options carry no edit key', () => {
    expect(resolveOptions(style, { engine: 'raster' })).not.toHaveProperty('edit')
  })
})

describe('resolveOptions --resolution', () => {
  test('carries a raster resolution and sends it; 1K when absent', () => {
    const options = resolveOptions(style, { engine: 'raster', resolution: '2K' })
    expect(options.resolution).toBe('2K')
    const [request] = buildRequests({ subject: 'A desk', style, options })
    expect(request.body.resolution).toBe('2K')
    const [plain] = buildRequests({ subject: 'A desk', style, options: resolveOptions(style, { engine: 'raster' }) })
    expect(plain.body.resolution).toBe('1K')
    expect(resolveOptions(style, { engine: 'raster' })).not.toHaveProperty('resolution')
  })

  test('refuses an unknown size and the vector engine', () => {
    expect(() => resolveOptions(style, { engine: 'raster', resolution: '8K' })).toThrow(/--resolution/)
    expect(() => resolveOptions(style, { resolution: '2K' })).toThrow(/raster engine only/)
  })
})

describe('extensionFor', () => {
  test('prefers the content type, falls back to the URL', () => {
    expect(extensionFor('image/svg+xml')).toBe('svg')
    expect(extensionFor(undefined, 'https://fal.media/files/x/abc.jpeg')).toBe('jpg')
    expect(extensionFor(undefined, 'https://fal.media/files/x/abc')).toBe('png')
  })
})

// A drawing on noisy paper: r alternates 249/251, g 245/247, b stays 237, with
// a block of ink inside the top-left corner patch and a stroke across the middle.
function paperImage({ width = 60, height = 50, channels = 3 } = {}) {
  const data = new Uint8Array(width * height * channels)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels
      const odd = (x + y) % 2 === 1
      const ink = (x < 10 && y < 10) || y === 25
      data[i] = ink ? 25 : odd ? 251 : 249
      data[i + 1] = ink ? 28 : odd ? 247 : 245
      data[i + 2] = ink ? 24 : 237
      if (channels === 4) data[i + 3] = 200
    }
  }
  return { data, width, height, channels }
}

describe('detectPaperColour', () => {
  test('finds the paper through noise and ink in a corner', () => {
    const { data, width, height, channels } = paperImage()
    expect(detectPaperColour(data, width, height, channels)).toEqual({ r: 250, g: 246, b: 237 })
  })

  test('reads RGBA data, ignoring alpha', () => {
    const { data, width, height, channels } = paperImage({ channels: 4 })
    expect(detectPaperColour(data, width, height, channels)).toEqual({ r: 250, g: 246, b: 237 })
  })

  test('ink filling most of one corner does not win over the other three', () => {
    const width = 40
    const height = 40
    const data = new Uint8Array(width * height * 3).fill(240)
    for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) data.fill(30, (y * width + x) * 3, (y * width + x) * 3 + 3)
    expect(detectPaperColour(data, width, height, 3)).toEqual({ r: 240, g: 240, b: 240 })
  })
})

describe('whiteStretchMultipliers', () => {
  test('maps each paper channel to 255', () => {
    const m = whiteStretchMultipliers({ r: 250, g: 247, b: 237 })
    expect(250 * m.r).toBeCloseTo(255)
    expect(247 * m.g).toBeCloseTo(255)
    expect(237 * m.b).toBeCloseTo(255)
  })

  test('rejects a black channel', () => {
    expect(() => whiteStretchMultipliers({ r: 250, g: 0, b: 237 })).toThrow(/channel g/)
  })
})

describe('clearFaintAlpha', () => {
  test('clears pixels fainter than the floor and keeps the rest, counting only those it changed', () => {
    const data = new Uint8Array([200, 200, 200, 40, 10, 20, 30, 96, 0, 0, 0, 0, 255, 250, 240, 255, 90, 90, 90, 95])
    expect(clearFaintAlpha(data, 96)).toBe(2)
    expect(Array.from(data)).toEqual([0, 0, 0, 0, 10, 20, 30, 96, 0, 0, 0, 0, 255, 250, 240, 255, 0, 0, 0, 0])
  })
})

describe('stretchPixels', () => {
  test('paper goes white, brighter-than-paper clamps, ink barely moves, alpha is kept', () => {
    const m = whiteStretchMultipliers({ r: 250, g: 246, b: 237 })
    const data = new Uint8Array([250, 246, 237, 200, 255, 255, 255, 10, 25, 28, 24, 255])
    expect(Array.from(stretchPixels(data, 4, m))).toEqual([255, 255, 255, 200, 255, 255, 255, 10, 26, 29, 26, 255])
  })

  test('does not change the input', () => {
    const data = new Uint8Array([100, 100, 100])
    stretchPixels(data, 3, { r: 2, g: 2, b: 2 })
    expect(Array.from(data)).toEqual([100, 100, 100])
  })
})

describe('naming', () => {
  test('slugify strips diacritics', () => {
    expect(slugify('Crème brûlée — à la carte')).toBe('creme-brulee-a-la-carte')
  })

  test('run folder carries local time, style and subject', () => {
    expect(runFolderName('ink-line', 'A stack of pages', new Date(2026, 9, 26, 9, 5, 3))).toBe(
      '20261026-090503-ink-line-a-stack-of-pages',
    )
  })
})

describe('animate', () => {
  const uri = 'data:image/png;base64,AAAA'

  test('motion prompt: the movement, the style motion, the camera ban, the loop, no text', () => {
    const prompt = buildMotionPrompt('The curtain sways.', { ...style, motion: { prompt: 'Paint stays still.' } }, true)
    expect(prompt.startsWith('The curtain sways. Paint stays still. ')).toBe(true)
    expect(prompt).toContain(MOTION_RULE)
    expect(prompt).toContain(LOOP_RULE)
    expect(buildMotionPrompt('The curtain sways', style, false)).not.toContain(LOOP_RULE)
    const natural = buildMotionPrompt('The river flows', style, true, true)
    expect(natural).toContain(MOTION_RULE_NATURAL_PACE)
    expect(natural).not.toContain('second look')
    expect(natural).toContain('locked off')
    const scene = buildMotionPrompt('The camera moves slowly along the desk', style, false, false, true)
    expect(scene).toContain(MOTION_RULE_SCENE)
    expect(scene).not.toContain('locked off')
  })

  test('options default to one looping 5 s kling clip and validate per model', () => {
    expect(resolveAnimateOptions({})).toEqual({ model: 'kling', duration: 5, n: 1, loop: true, whiten: false, naturalPace: false, scene: false })
    expect(resolveAnimateOptions({ 'natural-pace': true }).naturalPace).toBe(true)
    expect(resolveAnimateOptions({ scene: true }).scene).toBe(true)
    expect(() => resolveAnimateOptions({ scene: true, 'natural-pace': true })).toThrow(/exclude each other/)
    expect(resolveAnimateOptions({ 'no-loop': true, whiten: true }).loop).toBe(false)
    for (const model of ['kling', 'kling-pro']) {
      expect(resolveAnimateOptions({ model, duration: '3' }).duration).toBe(3)
      expect(resolveAnimateOptions({ model, duration: '15' }).duration).toBe(15)
      expect(() => resolveAnimateOptions({ model, duration: '2' })).toThrow(new RegExp(`--duration for ${model}`))
      expect(() => resolveAnimateOptions({ model, duration: '16' })).toThrow(/3, 4/)
    }
    expect(() => resolveAnimateOptions({ model: 'veo' })).toThrow(/--model/)
    expect(() => resolveAnimateOptions({ n: '3' })).toThrow(/--n/)
  })

  test('the removed model is refused, naming the models offered', () => {
    expect(VIDEO_MODELS).not.toHaveProperty('seedance')
    expect(() => resolveAnimateOptions({ model: 'seedance' })).toThrow('--model must be one of kling, kling-pro')
  })

  test('--seed is refused: neither model takes one', () => {
    expect(() => resolveAnimateOptions({ seed: '7' })).toThrow(/--seed/)
  })

  test.each(['kling', 'kling-pro'])('%s: silent, the still as first and last frame, one request per clip', (model) => {
    const options = resolveAnimateOptions({ model, n: '2', duration: '8' })
    const requests = buildVideoRequests({ motion: 'Steam rises', style, options, imageDataUri: uri })
    expect(requests).toHaveLength(2)
    for (const request of requests) {
      expect(request.endpoint).toBe(VIDEO_MODELS[model].endpoint)
      expect(request.body).toEqual({
        prompt: buildMotionPrompt('Steam rises', style, true),
        start_image_url: uri,
        end_image_url: uri,
        negative_prompt: MOTION_NEGATIVE_PROMPT,
        generate_audio: false,
        duration: '8',
      })
    }
  })

  test('the two models are the standard and the pro render of Kling v3', () => {
    expect(VIDEO_MODELS.kling.endpoint).toBe('fal-ai/kling-video/v3/standard/image-to-video')
    expect(VIDEO_MODELS['kling-pro'].endpoint).toBe('fal-ai/kling-video/v3/pro/image-to-video')
  })

  test('kling: start/end image, camera ban in the negative prompt, no end frame without a loop', () => {
    const options = resolveAnimateOptions({ model: 'kling', 'no-loop': true })
    const [request] = buildVideoRequests({ motion: 'Steam rises', style, options, imageDataUri: uri })
    expect(request.endpoint).toBe(VIDEO_MODELS.kling.endpoint)
    expect(request.body).toMatchObject({ start_image_url: uri, negative_prompt: MOTION_NEGATIVE_PROMPT, generate_audio: false })
    expect(request.body).not.toHaveProperty('end_image_url')
  })

  test('metrics frame height keeps the aspect on an even number', () => {
    expect(metricsHeight(1280, 720)).toBe(270)
    expect(metricsHeight(1024, 768)).toBe(360)
    expect(metricsHeight(1000, 1)).toBe(2)
  })

  // 10 × 10 greyscale frames; `paint` sets the listed pixel indexes.
  const frame = (paint = [], value = 200) => {
    const f = new Uint8Array(100).fill(100)
    for (const i of paint) f[i] = value
    return f
  }

  test('motion metrics: area ever moved, peak at once, biggest step and loop seam', () => {
    const metrics = motionMetrics([frame(), frame([0, 1]), frame([2, 3]), frame()])
    expect(metrics).toEqual({ movingArea: 0.04, peakFrameArea: 0.02, biggestStep: 0.04, seam: 0 })
  })

  test('codec noise under the threshold is not motion', () => {
    expect(motionMetrics([frame(), frame([5], 108)]).movingArea).toBe(0)
    expect(motionMetrics([frame(), frame([5], 109)]).movingArea).toBe(0.01)
  })

  test('judge: quiet loop passes, whole-frame change, invisible motion and a seam are named', () => {
    expect(judgeMotion({ movingArea: 0.08, peakFrameArea: 0.04, biggestStep: 0.01, seam: 0.002 }, { loop: true })).toEqual([])
    const warnings = judgeMotion({ movingArea: 0.9, peakFrameArea: 0.8, biggestStep: 0.3, seam: 0.4 }, { loop: true })
    expect(warnings.join(' ')).toMatch(/not a subtle animation.*jump, not a drift.*loop will visibly jump/)
    const natural = judgeMotion({ movingArea: 0.5, peakFrameArea: 0.3, biggestStep: 0.01, seam: 0 }, { loop: true, naturalPace: true })
    expect(natural).toEqual([expect.stringMatching(/Check the sheet for a camera move/)])
    expect(judgeMotion({ movingArea: 1, peakFrameArea: 1, biggestStep: 0.1, seam: 0 }, { loop: false, scene: true })).toEqual([])
    const asked = { model: 'kling', duration: 5, n: 1, loop: false, scene: true }
    expect(buildVideoRequests({ motion: 'A hand turns the page', style: {}, options: asked, imageDataUri: 'data:,' })[0].body.negative_prompt).toBe(SCENE_NEGATIVE_PROMPT)
    expect(judgeMotion({ movingArea: 0.001, peakFrameArea: 0.001, biggestStep: 0, seam: 0.3 }, { loop: false })).toEqual([
      expect.stringMatching(/will not see it/),
    ])
  })
})

describe('colour match', () => {
  // n pixels of one colour, as interleaved RGB.
  const fill = (n, [r, g, b]) => {
    const out = new Uint8Array(n * 3)
    for (let i = 0; i < out.length; i += 3) out.set([r, g, b], i)
    return out
  }
  const join = (...parts) => {
    const out = new Uint8Array(parts.reduce((sum, p) => sum + p.length, 0))
    let offset = 0
    for (const p of parts) {
      out.set(p, offset)
      offset += p.length
    }
    return out
  }
  // A frame of many colours, so the least-squares fit is well posed.
  const varied = () => {
    const out = new Uint8Array(4096 * 3)
    for (let i = 0; i < 4096; i++) out.set([(i * 37) % 256, (i * 91) % 256, (i * 53) % 256], i * 3)
    return out
  }
  const shift = (data, d) => data.map((v) => Math.min(255, Math.max(0, v + d)))

  test('affine fit recovers an exact gain and offset', () => {
    const source = varied()
    const target = source.map((v, i) => (i % 3 === 0 ? Math.round(v * 0.5 + 20) : v))
    const [red, green] = fitAffine(source, target)
    // Rounding the target to whole levels biases the offset by a quarter.
    const expected = (values) => values.map((v) => expect.closeTo(v, 0))
    expect(red).toEqual(expected([0.5, 0, 0, 20]))
    expect(green).toEqual(expected([0, 1, 0, 0]))
  })

  test('identical frames map to themselves', () => {
    const frame = varied()
    expect(meanAbsDiff(applyLut(frame, fitColourMatch(frame, frame)), frame)).toBeLessThan(1)
  })

  test('a small object the global fit misses is still put back', () => {
    // Mostly paper that the model darkened by 10; one small green object it
    // washed out by 25 more. A global transform follows the paper.
    const paper = fill(4000, [240, 238, 228])
    const green = fill(300, [97, 152, 137])
    const source = join(paper, green)
    const target = join(fill(4000, [250, 248, 238]), fill(300, [72, 127, 112]))
    const matched = applyLut(source, fitColourMatch(source, target))
    expect(Array.from(matched.slice(0, 3))).toEqual([250, 248, 238].map((v) => expect.closeTo(v, -0.5)))
    const greenOut = Array.from(matched.slice(4000 * 3, 4000 * 3 + 3))
    for (const [k, v] of [72, 127, 112].entries()) expect(Math.abs(greenOut[k] - v)).toBeLessThanOrEqual(4)
  })

  test('a colour seen on too few pixels gets little more than the global correction', () => {
    // Three stray pixels the model turned from green to purple (+190 red)
    // must not drag their region of colour along with them.
    const source = join(shift(varied(), -10), fill(3, [10, 200, 10]))
    const target = join(varied(), fill(3, [200, 10, 200]))
    const out = applyLut(source, fitColourMatch(source, target)).slice(-3)
    expect(Math.abs(out[0] - 20)).toBeLessThan(15)
  })

  test('cube file: header, red fastest, white stretch folded in and clamped', () => {
    const lut = { size: 2, table: new Float32Array([0, 0, 0, 255, 0, 0, 0, 255, 0, 255, 255, 0, 0, 0, 255, 255, 0, 255, 0, 255, 255, 250, 250, 250]) }
    const lines = cubeLut3d(lut, { r: 1, g: 1, b: 1.02 }).trim().split('\n')
    expect(lines.slice(0, 4)).toEqual(['TITLE "image-gen colour match"', 'LUT_3D_SIZE 2', 'DOMAIN_MIN 0 0 0', 'DOMAIN_MAX 1 1 1'])
    expect(lines[5]).toBe('1.000000 0.000000 0.000000')
    expect(lines[8]).toBe('0.000000 0.000000 1.000000')
    expect(lines[11]).toBe('0.980392 0.980392 1.000000')
  })
})

describe('validateAnimateBrief', () => {
  const brief = {
    id: 'home-hero-steam',
    still: '/tmp/still.png',
    motion: 'Steam rises from the cup on the desk',
    approved: 'owner, 2026-11-06, design-pass checkpoint',
  }

  test('accepts a complete brief', () => {
    expect(validateAnimateBrief(brief)).toEqual([])
  })

  test('names every missing or empty field', () => {
    expect(validateAnimateBrief({ ...brief, approved: ' ', motion: undefined })).toEqual([
      '"motion" must be a non-empty string.',
      '"approved" must be a non-empty string.',
    ])
  })

  test('refuses an id that is not a slug', () => {
    expect(validateAnimateBrief({ ...brief, id: 'Home hero' })).toEqual(['"id" must be lower-case letters, digits and dashes.'])
  })

  test('refuses anything but an object', () => {
    expect(validateAnimateBrief([])).toEqual(['The brief must be a JSON object.'])
    expect(validateAnimateBrief(null)).toEqual(['The brief must be a JSON object.'])
  })
})

describe('clipCapStatus', () => {
  test("takes the plugin's cap, defaults.images.clipCap", async () => {
    const { config } = await loadConfig({ cwd: makeRepo({ fixture: true }), runUrl: false })
    expect(config.defaults.images.clipCap).toBe(2)
    expect(ANIMATE_CLIP_CAP).toBe(config.defaults.images.clipCap)
    expect(clipCapStatus([{ n: 2 }], 1, { cap: 3 })).toEqual({ used: 2, cap: 3, allowed: true })
    expect(clipCapStatus([{ n: 2 }], 1, { cap: 0 + config.defaults.images.clipCap }).allowed).toBe(false)
  })

  test('allows clips up to the cap', () => {
    expect(clipCapStatus([], 1)).toEqual({ used: 0, cap: ANIMATE_CLIP_CAP, allowed: true })
    expect(clipCapStatus([{ n: 1 }], 1)).toEqual({ used: 1, cap: 2, allowed: true })
    expect(clipCapStatus([], 2).allowed).toBe(true)
  })

  test('refuses a run that would pass the cap', () => {
    expect(clipCapStatus([{ n: 1 }], 2)).toEqual({ used: 1, cap: 2, allowed: false })
    expect(clipCapStatus([{ n: 1 }, { n: 1 }], 1).allowed).toBe(false)
  })

  test('lets the owner lift it explicitly', () => {
    expect(clipCapStatus([{ n: 2 }], 1, { overCap: true }).allowed).toBe(true)
  })
})

describe('estimateClipCostUsd', () => {
  test('prices by model, length and count', () => {
    expect(estimateClipCostUsd({ model: 'kling', duration: 5, n: 1 })).toBe(0.42)
    expect(estimateClipCostUsd({ model: 'kling', duration: 6, n: 2 })).toBe(1.01)
    expect(estimateClipCostUsd({ model: 'kling-pro', duration: 5, n: 1 })).toBe(0.56)
    expect(estimateClipCostUsd({ model: 'kling-pro', duration: 10, n: 2 })).toBe(2.24)
  })
})

describe('resolveStyleLocation', () => {
  test('a bare name is a committed style in the styles folder', () => {
    expect(resolveStyleLocation('ink-line', '/repo/docs/design/image-styles')).toEqual({
      name: 'ink-line',
      json: '/repo/docs/design/image-styles/ink-line.json',
      refs: '/repo/docs/design/image-styles/ink-line/refs',
    })
  })

  test('a path ending in .json is a scratch style, its refs beside it as in the styles folder', () => {
    expect(resolveStyleLocation('/tmp/run/web-direction-b.json', '/repo/docs/design/image-styles')).toEqual({
      name: 'web-direction-b',
      json: '/tmp/run/web-direction-b.json',
      refs: '/tmp/run/web-direction-b/refs',
    })
    expect(resolveStyleLocation('/tmp/run/x.json', null).name).toBe('x')
  })

  test('a bare name without a styles folder (no settings file) is an error', () => {
    expect(() => resolveStyleLocation('ink-line', null)).toThrow(/surfaces\.<s>\.records\.imageStyles/)
  })
})

describe('parseVideoSize', () => {
  test("reads the first video stream's frame size", () => {
    const stderr = [
      "Input #0, matroska,webm, from 'a.webm':",
      '  Duration: N/A, start: 0.000000, bitrate: N/A',
      '  Stream #0:0(eng): Video: vp8, yuv420p(progressive), 2880x1800, SAR 1:1 DAR 8:5, 25 fps, 25 tbr, 1k tbn (default)',
    ].join('\n')
    expect(parseVideoSize(stderr)).toEqual({ width: 2880, height: 1800 })
  })

  test('fails loudly without a video stream', () => {
    expect(() => parseVideoSize('a.webm: No such file or directory')).toThrow(/no video stream/)
  })
})

describe('falKey', () => {
  test('FAL_KEY first, then the key file, else none', () => {
    expect(falKey({ FAL_KEY: ' k1 ' }, () => 'k2')).toBe('k1')
    expect(falKey({}, () => 'k2\n')).toBe('k2')
    expect(falKey({ FAL_KEY: '' }, () => null)).toBeNull()
    expect(falKey({}, () => '  ')).toBeNull()
  })
})

describe('the CLI against the fixture project (nothing is sent)', () => {
  const run = (args, cwd, env = {}) => spawnSync(process.execPath, [BIN, 'image', ...args], { cwd, encoding: 'utf8', env: { ...process.env, ...env } })

  test("styles lists the surface's image styles; --surface picks the surface", () => {
    const repo = makeRepo({ fixture: true })
    const r = run(['styles'], repo)
    expect(r.status).toBe(0)
    expect(r.stdout).toMatch(/^ink-line {2}\[vector; 0 reference image\(s\); vector style not trained\]/)
    expect(run(['styles', '--surface', 'app'], repo).stdout).toMatch(/^ink-line /)
    expect(run(['styles', '--surface', 'nope'], repo).stderr).toMatch(/surfaces\.nope: no such surface/)
  })

  test('without a key, generate stops before any request; without a settings file a bare style name is refused', () => {
    const home = tempDir()
    const r = run(['generate', 'ink-line', 'A pen'], makeRepo({ fixture: true }), { HOME: home, FAL_KEY: '' })
    expect(r.status).toBe(1)
    expect(r.stderr).toMatch(/No fal\.ai key/)
    const outside = run(['generate', 'ink-line', 'A pen'], tempDir(), { HOME: home, FAL_KEY: '' })
    expect(outside.status).toBe(1)
    expect(outside.stderr).toMatch(/surfaces\.<s>\.records\.imageStyles/)
  })
})
