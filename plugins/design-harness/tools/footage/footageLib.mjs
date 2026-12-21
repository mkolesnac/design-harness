// The pure half of `design-harness footage`: its options, the probe's numbers,
// the loop's filter graph, the two cuts' crops and the size budget's ladder.
// Tested by footage.test.mjs; footage.mjs runs ffmpeg with what these return.
//
// What a video section needs from a piece of footage (docs/site/pictures.md →
// „Video sections"): one stretch of it that loops without a jump, as a wide cut
// for a desktop window and a tall cut for a phone, each silent, in WebM and MP4,
// each under its budget, each with its first frame as its poster.

import { DEFAULTS } from '../../lib/defaults.mjs'

/** The wide cut fills a desktop window's width; the tall cut a phone held upright. */
export const DEFAULT_WIDE = { width: 1920, height: 1080 }
export const DEFAULT_TALL = { width: 720, height: 960 }

/** Seconds the loop's end is blended into its start. */
export const DEFAULT_FADE = 1

/** A loop's frame rate is the source's, never above this. */
export const MAX_FPS = 30

/**
 * Each codec's quality ladder, best first: the encoder walks it until the file
 * is under its cut's budget. A lower CRF keeps more detail and costs bytes.
 */
export const CRF_LADDER = {
  webm: [33, 37, 41, 45, 49],
  mp4: [23, 26, 29, 32, 35],
}

/** Frames written whole per cut, for the contrast of words laid over them. */
export const CHECK_FRAMES = 8

function positiveNumber(value, flag, { allowZero = false } = {}) {
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0 || (!allowZero && n === 0)) {
    throw new Error(`${flag} must be a ${allowZero ? 'non-negative' : 'positive'} number of seconds`)
  }
  return n
}

export function parseSize(value, flag) {
  const match = /^(\d+)x(\d+)$/.exec(String(value))
  if (!match) throw new Error(`${flag} must be WIDTHxHEIGHT, e.g. 1920x1080`)
  const width = Number(match[1])
  const height = Number(match[2])
  if (width < 16 || height < 16 || width % 2 || height % 2) throw new Error(`${flag} must be even sides of at least 16 px`)
  return { width, height }
}

export function parseFocus(value, flag) {
  const match = /^([0-9.]+),([0-9.]+)$/.exec(String(value))
  const x = match ? Number(match[1]) : NaN
  const y = match ? Number(match[2]) : NaN
  if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) {
    throw new Error(`${flag} must be x,y between 0 and 1 (0.5,0.5 is the middle), the point each crop keeps in view`)
  }
  return { x, y }
}

function positiveKB(value, flag) {
  const n = Number(value)
  if (!Number.isInteger(n) || n < 50) throw new Error(`${flag} must be a whole number of kilobytes, at least 50`)
  return n
}

/**
 * The command's flags as options. `--length` is left null when not given: the
 * rest of the source after `--start` is used, which footage.mjs knows once it
 * has probed the file.
 */
export function resolveFootageOptions(flags) {
  const start = flags.start === undefined ? 0 : positiveNumber(flags.start, '--start', { allowZero: true })
  const length = flags.length === undefined ? null : positiveNumber(flags.length, '--length')
  const fade = flags.fade === undefined ? DEFAULT_FADE : positiveNumber(flags.fade, '--fade', { allowZero: true })
  const wide = flags.wide === undefined ? DEFAULT_WIDE : parseSize(flags.wide, '--wide')
  const tall = flags.tall === undefined ? DEFAULT_TALL : parseSize(flags.tall, '--tall')
  const focus = flags.focus === undefined ? { x: 0.5, y: 0.5 } : parseFocus(flags.focus, '--focus')
  const tallFocus = flags['tall-focus'] === undefined ? focus : parseFocus(flags['tall-focus'], '--tall-focus')
  const wideKB = flags['wide-kb'] === undefined ? DEFAULTS.video.wideKB : positiveKB(flags['wide-kb'], '--wide-kb')
  const tallKB = flags['tall-kb'] === undefined ? DEFAULTS.video.tallKB : positiveKB(flags['tall-kb'], '--tall-kb')
  let fps = null
  if (flags.fps !== undefined) {
    fps = Number(flags.fps)
    if (!Number.isInteger(fps) || fps < 12 || fps > MAX_FPS) throw new Error(`--fps must be a whole number from 12 to ${MAX_FPS}`)
  }
  let tallSource = null
  if (flags['tall-source'] !== undefined) {
    if (typeof flags['tall-source'] !== 'string' || !flags['tall-source']) throw new Error('--tall-source names a video file')
    if (flags['no-tall'] === true) throw new Error('--tall-source and --no-tall cannot go together')
    tallSource = flags['tall-source']
  }
  const findLoop = flags['find-loop'] === true
  if (findLoop) {
    if (flags.start !== undefined) throw new Error('--find-loop picks the start itself: leave out --start')
    if (length === null) throw new Error('--find-loop needs --length, the shortest stretch to look for')
    if (fade <= 0) throw new Error('--find-loop blends the stretch\'s end into its start: it needs a --fade above 0')
  }
  return { start, length, fade, wide, tall, focus, tallFocus, wideKB, tallKB, fps, noTall: flags['no-tall'] === true, tallSource, findLoop }
}

