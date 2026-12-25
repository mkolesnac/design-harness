// Pure half of `design-harness image` (image.mjs): argument parsing, style
// validation, prompt and request building, the clip cap, the colour match and
// motion measurements behind `animate`, and the paper detection and white
// stretch `prepare-web` uses. Everything that touches the network or the disk
// lives in image.mjs so this file stays unit-testable (image.test.mjs).

import { basename, dirname, join, resolve } from 'node:path'

import { DEFAULTS } from '../../lib/defaults.mjs'

export const ENGINES = ['vector', 'raster']

export const ENDPOINTS = {
  vector: 'fal-ai/recraft/v3/text-to-image',
  raster: 'fal-ai/nano-banana-2',
  rasterWithRefs: 'fal-ai/nano-banana-2/edit',
  createStyle: 'fal-ai/recraft/v3/create-style',
}

// Image models still mangle lettering — a language's diacritics above all — so
// no generated image may carry it: words go in HTML on top of the picture.
// Appended to every prompt. Saying "no text" is not enough once the subject is
// paperwork: every model tested drew a form's writing as garbled or invented
// words. Telling it what to draw instead is what holds.
export const NO_TEXT_RULE =
  'No text, letters, numbers, labels, signatures or logos anywhere in the image. ' +
  'Wherever writing would appear — on a form, a page, a label or a screen — draw it as loose wavy pen strokes that cannot be read.'

// --edit: the picture to change goes first in image_urls, before the style's
// references, and the prompt opens by saying so. Without "change only", the
// edit endpoint treats the first picture as one more reference and paints a
// new scene in its manner.
export const EDIT_RULE =
  'Edit the first image. Keep it exactly as it is — the same scene, composition, framing, objects, light, colours and brushwork, ' +
  'with its edges and margins where they are — and change only what the following sentence names. ' +
  'Any further images are style references only; take nothing from their content.'

export const MAX_IMAGES = 4
export const MAX_REFERENCES = 5

const ASPECTS = ['21:9', '16:9', '3:2', '4:3', '5:4', '1:1', '4:5', '3:4', '2:3', '9:16']

// Recraft takes a size preset, not a ratio; map the ratios it has a preset for.
const RECRAFT_SIZES = {
  '1:1': 'square_hd',
  '4:3': 'landscape_4_3',
  '16:9': 'landscape_16_9',
  '3:4': 'portrait_4_3',
  '9:16': 'portrait_16_9',
}

const HEX = /^#[0-9a-f]{6}$/i

export function parseArgs(argv) {
  const positional = []
  const flags = {}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (!arg.startsWith('--')) {
      positional.push(arg)
      continue
    }
    const name = arg.slice(2)
    const next = argv[i + 1]
    if (next === undefined || next.startsWith('--')) {
      flags[name] = true
    } else {
      flags[name] = next
      i++
    }
  }
  return { positional, flags }
}

export function validateStyle(style, name) {
  const errors = []
  if (typeof style.description !== 'string' || !style.description) errors.push('description missing')
  if (typeof style.prompt !== 'string' || !style.prompt) errors.push('prompt missing')
  if (!Array.isArray(style.rules)) errors.push('rules must be an array')
  if (!Array.isArray(style.palette) || style.palette.length === 0) {
    errors.push('palette must be a non-empty array')
  } else {
    for (const entry of style.palette) {
      if (!entry || !HEX.test(entry.hex ?? '') || typeof entry.name !== 'string') {
        errors.push(`palette entry ${JSON.stringify(entry)} needs a #rrggbb hex and a name`)
      }
    }
  }
  if (!ENGINES.includes(style.defaultEngine)) errors.push(`defaultEngine must be one of ${ENGINES.join(', ')}`)
  if (!style.vector || typeof style.vector.style !== 'string') errors.push('vector.style missing')
  if (style.vector && style.vector.styleId !== null && typeof style.vector.styleId !== 'string') {
    errors.push('vector.styleId must be a string or null')
  }
  if (!ASPECTS.includes(style.aspect)) errors.push(`aspect must be one of ${ASPECTS.join(', ')}`)
  if (style.motion !== undefined && (typeof style.motion?.prompt !== 'string' || !style.motion.prompt)) {
    errors.push('motion, when present, needs a non-empty prompt')
  }
  if (errors.length > 0) throw new Error(`Style "${name}" is invalid: ${errors.join('; ')}`)
  return style
}

