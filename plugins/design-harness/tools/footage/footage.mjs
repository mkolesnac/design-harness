#!/usr/bin/env node
// design-harness footage — turns a piece of footage into what a video section
// serves: one stretch of it closed into a loop with no jump, as a wide cut for
// a desktop window and a tall cut for a phone, each silent in WebM and MP4 and
// each under its budget, with its first frame as its poster and the still a
// reduced-motion visitor sees. The footage is the owner's own, a stock clip, or
// a generated clip `design-harness image animate` finished; nothing is sent
// anywhere. Claude cannot watch a video, so each cut is judged from its frame
// sheet, its motion numbers, and the whole frames written beside it, which the
// contrast of words laid over the loop is measured on.
//
//   design-harness footage <source video> <outBase> [--start 0] [--length S] [--fade 1] [--find-loop]
//     [--wide 1920x1080] [--tall 720x960] [--no-tall] [--focus 0.5,0.5] [--tall-focus x,y]
//     [--wide-kb N] [--tall-kb N] [--fps N] [--tall-source <video>]
//
// --start and --length pick the stretch (seconds; the rest of the source by
// default). --fade blends the stretch's last seconds into its first, so the
// loop is --length minus --fade long; --fade 0 only cuts, for a clip that loops
// already. --find-loop picks the stretch itself, for a clip that does not loop
// by itself: of every start, and every length from --length to a 20 s loop
// (plus --fade) or the source's end, the one whose end blends into its start most cleanly, the longest of
// those about as clean; it prints the stretch it took and the runners-up.
// --focus is the point each crop keeps in view (0,0 top left), the
// tall cut's own with --tall-focus. --tall-source cuts the tall cut from a
// second video of the same length made for an upright screen (as
// `design-harness app-reel` writes one), the same stretch looped the same
// way, in place of a crop of the first. The budgets default to
// `defaults.video.wideKB` and `defaults.video.tallKB` per file: a visitor's
// browser downloads one of the WebM and the MP4, so each must fit alone. Each
// file is encoded at the best quality its budget allows.
//
// Writes, for each cut (`wide`, `tall`): <outBase>.<cut>.webm, .mp4,
// .poster.webp (the first frame, also the reduced-motion still), .frames.png
// (eight frames, first to last, to judge the motion) and .frames/01.png … 08.png
// (whole frames, for `design-harness lightest-pixel` under the words laid on the
// loop); and <outBase>.json, what was made and measured. Needs ffmpeg on PATH;
// sharp comes from the plugin's own dependencies.
//
// Exit codes: 0 written · 1 bad arguments, a missing file, no ffmpeg, or a
// failure while encoding · 2 written, but a file is over its budget.
//
// The pure half is footageLib.mjs, tested by footage.test.mjs.

import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'