/** „Duration: 00:00:21.16, …" in `ffmpeg -i` output, as seconds. */
export function parseDuration(ffmpegStderr) {
  const match = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(ffmpegStderr)
  if (!match) throw new Error('ffmpeg reported no duration: is this a video file?')
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])
}

/** The first video stream's frame rate („…, 25 fps, …"), or null. */
export function parseFps(ffmpegStderr) {
  const line = ffmpegStderr.split(/\r?\n/).find((l) => /Stream #\d+:\d+.*Video:/.test(l))
  const match = line && /([\d.]+) fps/.exec(line)
  return match ? Number(match[1]) : null
}

/** The loop's frame rate: the one asked for, else the source's, capped, else 25. */
export function loopFps(asked, sourceFps) {
  if (asked) return asked
  if (!sourceFps || !Number.isFinite(sourceFps)) return 25
  return Math.min(MAX_FPS, Math.round(sourceFps))
}

/**
 * The stretch of the source the loop is made from, checked against the
 * source's length and the fade: a blend needs the stretch to be longer than
 * two fades (the blended end and the start it blends into).
 */
export function resolveStretch({ start, length, fade }, duration) {
  if (start >= duration) throw new Error(`--start ${start} s is past the end of the source (${duration.toFixed(2)} s)`)
  const usable = duration - start
  const len = length === null ? usable : length
  if (len > usable + 0.01) throw new Error(`--start ${start} s with --length ${len} s runs past the source's end (${duration.toFixed(2)} s)`)
  if (fade > 0 && len <= 2 * fade) throw new Error(`The stretch (${len} s) must be longer than twice --fade (${fade} s) to blend its end into its start`)
  return { start, length: Math.min(len, usable), fade, loopSeconds: Math.min(len, usable) - fade }
}

/**
 * The filter graph that cuts the stretch and closes it into a loop: the
 * stretch's first `fade` seconds are laid over its last ones as a cross-fade,
 * so the loop starts where the blend ends and the last frame runs into the
 * first with no jump. The loop is `length - fade` seconds long. With no fade
 * the stretch is only cut (for a clip that loops already, such as a generated
 * one made with its still as its last frame).
 */
export function loopFilter({ start, length, fade }, fps) {
  const cut = `[0:v]trim=start=${start}:duration=${length},setpts=PTS-STARTPTS,fps=${fps}`
  if (fade <= 0) return `${cut}[loop]`
  const offset = +(length - 2 * fade).toFixed(3)
  return (
    `${cut},split[a][b];` +
    `[a]trim=start=${fade},setpts=PTS-STARTPTS[main];` +
    `[b]trim=duration=${fade},setpts=PTS-STARTPTS[head];` +
    `[main][head]xfade=transition=fade:duration=${fade}:offset=${offset},format=yuv420p[loop]`
  )
}

/**
 * The scale-and-crop that fills a cut from the source, keeping the focus point
 * in view: scaled to cover the cut, then cropped round the focus, clamped to
 * the frame. `upscaled` says the source is smaller than the cut on the side
 * that decides the scale, so the cut is soft on a large screen.
 */
export function cropFor(source, cut, focus) {
  const scale = Math.max(cut.width / source.width, cut.height / source.height)
  const even = (v) => Math.max(2, Math.round(v / 2) * 2)
  const sw = Math.max(cut.width, even(source.width * scale))
  const sh = Math.max(cut.height, even(source.height * scale))
  const clamp = (v, max) => Math.min(Math.max(0, v), max)
  const x = clamp(Math.round(focus.x * sw - cut.width / 2), sw - cut.width)
  const y = clamp(Math.round(focus.y * sh - cut.height / 2), sh - cut.height)
  return {
    filter: `scale=${sw}:${sh}:flags=lanczos,crop=${cut.width}:${cut.height}:${x}:${y}`,
    upscaled: scale > 1.001,
    scale,
  }
}

/** The ffmpeg arguments that encode a cut, by container, at one rung of its ladder. */
export function encodeArgs(kind, crf) {
  const bt709 = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
  if (kind === 'webm') return ['-an', '-c:v', 'libvpx-vp9', '-crf', String(crf), '-b:v', '0', '-row-mt', '1', '-pix_fmt', 'yuv420p', ...bt709]
  if (kind === 'mp4') return ['-an', '-c:v', 'libx264', '-crf', String(crf), '-preset', 'slow', '-pix_fmt', 'yuv420p', ...bt709, '-movflags', '+faststart']
  throw new Error(`No encoding for ${kind}`)
}

/**
 * Walks a ladder: `encode(crf)` writes the file and returns its size in bytes.
 * Stops at the first rung under the budget; past the last, returns that one
 * marked over.
 */
export function fitToBudget(ladder, budgetKB, encode) {
  let bytes = 0
  for (const crf of ladder) {
    bytes = encode(crf)
    if (bytes <= budgetKB * 1024) return { crf, bytes, over: false }
  }
  return { crf: ladder[ladder.length - 1], bytes, over: true }
}

/**
 * Under this share of the picture ever moving, a loop reads as a still. A hero
 * loop that a visitor took for a still moved 0.05 % at the motion numbers'
 * resolution; a rain loop seen at once, 1.5 % (tools/image/imageLib.mjs →
 * `MOTION_PIXEL_THRESHOLD`).
 */
export const STILL_FLOOR = 0.005

/**
 * What the run is told about a finished cut. The motion numbers are
 * `motionMetrics`' (tools/image/imageLib.mjs), measured on the encoded file;
 * real footage moves more than an animated picture does, so only a loop that
 * reads as a still, a jump inside the loop and a jump at its seam are warned
 * of here.
 */
export function judgeFootage(metrics, { upscaled, over, budgetKB, name, sourceWidth }) {
  const pct = (v) => `${(v * 100).toFixed(1)} %`
  const warnings = []
  if (metrics.movingArea < STILL_FLOOR) {
    warnings.push(`Only ${pct(metrics.movingArea)} of the picture ever moves: a visitor sees a still, not a video; pick a livelier stretch or other footage.`)
  }
  if (metrics.biggestStep > 0.15) {
    warnings.push(`${pct(metrics.biggestStep)} of the picture changes between two frames: a cut or a jump inside the loop; pick a stretch without one (--start, --length).`)
  }
  if (metrics.seam > 0.05) {
    warnings.push(`The last frame differs from the first on ${pct(metrics.seam)} of the picture: the loop will jump; lengthen --fade or pick a calmer stretch.`)
  }
  if (upscaled) {
    warnings.push(`The ${name} cut is enlarged from a ${sourceWidth} px wide source: soft where it fills a large screen.`)
  }
  if (over) {
    warnings.push(`Still over its ${budgetKB} KB budget at the lowest quality tried: shorten --length or cut a smaller --${name}.`)
  }
  return warnings
}

/** How finely `findLoop` steps through starts and lengths, in seconds. */
export const FIND_LOOP_STEP = 0.25

/**
 * The longest loop `findLoop` makes, in seconds: a video section's loop is eight to
 * twenty seconds (docs/site/pictures.md → „Video sections"), so its stretch is at most
 * that plus the fade.
 */
export const FIND_LOOP_MAX_LOOP = 20

/** Seams within this share of the picture of the best count as equal, and the longer stretch wins. */
export const FIND_LOOP_TIE = 0.002

/**
 * The stretch of a source whose end blends into its start most cleanly, for a
 * clip that does not loop by itself (a generated clip made with no end frame,
 * a stock clip). The loop's cross-fade lays the stretch's first `fade` seconds
 * over its last, so the frames that meet are the stretch's first against the
 * one `fade` before its end, and the one `fade` in against its last; a
 * stretch's seam is the larger share of the picture that differs between
 * either pair (`diff(a, b)`, one greyscale frame each). Every start and every
 * length from `minLength` to `maxLength` or the source's end is tried, `step` apart; the
 * lowest seam wins, and of seams within `tie` of it the longest stretch.
 * `frames` are the source's frames at `fps`. Returns the stretch and the five
 * best seen, best first.
 */
export function findLoop(frames, fps, { minLength, fade, maxLength = FIND_LOOP_MAX_LOOP + fade, step = FIND_LOOP_STEP, tie = FIND_LOOP_TIE, diff }) {
  const duration = frames.length / fps
  const at = (seconds) => frames[Math.min(frames.length - 1, Math.round(seconds * fps))]
  const tried = []
  for (let start = 0; start + minLength <= duration + 1e-9; start += step) {
    for (let length = minLength; length <= maxLength + 1e-9 && start + length <= duration + 1e-9; length += step) {
      const s = +start.toFixed(3)
      const l = +length.toFixed(3)
      const seam = Math.max(diff(at(s), at(s + l - fade)), diff(at(s + fade), at(s + l - 1 / fps)))
      tried.push({ start: s, length: l, seam })
    }
  }
  if (tried.length === 0) {
    throw new Error(`The source (${duration.toFixed(2)} s) is shorter than --length ${minLength} s`)
  }
  const best = Math.min(...tried.map((t) => t.seam))
  const ranked = [...tried].sort((a, b) => a.seam - b.seam || b.length - a.length)
  const pick = tried
    .filter((t) => t.seam <= best + tie)
    .sort((a, b) => b.length - a.length || a.seam - b.seam)[0]
  return { ...pick, best: ranked.slice(0, 5) }
}

/** The share of pixels whose brightness differs by more than `threshold` between two greyscale frames. */
export function frameDiff(a, b, threshold) {
  let changed = 0
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > threshold) changed++
  return changed / a.length
}
