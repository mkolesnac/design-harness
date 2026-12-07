#!/usr/bin/env node
// design-harness composite-masked — puts one or more clips back into the still
// they were generated from, and lets each through only where the thing it
// animates moves, so every other pixel of every frame is the still's own.
// Use it when only a small thing in a picture should move: the clip is made
// from a close crop of that thing (`design-harness image animate`), so the model
// paints the motion at resolution, and the rest stays the still's own crisp
// pixels; judge the result by its frame sheet, then on its page.
//
//   design-harness composite-masked <still.png> <outBase> \
//     <clip.mp4>@<left,top,width,height>@<x0,y0,x1,y1[;…]>[@full] [more clips…] \
//     [--without <still-without-the-thing.png>] [--slow 2] [--near 10] [--seam 12] [--fps 24]
//
// Writes <outBase>.mp4, .webm, .poster.png, .frames.png and .mask.png. Needs
// ffmpeg on PATH (to decode the clips and encode the result); sharp comes from
// the plugin's own dependencies.
//
// Exit codes: 0 written · 1 bad arguments, a missing file, no ffmpeg, or a
// failure while compositing.
//
// The pure half is maskedClipLib.mjs, tested by composite-masked.test.mjs.

import { closeSync, existsSync, openSync, statSync, unlinkSync, writeSync } from 'node:fs'

import { loadSharp } from '../../lib/deps.mjs'
import { ffmpeg, ffmpegFrames, requireFfmpeg } from '../../lib/ffmpeg.mjs'
import { parseArgs } from '../image/imageLib.mjs'
import {
  MASK_FEATHER_SIGMA,
  MASK_GROW_PX,
  boxesMask,
  blendTowardFirst,
  clipFilter,
  compositeFrame,
  coreMask,
  dilate,
  footprintMask,
  maskCoverage,
  parseClipSpec,
  resolveMaskedOptions,
  seamWeight,
  unionMasks,
} from './maskedClipLib.mjs'

const USAGE =
  'Usage: design-harness composite-masked <still.png> <outBase> <clip>@<l,t,w,h>@<x0,y0,x1,y1[;…]>[@full] […] [--without still-without.png] [--slow 1-4] [--near px] [--seam frames] [--fps N]'

function fail(message, code = 1) {
  console.error(message)
  process.exit(code)
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2))
  const [stillPath, base, ...specs] = positional
  if (!stillPath || !base || specs.length === 0) fail(USAGE)
  if (!existsSync(stillPath)) fail(`Still not found: ${stillPath}`)
  let options
  let clips
  try {
    options = resolveMaskedOptions(flags)
    clips = specs.map(parseClipSpec)
  } catch (error) {
    fail(error.message)
  }
  for (const clip of clips) if (!existsSync(clip.path)) fail(`Clip not found: ${clip.path}`)
  if (options.without && !existsSync(options.without)) fail(`--without still not found: ${options.without}`)
  try {
    requireFfmpeg('composite-masked')
  } catch (error) {
    fail(error.message)
  }

  const sharp = loadSharp()
  const stillImage = sharp(stillPath).removeAlpha()
  const { width, height } = await stillImage.metadata()
  const N = width * height
  const still = await stillImage.raw().toBuffer()
  const without = options.without ? await sharp(options.without).resize(width, height).removeAlpha().raw().toBuffer() : null
  console.log(`still ${width} × ${height}${without ? ', footprint against ' + options.without : ', no --without: motion anywhere in a box counts'}`)

  // 1. Decode each clip at its crop size (slowed if asked) and build its mask.
  let frameCount = Infinity
  for (const clip of clips) {
    clip.frames = ffmpegFrames([
      '-i', clip.path,
      '-vf', clipFilter(clip, { stillWidth: width, stillHeight: height, slow: options.slow, fps: options.fps }),
      '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1',
    ], { maxBuffer: 1024 * 1024 * 1024 })
    const frames = Math.floor(clip.frames.length / (clip.width * clip.height * 3))
    frameCount = Math.min(frameCount, frames)
    const allowed = boxesMask(clip.boxes, width, height)
    const footprint = without ? footprintMask(still, without, clip.boxes, width, height) : null
    const core = coreMask({ footprint, allowed, clip, width, height, near: options.near })
    const soft = await sharp(Buffer.from(dilate(core, width, height, MASK_GROW_PX)), { raw: { width, height, channels: 1 } })
      .blur(MASK_FEATHER_SIGMA)
      .toColourspace('b-w')
      .raw()
      .toBuffer()
    if (soft.length !== N) throw new Error(`Mask came back with ${soft.length / N} channels; expected one`)
    clip.soft = soft
    clip.mask = Float32Array.from(soft, (v) => v / 255)
    console.log(`${clip.path}: ${frames} frames at ${clip.width} × ${clip.height} (slow ${options.slow}×); mask covers ${(maskCoverage(soft) * 100).toFixed(2)} % of the still`)
  }
  if (!Number.isFinite(frameCount) || frameCount < 2) fail('A clip decoded to fewer than two frames')
  const maskAll = unionMasks(...clips.map((c) => c.soft))
  await sharp(Buffer.from(maskAll), { raw: { width, height, channels: 1 } }).png().toFile(`${base}.mask.png`)

  // 2. Composite frame by frame over the still; the last frames blend into the first.
  const rawPath = `${base}.composited.rgb`
  const fd = openSync(rawPath, 'w')
  const out = Buffer.alloc(N * 3)
  let first = null
  for (let f = 0; f < frameCount; f++) {
    compositeFrame(out, still, clips, f, width, height)
    if (!first) first = Buffer.from(out)
    const t = seamWeight(f, frameCount, options.seam)
    if (t > 0) blendTowardFirst(out, first, maskAll, t)
    writeSync(fd, out)
  }
  closeSync(fd)
  console.log(`composited ${frameCount} frames (${(frameCount / options.fps).toFixed(1)} s at ${options.fps} fps), last ${options.seam} blended into the first`)

  // 3. Encode as finishClip does (BT.709, silent), poster and frame sheet.
  const input = ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${width}x${height}`, '-r', String(options.fps), '-i', rawPath]
  const vf = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p']
  const bt709 = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
  const mp4 = `${base}.mp4`
  const webm = `${base}.webm`
  ffmpeg([...input, ...vf, '-an', '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', ...bt709, '-movflags', '+faststart', mp4])
  ffmpeg([...input, ...vf, '-an', '-c:v', 'libvpx-vp9', '-crf', '30', '-b:v', '0', '-row-mt', '1', ...bt709, webm])
  ffmpeg(['-i', mp4, '-frames:v', '1', `${base}.poster.png`])
  const every = Math.max(1, Math.floor((frameCount - 1) / 7))
  ffmpeg(['-i', mp4, '-vf', `select=not(mod(n\\,${every})),scale=480:-2,tile=4x2:padding=8:color=white`, '-fps_mode', 'passthrough', '-frames:v', '1', `${base}.frames.png`])
  unlinkSync(rawPath)
  for (const file of [mp4, webm]) console.log(`${file}: ${(statSync(file).size / 1024).toFixed(0)} KB`)
  console.log(`${base}.poster.png, ${base}.frames.png, ${base}.mask.png`)
}

main().catch((error) => fail(`composite-masked: ${error.message}`))