export function hexToRgb(hex) {
  const value = Number.parseInt(hex.slice(1), 16)
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 }
}

export function buildPrompt(subject, style, engine) {
  const parts = [subject.trim().replace(/\.$/, '') + '.', style.prompt.trim()]
  // Recraft receives the palette as structured colours; the raster model only
  // reads prose, so it gets the palette by name. Never the hex codes: Nano
  // Banana 2 drew „#453a7a" onto the picture as stamp text (2026-10-26).
  if (engine === 'raster') {
    const colours = style.palette.map((p) => p.name).join('; ')
    parts.push(`Use only these colours: ${colours}.`)
  }
  parts.push(...style.rules.map((rule) => rule.trim()))
  parts.push(NO_TEXT_RULE)
  return parts.join(' ')
}

export function resolveOptions(style, flags) {
  const engine = flags.engine ?? style.defaultEngine
  if (!ENGINES.includes(engine)) throw new Error(`--engine must be one of ${ENGINES.join(', ')}`)

  const n = flags.n === undefined ? 1 : Number(flags.n)
  if (!Number.isInteger(n) || n < 1 || n > MAX_IMAGES) throw new Error(`--n must be 1–${MAX_IMAGES}`)

  const aspect = flags.aspect ?? style.aspect
  if (!ASPECTS.includes(aspect)) throw new Error(`--aspect must be one of ${ASPECTS.join(', ')}`)
  if (engine === 'vector' && !RECRAFT_SIZES[aspect]) {
    throw new Error(`The vector engine supports --aspect ${Object.keys(RECRAFT_SIZES).join(', ')} only`)
  }

  let seed
  if (flags.seed !== undefined) {
    seed = Number(flags.seed)
    if (!Number.isInteger(seed) || seed < 0) throw new Error('--seed must be a non-negative integer')
  }

  // --resolution (raster only): the raster model's output size, 1K by default.
  // A wide hero needs more pixels than 1K's ≈ 1584 px at 21 : 9.
  const extra = {}
  if (flags.resolution !== undefined) {
    if (!RASTER_RESOLUTIONS.includes(flags.resolution)) {
      throw new Error(`--resolution must be one of ${RASTER_RESOLUTIONS.join(', ')}`)
    }
    if (engine !== 'raster') throw new Error('--resolution works with the raster engine only (--engine raster)')
    extra.resolution = flags.resolution
  }

  if (flags.edit !== undefined) {
    if (typeof flags.edit !== 'string') throw new Error('--edit needs the path of the picture to change')
    if (engine !== 'raster') throw new Error('--edit works with the raster engine only (--engine raster)')
    return { engine, n, aspect, seed, ...extra, edit: flags.edit }
  }

  return { engine, n, aspect, seed, ...extra }
}

export const RASTER_RESOLUTIONS = ['1K', '2K', '4K']

// Returns the list of queue submissions to make. Recraft documents no
// num_images, so n vector images are n requests; the raster model takes n in
// one request. referenceDataUris are only used by the raster engine — the
// vector engine gets its consistency from a trained style_id instead.
// editDataUri (--edit) is the picture to change: it goes first in image_urls,
// ahead of the references, and the prompt opens with EDIT_RULE.
export function buildRequests({ subject, style, options, referenceDataUris = [], editDataUri }) {
  if (editDataUri !== undefined && options.engine !== 'raster') {
    throw new Error('--edit works with the raster engine only (--engine raster)')
  }
  const base = buildPrompt(subject, style, options.engine)
  const prompt = editDataUri === undefined ? base : `${EDIT_RULE} ${base}`

  if (options.engine === 'vector') {
    const body = {
      prompt,
      image_size: RECRAFT_SIZES[options.aspect],
      colors: style.palette.map((p) => hexToRgb(p.hex)),
    }
    // A trained style replaces the base style; Recraft treats them as exclusive.
    if (style.vector.styleId) body.style_id = style.vector.styleId
    else body.style = style.vector.style
    return Array.from({ length: options.n }, (_, i) => ({
      endpoint: ENDPOINTS.vector,
      body: options.seed === undefined ? body : { ...body, seed: options.seed + i },
    }))
  }

  const body = {
    prompt,
    num_images: options.n,
    aspect_ratio: options.aspect,
    resolution: options.resolution ?? '1K',
    output_format: 'png',
  }
  if (options.seed !== undefined) body.seed = options.seed
  const imageUrls = editDataUri === undefined ? referenceDataUris : [editDataUri, ...referenceDataUris]
  if (imageUrls.length > 0) {
    return [{ endpoint: ENDPOINTS.rasterWithRefs, body: { ...body, image_urls: imageUrls } }]
  }
  return [{ endpoint: ENDPOINTS.raster, body }]
}