import { loadSharp } from '../../lib/deps.mjs'
import { ffmpeg, ffmpegFrames, ffmpegProbe, requireFfmpeg } from '../../lib/ffmpeg.mjs'
import { METRICS_WIDTH, MOTION_PIXEL_THRESHOLD, metricsHeight, motionMetrics, parseArgs, parseVideoSize } from '../image/imageLib.mjs'
import {
  CHECK_FRAMES,
  CRF_LADDER,
  cropFor,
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

const USAGE =
  'Usage: design-harness footage <source video> <outBase> [--start S] [--length S] [--fade S] [--find-loop] [--wide WxH] [--tall WxH] [--no-tall] [--focus x,y] [--tall-focus x,y] [--wide-kb N] [--tall-kb N] [--fps N] [--tall-source <video>]'

function fail(message, code = 1) {
  console.error(message)
  process.exit(code)
}

const kb = (bytes) => `${Math.round(bytes / 1024)} KB`
const pct = (v) => `${(v * 100).toFixed(1)} %`

/** A video's frames, greyscale at the motion numbers' width; `fps` a second where given, else every frame. */
function greyFrames(file, size, fps = null) {
  const mh = metricsHeight(size.width, size.height)
  const grey = ffmpegFrames(['-i', file, '-vf', `${fps ? `fps=${fps},` : ''}scale=${METRICS_WIDTH}:${mh},format=gray`, '-f', 'rawvideo', 'pipe:1'])
  const frameBytes = METRICS_WIDTH * mh
  const frames = []
  for (let offset = 0; offset + frameBytes <= grey.length; offset += frameBytes) frames.push(grey.subarray(offset, offset + frameBytes))
  return frames
}

/** The loop, once, losslessly enough to cut both sizes from: the blend is made a single time. */
function makeLoop(source, stretch, fps, tmp, name = 'loop') {
  const loop = join(tmp, `${name}.mp4`)
  ffmpeg(['-i', source, '-filter_complex', loopFilter(stretch, fps), '-map', '[loop]', '-an', '-c:v', 'libx264', '-crf', '12', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', loop])
  return loop
}

async function makeCut(name, loop, base, sourceSize, size, focus, budgetKB) {
  const crop = cropFor(sourceSize, size, focus)
  const vf = ['-vf', `${crop.filter},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`]
  const files = {}
  for (const kind of ['webm', 'mp4']) {
    const file = `${base}.${name}.${kind}`
    const fit = fitToBudget(CRF_LADDER[kind], budgetKB, (crf) => {
      ffmpeg(['-i', loop, ...vf, ...encodeArgs(kind, crf), file])
      return statSync(file).size
    })
    files[kind] = { file, ...fit }
  }
  const mp4 = files.mp4.file

  const sharp = await loadSharp()
  const posterPng = `${base}.${name}.poster.png`
  ffmpeg(['-i', mp4, '-frames:v', '1', posterPng])
  const poster = `${base}.${name}.poster.webp`
  await sharp(posterPng).webp({ quality: 78 }).toFile(poster)
  rmSync(posterPng)

  const frames = greyFrames(mp4, size)
  const metrics = motionMetrics(frames)

  const every = Math.max(1, Math.floor((frames.length - 1) / (CHECK_FRAMES - 1)))
  const select = `select=not(mod(n\\,${every}))`
  const sheet = `${base}.${name}.frames.png`
  const tile = size.width >= size.height ? '4x2' : '8x1'
  ffmpeg(['-i', mp4, '-vf', `${select},scale=480:-2,tile=${tile}:padding=8:color=white`, '-fps_mode', 'passthrough', '-frames:v', '1', sheet])
  const frameDir = `${base}.${name}.frames`
  rmSync(frameDir, { recursive: true, force: true })
  mkdirSync(frameDir, { recursive: true })
  ffmpeg(['-i', mp4, '-vf', select, '-fps_mode', 'passthrough', '-frames:v', String(CHECK_FRAMES), join(frameDir, '%02d.png')])

  const over = files.webm.over || files.mp4.over
  const warnings = judgeFootage(metrics, { upscaled: crop.upscaled, over, budgetKB, name, sourceWidth: sourceSize.width })
  return { name, size, focus, budgetKB, files, poster, sheet, frameDir, frames: frames.length, metrics, upscaled: crop.upscaled, over, warnings }
}

function report(cut) {
  console.log(`\n${cut.sheet}   ← look at this: eight frames, first to last`)
  for (const kind of ['webm', 'mp4']) {
    const f = cut.files[kind]
    console.log(`  ${f.file}  (${kb(f.bytes)}, crf ${f.crf}${f.over ? `, OVER ${cut.budgetKB} KB` : ''})`)
  }
  console.log(`  ${cut.poster}  (${kb(statSync(cut.poster).size)}; the poster and the reduced-motion still)`)
  console.log(`  ${cut.frameDir}/01–${String(CHECK_FRAMES).padStart(2, '0')}.png  (whole frames, for the contrast of words laid over it)`)
  const m = cut.metrics
  console.log(
    `  ${cut.size.width}×${cut.size.height}, ${cut.frames} frames; moves at some point: ${pct(m.movingArea)}, ` +
      `biggest frame-to-frame change: ${pct(m.biggestStep)}, loop seam: ${pct(m.seam)}`,
  )
  for (const warning of cut.warnings) console.log(`  ! ${warning}`)
  if (cut.warnings.length === 0) console.log('  numbers look like a clean loop — judge the sheet, then the section on its page')
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2))
  const [sourceArg, baseArg] = positional
  if (!sourceArg || !baseArg) fail(USAGE)
  let options
  try {
    options = resolveFootageOptions(flags)
  } catch (error) {
    fail(error.message)
  }
  const source = resolve(sourceArg)
  if (!existsSync(source)) fail(`No file ${source}`)
  const tallSource = options.tallSource ? resolve(options.tallSource) : null
  if (tallSource && !existsSync(tallSource)) fail(`No file ${tallSource}`)
  try {
    requireFfmpeg('footage')
  } catch (error) {
    fail(error.message)
  }

  const probe = ffmpegProbe(source)
  let sourceSize
  let stretch
  const fps = loopFps(options.fps, parseFps(probe))
  try {
    sourceSize = parseVideoSize(probe)
    if (options.findLoop) {
      const found = findLoop(greyFrames(source, sourceSize, fps), fps, {
        minLength: options.length,
        fade: options.fade,
        diff: (a, b) => frameDiff(a, b, MOTION_PIXEL_THRESHOLD),
      })
      console.log(
        `Found the loop: from ${found.start} s for ${found.length} s, its end and start differing on ${pct(found.seam)} of the picture. ` +
          `Runners-up: ${found.best.filter((b) => b.start !== found.start || b.length !== found.length).slice(0, 3).map((b) => `${b.start} s for ${b.length} s (${pct(b.seam)})`).join(', ')}.`,
      )
      options.start = found.start
      options.length = found.length
    }
    stretch = resolveStretch(options, parseDuration(probe))
  } catch (error) {
    fail(error.message)
  }
  let tallSourceSize = sourceSize
  if (tallSource) {
    const tallProbe = ffmpegProbe(tallSource)
    try {
      tallSourceSize = parseVideoSize(tallProbe)
      resolveStretch(options, parseDuration(tallProbe))
    } catch (error) {
      fail(`--tall-source: ${error.message}`)
    }
  }
  const base = resolve(baseArg)
  mkdirSync(dirname(base), { recursive: true })
  const tmp = `${base}.tmp`
  mkdirSync(tmp, { recursive: true })

  console.log(
    `Looping ${basename(source)} (${sourceSize.width}×${sourceSize.height}) from ${stretch.start} s for ${stretch.length.toFixed(2)} s, ` +
      `${stretch.fade > 0 ? `its last ${stretch.fade} s blended into its start` : 'cut only, no blend'}: a ${stretch.loopSeconds.toFixed(2)} s loop at ${fps} fps.`,
  )
  const cuts = []
  try {
    const loop = makeLoop(source, stretch, fps, tmp)
    cuts.push(await makeCut('wide', loop, base, sourceSize, options.wide, options.focus, options.wideKB))
    if (tallSource) {
      const tallLoop = makeLoop(tallSource, stretch, fps, tmp, 'tall-loop')
      cuts.push(await makeCut('tall', tallLoop, base, tallSourceSize, options.tall, options.tallFocus, options.tallKB))
    } else if (!options.noTall) {
      cuts.push(await makeCut('tall', loop, base, sourceSize, options.tall, options.tallFocus, options.tallKB))
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }

  writeFileSync(
    `${base}.json`,
    JSON.stringify(
      {
        source,
        sourceSize,
        ...(tallSource ? { tallSource, tallSourceSize } : {}),
        stretch,
        fps,
        cuts: cuts.map((cut) => ({
          name: cut.name,
          size: `${cut.size.width}x${cut.size.height}`,
          focus: cut.focus,
          budgetKB: cut.budgetKB,
          webm: { file: basename(cut.files.webm.file), kb: Math.round(cut.files.webm.bytes / 1024), crf: cut.files.webm.crf },
          mp4: { file: basename(cut.files.mp4.file), kb: Math.round(cut.files.mp4.bytes / 1024), crf: cut.files.mp4.crf },
          poster: basename(cut.poster),
          sheet: basename(cut.sheet),
          frames: cut.frames,
          metrics: cut.metrics,
          upscaled: cut.upscaled,
          warnings: cut.warnings,
        })),
        createdAt: new Date().toISOString(),
      },
      null,
      2,
    ) + '\n',
  )
  for (const cut of cuts) report(cut)
  console.log(`\n${base}.json`)
  if (cuts.some((cut) => cut.over)) process.exit(2)
}

try {
  await main()
} catch (error) {
  fail(`footage: ${error.message}`)
}