export function extensionFor(contentType, url = '') {
  const type = (contentType ?? '').split(';')[0].trim().toLowerCase()
  const byType = {
    'image/svg+xml': 'svg',
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
  }
  if (byType[type]) return byType[type]
  const match = /\.(svg|png|jpe?g|webp)(?:\?|$)/i.exec(url)
  if (match) return match[1].toLowerCase().replace('jpeg', 'jpg')
  return 'png'
}

export function slugify(text, maxLength = 40) {
  const slug = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength)
    .replace(/-+$/, '')
  return slug || 'image'
}

// --- prepare-web.mjs: stretching a drawing's paper to white -----------------
//
// A generated drawing's paper is near the site's paper token but never on it
// (one reference measured rgb 250,247,237), so on the page it reads as a
// pasted rectangle. Mapping the paper colour to pure white lets the page
// print the drawing with mix-blend-mode: multiply, where white becomes whatever
// lies under it and ink stays ink. These helpers take raw interleaved pixel
// data (as sharp's .raw() gives it) and return numbers or a new buffer.

export const PAPER_PATCH_PX = 20

// Paper carries a little noise, so exact colours rarely repeat often enough to
// make "most frequent" meaningful. Pixels are counted in 4-level bins per
// channel; the winner is the mean of the real pixels inside the winning bin, so
// the result is not snapped to a bin edge.
const PAPER_BIN_SHIFT = 2

export function detectPaperColour(data, width, height, channels, patch = PAPER_PATCH_PX) {
  if (channels < 3) throw new Error(`Expected at least 3 channels, got ${channels}`)
  const size = Math.min(patch, width, height)
  const origins = [
    [0, 0],
    [width - size, 0],
    [0, height - size],
    [width - size, height - size],
  ]
  const bins = new Map()
  for (const [x0, y0] of origins) {
    for (let y = y0; y < y0 + size; y++) {
      for (let x = x0; x < x0 + size; x++) {
        const i = (y * width + x) * channels
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        const key = ((r >> PAPER_BIN_SHIFT) << 16) | ((g >> PAPER_BIN_SHIFT) << 8) | (b >> PAPER_BIN_SHIFT)
        const bin = bins.get(key)
        if (bin) {
          bin.count++
          bin.r += r
          bin.g += g
          bin.b += b
        } else {
          bins.set(key, { count: 1, r, g, b })
        }
      }
    }
  }
  let best
  for (const bin of bins.values()) if (!best || bin.count > best.count) best = bin
  return {
    r: Math.round(best.r / best.count),
    g: Math.round(best.g / best.count),
    b: Math.round(best.b / best.count),
  }
}

export function whiteStretchMultipliers(paper) {
  const multipliers = {}
  for (const channel of ['r', 'g', 'b']) {
    const value = paper[channel]
    if (!(value > 0)) throw new Error(`Paper channel ${channel} is ${value}; cannot stretch it to white`)
    multipliers[channel] = 255 / value
  }
  return multipliers
}

// Scales the first three channels by the multipliers, clamped to 255; any
// further channel (alpha) is copied unchanged.
export function stretchPixels(data, channels, multipliers) {
  const out = new Uint8Array(data.length)
  const m = [multipliers.r, multipliers.g, multipliers.b]
  for (let i = 0; i < data.length; i += channels) {
    for (let c = 0; c < channels; c++) {
      out[i + c] = c < 3 ? Math.min(255, Math.round(data[i + c] * m[c])) : data[i + c]
    }
  }
  return out
}

// Clears, in place, every pixel of RGBA data whose alpha is below the floor (all four channels
// to 0), and returns how many it cleared. A generated cutout's faint haze — a soft glow, or a
// painted transparency checkerboard — sits at low alpha around the object.
export function clearFaintAlpha(data, floor) {
  let cleared = 0
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < floor && (data[i] || data[i + 1] || data[i + 2] || data[i + 3])) {
      data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0
      cleared++
    }
  }
  return cleared
}

// --- animate: an approved still into a quiet loop ---------------------------
//
// The motion wanted is ambient: one or two things in a still picture drift,
// sway or glow in a slow seamless loop while the rest stays put — never a
// camera move or a scene, but with `--scene`. Both models take the still as the first frame and,
// for a loop, the same still as the last frame, which is what makes the clip
// loop without a jump.
//
// Two renders of Kling v3, with one request shape: neither locks the camera,
// so the camera ban rides in the negative prompt and in MOTION_RULE; neither
// takes a resolution (the aspect follows the still) or a seed. Both take
// 3–15 whole seconds.

const KLING_DURATIONS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]

export const VIDEO_MODELS = {
  // Default: the standard render, good enough for a picture inside a page.
  kling: {
    endpoint: 'fal-ai/kling-video/v3/standard/image-to-video',
    durations: KLING_DURATIONS,
  },
  // The better render, for a loop that fills the window, where the standard
  // render's softness shows.
  'kling-pro': {
    endpoint: 'fal-ai/kling-video/v3/pro/image-to-video',
    durations: KLING_DURATIONS,
  },
}

export const DEFAULT_VIDEO_MODEL = 'kling'

export const MAX_VIDEOS = 2

// Video models default to cinematic: a push-in, a parallax drift, the light
// changing, a figure walking in. Every one of those has to be ruled out by name
// (`--scene` names what may happen instead).
export const MOTION_RULE =
  'The camera is locked off: no pan, zoom, dolly, tilt, parallax or shake. ' +
  'Only the elements named above move, slowly and slightly; everything else in the picture stays exactly as it is. ' +
  'No new objects, people or light appear, nothing enters or leaves the frame, and the style and colours never change. ' +
  'Calm, unhurried movement, small enough to notice only on a second look.'

// `--natural-pace`: a depth picture's loop or a video section's generated loop
// (`docs/site/pictures.md` → „Depth pictures", „Video sections"), motion that fills the
// window, where „noticed only on a second look" reads as a still: the
// named elements move at the pace they would have if the scene were filmed.
export const MOTION_RULE_NATURAL_PACE =
  'The camera is locked off: no pan, zoom, dolly, tilt, parallax or shake. ' +
  'Only the elements named above move, each at its own natural pace, as it would if the scene were filmed; everything else in the picture stays exactly as it is. ' +
  'No new objects, people or light appear, nothing enters or leaves the frame, and the style and colours never change.'

// `--scene`: a video section's generated loop in which something happens or the camera
// moves (`docs/site/pictures.md` → „Video sections"): the motion text says all of it.
export const MOTION_RULE_SCENE =
  'Exactly what is described above happens, the camera\'s move included, in one unbroken take at a natural, believable pace; a camera whose move is not described stands still. ' +
  'Nothing else appears, enters or changes. People, hands and objects keep their shape and move as they do in life, and the style and colours never change.'

export const LOOP_RULE = 'The last frame is identical to the first, so the clip loops seamlessly.'

export const VIDEO_NO_TEXT_RULE = 'No text, letters or numbers appear at any point.'

export const MOTION_NEGATIVE_PROMPT =
  'camera movement, zoom, pan, dolly, parallax, shake, fast motion, morphing, new objects, people entering, ' +
  'text, flicker, colour shift, lighting change, blur, distortion, low quality'

/** For `--scene`: what a scene may hold (a camera's move, a thing passing) is not ruled out. */
export const SCENE_NEGATIVE_PROMPT = 'cuts, shake, morphing, warped hands, extra limbs, text, flicker, colour shift, blur, distortion, low quality'

export function buildMotionPrompt(motion, style, loop, naturalPace = false, scene = false) {
  const parts = [motion.trim().replace(/\.$/, '') + '.']
  if (style.motion) parts.push(style.motion.prompt.trim())
  parts.push(scene ? MOTION_RULE_SCENE : naturalPace ? MOTION_RULE_NATURAL_PACE : MOTION_RULE)
  if (loop) parts.push(LOOP_RULE)
  parts.push(VIDEO_NO_TEXT_RULE)
  return parts.join(' ')
}

export function resolveAnimateOptions(flags) {
  const model = flags.model ?? DEFAULT_VIDEO_MODEL
  if (!VIDEO_MODELS[model]) throw new Error(`--model must be one of ${Object.keys(VIDEO_MODELS).join(', ')}`)

  const duration = flags.duration === undefined ? 5 : Number(flags.duration)
  if (!VIDEO_MODELS[model].durations.includes(duration)) {
    throw new Error(`--duration for ${model} must be one of ${VIDEO_MODELS[model].durations.join(', ')} seconds`)
  }

  const n = flags.n === undefined ? 1 : Number(flags.n)
  if (!Number.isInteger(n) || n < 1 || n > MAX_VIDEOS) throw new Error(`--n must be 1–${MAX_VIDEOS}`)

  // Refused, not ignored: a caller passing it expects clips it could make again.
  if (flags.seed !== undefined) throw new Error(`--seed is not taken by animate: ${Object.keys(VIDEO_MODELS).join(' and ')} take no seed`)
  if (flags.scene === true && flags['natural-pace'] === true) throw new Error('--scene and --natural-pace exclude each other')

  return { model, duration, n, loop: flags['no-loop'] !== true, whiten: flags.whiten === true, naturalPace: flags['natural-pace'] === true, scene: flags.scene === true }
}

// A clip is the expensive half of a moving picture, so `animate` runs only
// against a brief, the still and one sentence of motion: one the owner approved,
// or, for a depth picture or a video section's generated loop, the one a
// site run writes itself (docs/site/pictures.md → „Depth pictures", „Video
// sections"). A brief gets a capped number of clips, the plugin's
// `defaults.images.clipCap`. A miss at the cap goes back to the owner with the
// frame sheets rather than another paid run, save a depth picture's or a video
// section's, which then stands on its still.
export const ANIMATE_CLIP_CAP = DEFAULTS.images.clipCap

// fal's prices per second of clip with audio off, as animate asks for it
// (the model pages on fal.ai, read 2026-12-17): Kling v3 Standard US$0.084,
// Kling v3 Pro US$0.112.
export const VIDEO_PRICE_PER_SECOND_USD = { kling: 0.084, 'kling-pro': 0.112 }

export function estimateClipCostUsd({ model, duration, n }) {
  return Math.round(VIDEO_PRICE_PER_SECOND_USD[model] * duration * n * 100) / 100
}

export function validateAnimateBrief(brief) {
  if (!brief || typeof brief !== 'object' || Array.isArray(brief)) return ['The brief must be a JSON object.']
  const errors = []
  for (const field of ['id', 'still', 'motion', 'approved']) {
    if (typeof brief[field] !== 'string' || !brief[field].trim()) errors.push(`"${field}" must be a non-empty string.`)
  }
  if (typeof brief.id === 'string' && brief.id.trim() && !/^[a-z0-9][a-z0-9-]*$/.test(brief.id)) {
    errors.push('"id" must be lower-case letters, digits and dashes.')
  }
  return errors
}

// `previous` is the ledger's runs for this brief, each with the clip count it paid for.
export function clipCapStatus(previous, n, { cap = ANIMATE_CLIP_CAP, overCap = false } = {}) {
  const used = previous.reduce((sum, run) => sum + run.n, 0)
  return { used, cap, allowed: overCap || used + n <= cap }
}

// One request per clip: neither model takes a clip count.
export function buildVideoRequests({ motion, style, options, imageDataUri }) {
  const prompt = buildMotionPrompt(motion, style, options.loop, options.naturalPace, options.scene)
  const { endpoint } = VIDEO_MODELS[options.model]
  const body = {
    prompt,
    start_image_url: imageDataUri,
    ...(options.loop ? { end_image_url: imageDataUri } : {}),
    negative_prompt: options.scene ? SCENE_NEGATIVE_PROMPT : MOTION_NEGATIVE_PROMPT,
    generate_audio: false,
    duration: String(options.duration),
  }
  return Array.from({ length: options.n }, () => ({ endpoint, body }))
}

// Claude cannot watch a video, so a clip is judged from a frame sheet plus
// these numbers, measured on greyscale frames (one byte per pixel) 480 px wide.
// A pixel "moves" when its brightness differs from the first frame's by more
// than the threshold, which sits above codec noise. Slow, natural motion (rain
// running down a window, steam, a shifting patch of light) is thin and faint:
// at 160 px and a threshold of 12 a rain loop a visitor sees at once measured
// 0.1 % moving and a hero that read as a still 0.0 %; at 480 px and 8 they
// measured 1.5 % and 0.05 %, so the floor below tells the two apart.
export const MOTION_PIXEL_THRESHOLD = 8
export const METRICS_WIDTH = 480

export function metricsHeight(width, height, target = METRICS_WIDTH) {
  return Math.max(2, Math.round((height * target) / width / 2) * 2)
}

export function motionMetrics(frames, threshold = MOTION_PIXEL_THRESHOLD) {
  if (frames.length < 2) throw new Error('Need at least two frames to measure motion')
  const first = frames[0]
  const size = first.length
  const everMoved = new Uint8Array(size)
  let peakFrameArea = 0
  let biggestStep = 0
  for (let f = 1; f < frames.length; f++) {
    const frame = frames[f]
    const previous = frames[f - 1]
    let changed = 0
    let stepped = 0
    for (let i = 0; i < size; i++) {
      if (Math.abs(frame[i] - first[i]) > threshold) {
        changed++
        everMoved[i] = 1
      }
      if (Math.abs(frame[i] - previous[i]) > threshold) stepped++
    }
    peakFrameArea = Math.max(peakFrameArea, changed / size)
    biggestStep = Math.max(biggestStep, stepped / size)
  }
  const last = frames[frames.length - 1]
  let seamChanged = 0
  for (let i = 0; i < size; i++) if (Math.abs(last[i] - first[i]) > threshold) seamChanged++
  return {
    movingArea: everMoved.reduce((sum, v) => sum + v, 0) / size,
    peakFrameArea,
    biggestStep,
    seam: seamChanged / size,
  }
}

// A video model re-renders the still's colours on its way in. The first test
// clip came back lighter and greyer — paper rgb 243,246,229 against the still's
// 253,249,238, the brand green washed from 72,127,112 towards 95,146,129 —
// unevenly, so neither a curve per channel nor one global transform undoes it:
// a global fit is ruled by the paper and wall, which are most of the picture,
// and leaves a small green object grey. The first frame is meant to *be* the
// still, so the clip is mapped back onto it at the same pixels in two layers:
// a 3×4 RGB matrix fitted by least squares, then what the matrix leaves,
// averaged per region of colour space and smoothed across neighbouring
// regions. Both are baked into a 3D lookup table. Buffers are interleaved RGB
// of the same size.

export function fitAffine(source, target, channels = 3) {
  if (source.length !== target.length) throw new Error('Frames to match must be the same size')
  const ata = Array.from({ length: 4 }, () => new Float64Array(4))
  const atb = Array.from({ length: 3 }, () => new Float64Array(4))
  for (let i = 0; i < source.length; i += channels) {
    const x = [source[i], source[i + 1], source[i + 2], 1]
    for (let a = 0; a < 4; a++) {
      for (let b = 0; b < 4; b++) ata[a][b] += x[a] * x[b]
      for (let c = 0; c < 3; c++) atb[c][a] += x[a] * target[i + c]
    }
  }
  return atb.map((rhs, c) => solve4(ata, rhs) ?? [c === 0 ? 1 : 0, c === 1 ? 1 : 0, c === 2 ? 1 : 0, 0])
}

// Gaussian elimination with partial pivoting; null when singular (a flat frame).
function solve4(matrix, rhs) {
  const m = matrix.map((row, i) => [...row, rhs[i]])
  for (let col = 0; col < 4; col++) {
    let pivot = col
    for (let r = col + 1; r < 4; r++) if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r
    if (Math.abs(m[pivot][col]) < 1e-9) return null
    ;[m[col], m[pivot]] = [m[pivot], m[col]]
    for (let r = 0; r < 4; r++) {
      if (r === col) continue
      const f = m[r][col] / m[col][col]
      for (let k = col; k < 5; k++) m[r][k] -= f * m[col][k]
    }
  }
  return m.map((row, i) => row[4] / row[i])
}

const clampByte = (v) => Math.min(255, Math.max(0, v))

function affinePixel(matrix, r, g, b) {
  return matrix.map((row) => clampByte(row[0] * r + row[1] * g + row[2] * b + row[3]))
}

export const LUT_3D_SIZE = 33
const RESIDUAL_BINS = 16 // per axis: regions 16 levels wide
const RESIDUAL_FULL_TRUST = 200 // pixels in a neighbourhood before its correction applies in full

export function fitColourMatch(source, target, channels = 3, size = LUT_3D_SIZE) {
  const matrix = fitAffine(source, target, channels)
  const width = 256 / RESIDUAL_BINS
  const binIndex = (r, g, b) =>
    (Math.floor(r / width) * RESIDUAL_BINS + Math.floor(g / width)) * RESIDUAL_BINS + Math.floor(b / width)
  const sums = new Float64Array(RESIDUAL_BINS ** 3 * 3)
  const counts = new Uint32Array(RESIDUAL_BINS ** 3)
  for (let i = 0; i < source.length; i += channels) {
    const px = affinePixel(matrix, source[i], source[i + 1], source[i + 2])
    const bin = binIndex(source[i], source[i + 1], source[i + 2])
    counts[bin]++
    for (let c = 0; c < 3; c++) sums[bin * 3 + c] += target[i + c] - px[c]
  }

  const table = new Float32Array(size ** 3 * 3)
  const step = 255 / (size - 1)
  let t = 0
  for (let b = 0; b < size; b++) {
    for (let g = 0; g < size; g++) {
      for (let r = 0; r < size; r++) {
        const point = [r * step, g * step, b * step]
        const base = affinePixel(matrix, ...point)
        // Bins within one of the point's own, weighted by how many pixels they
        // hold and how near their centre lies.
        const centre = point.map((v) => Math.min(RESIDUAL_BINS - 1, Math.floor(v / width)))
        const residual = [0, 0, 0]
        let weight = 0
        let pixels = 0
        for (let dr = -1; dr <= 1; dr++) {
          for (let dg = -1; dg <= 1; dg++) {
            for (let db = -1; db <= 1; db++) {
              const bin = [centre[0] + dr, centre[1] + dg, centre[2] + db]
              if (bin.some((v) => v < 0 || v >= RESIDUAL_BINS)) continue
              const index = (bin[0] * RESIDUAL_BINS + bin[1]) * RESIDUAL_BINS + bin[2]
              const n = counts[index]
              if (n === 0) continue
              const distance2 = bin.reduce((sum, v, k) => sum + ((v + 0.5) * width - point[k]) ** 2, 0) / width ** 2
              const w = n * Math.exp(-distance2 / 2)
              for (let c = 0; c < 3; c++) residual[c] += (w * sums[index * 3 + c]) / n
              weight += w
              pixels += n
            }
          }
        }
        const trust = Math.min(1, pixels / RESIDUAL_FULL_TRUST)
        for (let c = 0; c < 3; c++) table[t++] = clampByte(base[c] + (weight > 0 ? (trust * residual[c]) / weight : 0))
      }
    }
  }
  return { size, table }
}

// Trilinear lookup, for measuring the match in JS; ffmpeg's lut3d applies the
// same table (tetrahedral, a hair different).
export function applyLut(data, lut, channels = 3) {
  const { size, table } = lut
  const scale = (size - 1) / 255
  const out = new Uint8Array(data.length)
  const at = (r, g, b, c) => table[((b * size + g) * size + r) * 3 + c]
  for (let i = 0; i < data.length; i += channels) {
    const p = [data[i] * scale, data[i + 1] * scale, data[i + 2] * scale]
    const lo = p.map((v) => Math.min(size - 2, Math.floor(v)))
    const f = p.map((v, k) => v - lo[k])
    for (let c = 0; c < 3; c++) {
      let value = 0
      for (let corner = 0; corner < 8; corner++) {
        const o = [corner & 1, (corner >> 1) & 1, (corner >> 2) & 1]
        const w = o.reduce((prod, bit, k) => prod * (bit ? f[k] : 1 - f[k]), 1)
        value += w * at(lo[0] + o[0], lo[1] + o[1], lo[2] + o[2], c)
      }
      out[i + c] = Math.round(value)
    }
    for (let c = 3; c < channels; c++) out[i + c] = data[i + c]
  }
  return out
}

export function meanAbsDiff(a, b) {
  let total = 0
  for (let i = 0; i < a.length; i++) total += Math.abs(a[i] - b[i])
  return total / a.length
}

// The table as a .cube file, the format ffmpeg's lut3d filter reads (red
// varies fastest, as the table already does), with an optional
// paper-to-white stretch folded in, clamped like stretchPixels.
export function cubeLut3d(lut, multipliers = { r: 1, g: 1, b: 1 }) {
  const m = [multipliers.r, multipliers.g, multipliers.b]
  const lines = ['TITLE "image-gen colour match"', `LUT_3D_SIZE ${lut.size}`, 'DOMAIN_MIN 0 0 0', 'DOMAIN_MAX 1 1 1']
  for (let i = 0; i < lut.table.length; i += 3) {
    lines.push([0, 1, 2].map((c) => (Math.min(255, lut.table[i + c] * m[c]) / 255).toFixed(6)).join(' '))
  }
  return lines.join('\n') + '\n'
}

// Advisory: what the numbers say before anyone looks. The sheet and the page
// still decide.
export function judgeMotion(metrics, { loop, naturalPace = false, scene = false }) {
  const pct = (v) => `${(v * 100).toFixed(1)} %`
  const warnings = []
  // In a scene the whole picture may move, as the camera does.
  if (!scene && metrics.movingArea > 0.35) {
    // At its natural pace a scene may move widely (a billowing curtain), so only the
    // usual causes are named, not a call for smaller movements.
    warnings.push(
      naturalPace
        ? `${pct(metrics.movingArea)} of the picture moves at some point. Check the sheet for a camera move or a restyled frame.`
        : `${pct(metrics.movingArea)} of the picture moves at some point — not a subtle animation. ` +
            'Usually a camera move or a restyled frame; name fewer, smaller movements.',
    )
  }
  if (metrics.movingArea < 0.005) {
    warnings.push(`Only ${pct(metrics.movingArea)} of the picture ever moves — a visitor will not see it.`)
  }
  if (metrics.biggestStep > 0.15) {
    warnings.push(`${pct(metrics.biggestStep)} of the picture changes between two consecutive frames — a jump, not a drift.`)
  }
  if (loop && metrics.seam > 0.02) {
    warnings.push(`The last frame differs from the first on ${pct(metrics.seam)} of the picture — the loop will visibly jump.`)
  }
  return warnings
}

export function runFolderName(styleName, subject, now = new Date()) {
  const pad = (v) => String(v).padStart(2, '0')
  const stamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  return `${stamp}-${styleName}-${slugify(subject, 30)}`
}

// Where a style lives. A bare name is a committed style, `<imageStyles>/<name>.json`
// (the surface's image-styles record, `surfaces.<s>.records.imageStyles`).
// An argument ending in `.json` is a style file anywhere — a scratch style a
// design run keeps in its scratchpad until the owner picks its direction. Either
// way the reference images sit in `<name>/refs/` beside the file, so a scratch
// style is committed by copying the file and that folder into the styles folder.
// A bare name with no styles folder (no settings file) is an error.
export function resolveStyleLocation(arg, stylesDir) {
  if (arg.endsWith('.json')) {
    const json = resolve(arg)
    const name = basename(json, '.json')
    return { name, json, refs: join(dirname(json), name, 'refs') }
  }
  if (!stylesDir) {
    throw new Error(`No styles folder: "${arg}" names a committed style, and they live in the surface's image-styles record (surfaces.<s>.records.imageStyles). Run inside a project with a design-harness.json, or give a style file by its path ending in .json.`)
  }
  return { name: arg, json: join(stylesDir, `${arg}.json`), refs: join(stylesDir, arg, 'refs') }
}

// The frame size of the first video stream in `ffmpeg -i <file>` output
// („Stream #0:0: Video: vp8, yuv420p(progressive), 2880x1800, SAR 1:1 …").
export function parseVideoSize(ffmpegStderr) {
  const line = ffmpegStderr.split(/\r?\n/).find((l) => /Stream #\d+:\d+.*Video:/.test(l))
  const match = line?.match(/\b(\d{2,5})x(\d{2,5})\b/)
  if (!match) throw new Error('ffmpeg reported no video stream size')
  return { width: Number(match[1]), height: Number(match[2]) }
}

// The fal.ai key: FAL_KEY, else the first line of the key file. Null when neither holds one.
export function falKey(env, readKeyFile) {
  if (env.FAL_KEY && env.FAL_KEY.trim()) return env.FAL_KEY.trim()
  const text = readKeyFile()
  return text && text.trim() ? text.trim() : null
}
