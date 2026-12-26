#!/usr/bin/env node
// design-harness image — generates illustrations through fal.ai in a fixed
// style, for Claude to look at and judge, and animates an approved one into a
// quiet loop.
//
//   design-harness image styles [--surface NAME]
//   design-harness image generate <style> "<subject>" [--engine vector|raster] [--n 1-4] [--aspect 4:3] [--seed N] [--resolution 1K|2K|4K] [--edit <image.png>] [--out DIR]
//   design-harness image adopt <style> <image.png>
//   design-harness image train <style>
//   design-harness image animate <style> <still.png> "<what moves>" --brief <file.json> [--model kling|kling-pro] [--duration 5] [--n 1-2] [--no-loop] [--natural-pace | --scene] [--whiten] [--out DIR] [--over-cap]
//   design-harness image finish <still.png> <NN.raw.mp4> [--whiten] [--no-loop]
//
// From the settings (`--surface`, else the first `site` surface): the styles are
// the surface's image-styles record, `<surfaces.<s>.records.imageStyles>/<style>.json`
// with their reference images in `<style>/refs/` (a style file anywhere is named by
// its path ending in .json, settings or not); a brief gets `defaults.images.clipCap` clips,
// counted in the clip ledger `~/.cache/design-harness/<project-slug>/animate-ledger.json`
// (outside the repository and the temp folder, so the cap survives a reboot
// and every worktree). The fal.ai key is FAL_KEY — from the environment, or from the
// user's key file `~/.config/design-harness/keys.env`, which the dispatcher reads —
// else fal's own `~/.config/fal/key`.
// `animate` and `finish` need ffmpeg on PATH. SVG previews are rendered with
// resvg from the plugin's own dependencies, macOS Quick Look the fallback.
//
// generate writes to the OS temp folder (`image-gen/<time>-<style>-<subject>/`)
// or `--out DIR`, prints every file path and a manifest.json with the full
// prompt, the engine and the fal request ids; it never writes into the
// repository. The raster model, Nano Banana 3, is billed by tokens: about
// US$0.06 for an image at 1K and US$0.07 at 2K, its reasoning included (one
// image of each measured 2026-12-26); a reply that reasons longer costs more.
// Read a model's current price from fal before a large run.
//
// animate renders with Kling v3 Standard (`kling`, the default) or Kling v3 Pro
// (`kling-pro`, the better render, for a loop that fills the window); 3–15 s.
// Neither takes a seed, so animate has no --seed.
// The named elements move slowly and slightly, noticed only on a second look;
// with --natural-pace each moves at the pace it would have if the scene were
// filmed, for a depth picture's loop or a video section's generated loop
// (docs/site/pictures.md → „Depth pictures", „Video sections"); with --scene, a video
// section's alone, everything the motion text tells happens, a camera move included.
//
// Exit codes: 0 done · 1 bad arguments, no key, no style, a refused clip ·
// 2 no styles to list.
//
// The pure half is imageLib.mjs, tested by image.test.mjs.

import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { basename, dirname, extname, join, resolve } from 'node:path'

import { resolveSurface, takeSurfaceOption } from '../../lib/browser/surface.mjs'
import { loadResvg } from '../../lib/deps.mjs'
import { keysFile } from '../../lib/keys.mjs'
import { ffmpeg, ffmpegFrames, ffmpegProbe, requireFfmpeg } from '../../lib/ffmpeg.mjs'
import {
  ANIMATE_CLIP_CAP,
  ENDPOINTS,
  MAX_REFERENCES,
  METRICS_WIDTH,
  applyLut,
  buildRequests,
  buildVideoRequests,
  clipCapStatus,
  cubeLut3d,
  detectPaperColour,
  estimateClipCostUsd,
  extensionFor,
  falKey,
  fitColourMatch,
  judgeMotion,
  meanAbsDiff,
  metricsHeight,
  motionMetrics,
  parseArgs,
  parseVideoSize,
  resolveAnimateOptions,
  resolveOptions,
  resolveStyleLocation,
  runFolderName,
  validateAnimateBrief,
  validateStyle,
  whiteStretchMultipliers,
} from './imageLib.mjs'

const KEY_FILE = join(homedir(), '.config', 'fal', 'key')
const POLL_MS = 1500
const TIMEOUT_MS = 5 * 60 * 1000
// A video model queues and renders for minutes, not seconds.
const VIDEO_TIMEOUT_MS = 15 * 60 * 1000
const STILL_MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }

// The settings, when the working directory has them: the styles folder and the
// user-state folder of the clip ledger.
let surfaceArg
let argv
try {
  ;({ surface: surfaceArg, rest: argv } = takeSurfaceOption(process.argv.slice(2)))
} catch (error) {
  console.error(`image: ${error.message}`)
  process.exit(1)
}
const found = await resolveSurface({ surface: surfaceArg }).catch((error) => {
  console.error(`image: ${error.message}`)
  for (const d of error.details ?? []) console.error(`  ${d}`)
  process.exit(1)
})
const config = found?.config ?? null
const STYLES_DIR = found ? found.surface.records.imageStyles : null
const CLIP_CAP = ANIMATE_CLIP_CAP
const LEDGER_FILE = config ? join(config.userStateDir, 'animate-ledger.json') : null

function fail(message, code = 1) {
  console.error(message)
  process.exit(code)
}

function readKey() {
  const key = falKey(process.env, () => (existsSync(KEY_FILE) ? readFileSync(KEY_FILE, 'utf8') : null))
  if (key) return key
  fail(
    `No fal.ai key: FAL_KEY is in neither the environment nor ${keysFile()} (nor fal's own ${KEY_FILE}).\n` +
      `Create one at https://fal.ai/dashboard/keys and paste it after FAL_KEY= in ${keysFile()}\n` +
      '(the dispatcher reads that file for every project and worktree; never put the key in a repository).',
  )
}

function location(name) {
  try {
    return resolveStyleLocation(name, STYLES_DIR)
  } catch (error) {
    return fail(error.message)
  }
}

function stylePath(name) {
  return location(name).json
}

function refsDir(name) {
  return location(name).refs
}

function styleName(name) {
  return location(name).name
}

function loadStyle(name) {
  if (!name) fail('Name a style, or give a scratch style file by its path ending in .json. List the committed ones with: design-harness image styles')
  const path = stylePath(name)
  if (!existsSync(path)) fail(`No style "${name}" (${path}).`)
  try {
    return validateStyle(JSON.parse(readFileSync(path, 'utf8')), styleName(name))
  } catch (error) {
    fail(error.message)
  }
}

function listReferences(name) {
  const dir = refsDir(name)
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((file) => extname(file).toLowerCase() === '.png')
    .sort()
    .map((file) => join(dir, file))
}

function dataUri(path, mime) {
  return `data:${mime};base64,${readFileSync(path).toString('base64')}`
}

async function falFetch(url, key, init = {}) {
  const response = await fetch(url, {
    ...init,
    headers: { Authorization: `Key ${key}`, 'Content-Type': 'application/json', ...init.headers },
  })
  const text = await response.text()
  if (!response.ok) throw new Error(`fal.ai ${response.status} on ${url}\n${text.slice(0, 2000)}`)
  return JSON.parse(text)
}

// Submits to the queue and waits for the result. The status and result URLs
// come back from the submit call: for an endpoint with a sub-path
// (recraft/v3/text-to-image) they are not the submit URL plus a suffix.
async function runQueued(endpoint, body, key, timeoutMs = TIMEOUT_MS) {
  const submitted = await falFetch(`https://queue.fal.run/${endpoint}`, key, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  const started = Date.now()
  for (;;) {
    const status = await falFetch(submitted.status_url, key)
    if (status.status === 'COMPLETED') {
      if (status.error) throw new Error(`fal.ai request ${submitted.request_id} failed: ${status.error}`)
      break
    }
    if (Date.now() - started > timeoutMs) {
      throw new Error(`fal.ai request ${submitted.request_id} still ${status.status} after ${timeoutMs / 60000} min — gave up`)
    }
    await new Promise((done) => setTimeout(done, POLL_MS))
  }
  const result = await falFetch(submitted.response_url, key)
  return { requestId: submitted.request_id, result }
}

async function download(url, path) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`)
  writeFileSync(path, Buffer.from(await response.arrayBuffer()))
}

// Claude reads PNG, not SVG, so every SVG gets a PNG preview beside it.
// resvg comes from the plugin's own dependencies; macOS Quick Look is the
// fallback.
function renderSvgPreview(svgPath) {
  const pngPath = svgPath.replace(/\.svg$/, '.preview.png')
  try {
    const { Resvg } = loadResvg()
    const png = new Resvg(readFileSync(svgPath), { fitTo: { mode: 'width', value: 1200 } }).render().asPng()
    writeFileSync(pngPath, png)
    return pngPath
  } catch {
    // fall through to Quick Look
  }
  if (process.platform === 'darwin') {
    try {
      const outDir = dirname(svgPath)
      execFileSync('qlmanage', ['-t', '-s', '1200', '-o', outDir, svgPath], { stdio: 'ignore' })
      const qlPath = `${svgPath}.png`
      if (existsSync(qlPath)) {
        copyFileSync(qlPath, pngPath)
        rmSync(qlPath)
        return pngPath
      }
    } catch {
      // no preview possible
    }
  }
  return null
}

function commandStyles() {
  if (!STYLES_DIR) fail('No settings file: the styles are listed from the surface\'s image-styles record (surfaces.<s>.records.imageStyles). Run inside a project with a design-harness.json.')
  const files = existsSync(STYLES_DIR) ? readdirSync(STYLES_DIR).filter((f) => f.endsWith('.json')) : []
  if (files.length === 0) fail(`No styles yet (${STYLES_DIR}).`, 2)
  for (const file of files.sort()) {
    const name = basename(file, '.json')
    const style = loadStyle(name)
    const refs = listReferences(name).length
    const trained = style.vector.styleId ? 'trained' : 'not trained'
    console.log(`${name}  [${style.defaultEngine}; ${refs} reference image(s); vector style ${trained}]`)
    console.log(`  ${style.description}`)
  }
}

async function commandGenerate(positional, flags) {
  const [name, subject] = positional
  if (!subject) {
    fail('Usage: generate <style> "<subject>" [--engine vector|raster] [--n 1-4] [--aspect 4:3] [--seed N] [--resolution 1K|2K|4K] [--edit <image.png>] [--out DIR]')
  }
  const style = loadStyle(name)
  let options
  try {
    options = resolveOptions(style, flags)
  } catch (error) {
    fail(error.message)
  }
  let editDataUri
  if (options.edit !== undefined) {
    const editPath = resolve(options.edit)
    if (!existsSync(editPath)) fail(`No file ${editPath}`)
    const mime = STILL_MIME[extname(editPath).toLowerCase()]
    if (!mime) fail('The picture to edit must be PNG, JPEG or WebP.')
    options = { ...options, edit: editPath }
    editDataUri = dataUri(editPath, mime)
  }
  const key = readKey()

  const references = options.engine === 'raster' ? listReferences(name) : []
  const requests = buildRequests({
    subject,
    style,
    options,
    referenceDataUris: references.map((path) => dataUri(path, 'image/png')),
    editDataUri,
  })

  const outDir = resolve(typeof flags.out === 'string' ? flags.out : join(tmpdir(), 'image-gen', runFolderName(styleName(name), subject)))
  mkdirSync(outDir, { recursive: true })

  console.log(`Generating ${options.n} × ${options.engine} (${requests[0].endpoint}) in style "${name}"…`)
  const runs = await Promise.all(requests.map((request) => runQueued(request.endpoint, request.body, key)))

  const files = []
  let index = 1
  for (const { result } of runs) {
    for (const image of result.images ?? []) {
      const path = join(outDir, `${String(index).padStart(2, '0')}.${extensionFor(image.content_type, image.url)}`)
      await download(image.url, path)
      const preview = path.endsWith('.svg') ? renderSvgPreview(path) : null
      files.push({ path, preview, sourceUrl: image.url })
      index++
    }
  }
  if (files.length === 0) fail(`fal.ai returned no images:\n${JSON.stringify(runs.map((r) => r.result), null, 2)}`)

  writeFileSync(
    join(outDir, 'manifest.json'),
    JSON.stringify(
      {
        style: name,
        subject,
        options,
        references: references.map((path) => basename(path)),
        requests: requests.map((request, i) => ({
          endpoint: request.endpoint,
          requestId: runs[i].requestId,
          seed: runs[i].result.seed ?? request.body.seed ?? null,
          prompt: request.body.prompt,
        })),
        files: files.map((file) => ({ file: basename(file.path), preview: file.preview && basename(file.preview) })),
        createdAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  )

  console.log(`Prompt: ${requests[0].body.prompt}`)
  if (options.edit !== undefined) console.log(`Editing: ${options.edit} (sent first, before the references)`)
  if (options.engine === 'raster') console.log(`Reference images: ${references.length}`)
  console.log('Files:')
  for (const file of files) {
    console.log(`  ${file.path}`)
    if (file.path.endsWith('.svg')) console.log(`    preview: ${file.preview ?? 'none — no SVG renderer found'}`)
  }
}

function commandAdopt(positional) {
  const [name, source] = positional
  if (!source) fail('Usage: adopt <style> <image.png>')
  loadStyle(name)
  const path = resolve(source)
  if (!existsSync(path)) fail(`No file ${path}`)
  if (extname(path).toLowerCase() !== '.png') {
    fail('Reference images must be PNG. For an SVG, adopt its .preview.png.')
  }
  const existing = listReferences(name)
  if (existing.length >= MAX_REFERENCES) {
    fail(`Style "${name}" already has ${MAX_REFERENCES} reference images — remove one from ${refsDir(name)} first.`)
  }
  mkdirSync(refsDir(name), { recursive: true })
  const target = join(refsDir(name), `${String(existing.length + 1).padStart(2, '0')}.png`)
  copyFileSync(path, target)
  console.log(`Added ${target} (${existing.length + 1}/${MAX_REFERENCES}).`)
  console.log('The raster engine uses it from the next run. For the vector engine, run: train ' + name)
}

async function commandTrain(positional) {
  const [name] = positional
  const style = loadStyle(name)
  const references = listReferences(name)
  if (references.length === 0) fail(`Style "${name}" has no reference images. Add approved ones with: adopt ${name} <image.png>`)
  const key = readKey()

  const zipPath = join(tmpdir(), `image-gen-${name}-refs-${Date.now()}.zip`)
  execFileSync('zip', ['-j', '-q', zipPath, ...references])
  let styleId
  try {
    const { result } = await runQueued(
      ENDPOINTS.createStyle,
      { images_data_url: dataUri(zipPath, 'application/zip'), base_style: style.vector.style },
      key,
    )
    styleId = result.style_id
  } finally {
    rmSync(zipPath, { force: true })
  }
  if (!styleId) fail('fal.ai returned no style_id.')

  const raw = JSON.parse(readFileSync(stylePath(name), 'utf8'))
  raw.vector.styleId = styleId
  writeFileSync(stylePath(name), JSON.stringify(raw, null, 2) + '\n')
  console.log(`Trained style ${styleId} from ${references.length} reference image(s); saved to ${stylePath(name)}.`)
}

// `ffmpeg -i` with no output exits non-zero by design; its stderr is the probe.
function probeVideoSize(file) {
  return parseVideoSize(ffmpegProbe(file))
}

/**
 * Turns a model's raw clip into what a page serves — silent H.264 MP4 and
 * VP9 WebM, plus the first frame as the poster (also the still a
 * reduced-motion visitor sees) — and into what Claude can judge: a sheet of
 * eight frames and the motion numbers, both taken from the encoded MP4.
 *
 * The clip is colour-matched to the still it came from (see fitColourMatch),
 * so it can stand where the still stood. --whiten then stretches the still's
 * paper to white exactly as prepare-web.mjs does for a painting, so the page
 * can print the clip with mix-blend-mode: multiply. The output is converted to
 * and tagged as BT.709, so a browser decodes the colours the poster shows.
 */
function finishClip(raw, base, stillPath, options) {
  const { width, height } = probeVideoSize(raw)
  const rgbFrame = (input, extra = []) =>
    ffmpegFrames(['-i', input, ...extra, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'])
  const first = rgbFrame(raw)
  const still = rgbFrame(stillPath, ['-vf', `scale=${width}:${height}:flags=area`])
  const match = fitColourMatch(first, still)
  const matchBefore = meanAbsDiff(first, still)
  const matchAfter = meanAbsDiff(applyLut(first, match), still)
  const paper = options.whiten ? detectPaperColour(still, width, height, 3) : null
  const lut = `${base}.colour.cube`
  writeFileSync(lut, cubeLut3d(match, paper ? whiteStretchMultipliers(paper) : undefined))
  const vf = ['-vf', `format=rgb24,lut3d=file=${lut}:interp=tetrahedral,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`]
  const bt709 = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv']
  const mp4 = `${base}.mp4`
  const webm = `${base}.webm`
  const poster = `${base}.poster.png`
  const sheet = `${base}.frames.png`
  ffmpeg(['-i', raw, ...vf, '-an', '-c:v', 'libx264', '-crf', '23', ...bt709, '-movflags', '+faststart', mp4])
  ffmpeg(['-i', raw, ...vf, '-an', '-c:v', 'libvpx-vp9', '-crf', '34', '-b:v', '0', ...bt709, webm])
  ffmpeg(['-i', mp4, '-frames:v', '1', poster])

  const mh = metricsHeight(width, height)
  const grey = ffmpegFrames(['-i', mp4, '-vf', `scale=${METRICS_WIDTH}:${mh},format=gray`, '-f', 'rawvideo', 'pipe:1'])
  const frameBytes = METRICS_WIDTH * mh
  const frames = []
  for (let offset = 0; offset + frameBytes <= grey.length; offset += frameBytes) {
    frames.push(grey.subarray(offset, offset + frameBytes))
  }
  const metrics = motionMetrics(frames)

  // Eight evenly spaced frames, first included, four across.
  const every = Math.max(1, Math.floor((frames.length - 1) / 7))
  ffmpeg([
    '-i', mp4,
    '-vf', `select=not(mod(n\\,${every})),scale=480:-2,tile=4x2:padding=8:color=white`,
    '-fps_mode', 'passthrough', '-frames:v', '1', sheet,
  ])
  return { mp4, webm, poster, sheet, width, height, frames: frames.length, paper, matchBefore, matchAfter, metrics }
}

function readLedger() {
  if (!LEDGER_FILE) fail('No settings file: animate counts each brief\'s clips in the project\'s clip ledger. Run inside a project with a design-harness.json.')
  if (!existsSync(LEDGER_FILE)) return {}
  try {
    return JSON.parse(readFileSync(LEDGER_FILE, 'utf8'))
  } catch {
    fail(`The clip ledger ${LEDGER_FILE} is not valid JSON; fix it by hand rather than deleting it.`)
  }
}

function readBrief(path) {
  if (typeof path !== 'string') {
    fail(
      'animate needs --brief <file.json>: the approved still and motion, as ' +
        '{ "id", "still", "motion", "approved" }.',
    )
  }
  const briefPath = resolve(path)
  if (!existsSync(briefPath)) fail(`No brief ${briefPath}`)
  let brief
  try {
    brief = JSON.parse(readFileSync(briefPath, 'utf8'))
  } catch {
    fail(`The brief ${briefPath} is not valid JSON.`)
  }
  const errors = validateAnimateBrief(brief)
  if (errors.length) fail(`The brief ${briefPath} is incomplete:\n  ${errors.join('\n  ')}`)
  return brief
}

async function commandAnimate(positional, flags) {
  const usage =
    'Usage: animate <style> <still.png> "<what moves>" --brief <file.json> [--model kling|kling-pro] [--duration 5] [--n 1-2] [--no-loop] [--natural-pace | --scene] [--whiten] [--out DIR] [--over-cap]'
  const [name, still, motion] = positional
  if (!motion) fail(usage)
  const style = loadStyle(name)
  let options
  try {
    options = resolveAnimateOptions(flags)
  } catch (error) {
    fail(error.message)
  }
  const brief = readBrief(flags.brief)
  const stillPath = resolve(still)
  if (!existsSync(stillPath)) fail(`No file ${stillPath}`)
  const mime = STILL_MIME[extname(stillPath).toLowerCase()]
  if (!mime) fail('The still must be PNG, JPEG or WebP. For an SVG, animate its .preview.png.')

  requireFfmpeg('animate (to finish the clips it pays for)')
  const previous = readLedger()[brief.id] ?? []
  const cap = clipCapStatus(previous, options.n, { cap: CLIP_CAP, overCap: flags['over-cap'] === true })
  if (!cap.allowed) {
    fail(
      `Brief "${brief.id}" has used ${cap.used} of its ${cap.cap} clips:\n` +
        previous.map((run) => `  ${run.at}  ${run.n} × ${run.model} ${run.duration} s  ${run.outDir}`).join('\n') +
        '\nTake those frame sheets back to the owner, save a depth picture\'s or a video section\'s loop, which then stands on its still. Pass --over-cap only on the owner\'s word.',
    )
  }
  const estimate = estimateClipCostUsd(options)
  const key = readKey()

  const requests = buildVideoRequests({ motion, style, options, imageDataUri: dataUri(stillPath, mime) })
  const outDir = resolve(typeof flags.out === 'string' ? flags.out : join(tmpdir(), 'image-gen', runFolderName(`${styleName(name)}-motion`, motion)))
  mkdirSync(outDir, { recursive: true })

  console.log(
    `Animating ${options.n} × ${options.model} (${requests[0].endpoint}), ${options.duration} s, ` +
      `${options.loop ? 'looping' : 'not looping'}, in style "${name}"… (minutes, not seconds)\n` +
      `Brief "${brief.id}": clip ${cap.used + 1}${options.n > 1 ? `–${cap.used + options.n}` : ''} of ${cap.cap}, about US$${estimate.toFixed(2)}.`,
  )
  const runs = await Promise.all(requests.map((request) => runQueued(request.endpoint, request.body, key, VIDEO_TIMEOUT_MS)))
  // Paid for once the models answer, whatever the finishing below makes of it.
  // Read again, not the copy read before the models were called: another animate (a
  // direction built beside this one) may have recorded its clips in the minutes between,
  // and writing the old copy back would drop them from the count the cap is checked by.
  mkdirSync(dirname(LEDGER_FILE), { recursive: true })
  const current = readLedger()
  current[brief.id] = [
    ...(current[brief.id] ?? []),
    { at: new Date().toISOString(), model: options.model, duration: options.duration, n: options.n, estimateUsd: estimate, still: stillPath, outDir },
  ]
  writeFileSync(LEDGER_FILE, JSON.stringify(current, null, 2))

  const clips = []
  for (const [i, { result }] of runs.entries()) {
    const url = result.video?.url
    if (!url) fail(`fal.ai returned no video:\n${JSON.stringify(result, null, 2)}`)
    const base = join(outDir, String(i + 1).padStart(2, '0'))
    const raw = `${base}.raw.mp4`
    await download(url, raw)
    clips.push({ ...finishClip(raw, base, stillPath, options), raw, seed: result.seed ?? null })
  }

  writeFileSync(
    join(outDir, 'manifest.json'),
    JSON.stringify(
      {
        style: name,
        brief: brief.id,
        still: stillPath,
        motion,
        options,
        requests: requests.map((request, i) => ({
          endpoint: request.endpoint,
          requestId: runs[i].requestId,
          prompt: request.body.prompt,
          seed: clips[i].seed,
        })),
        clips: clips.map((clip) => ({
          mp4: basename(clip.mp4),
          webm: basename(clip.webm),
          poster: basename(clip.poster),
          sheet: basename(clip.sheet),
          size: `${clip.width}x${clip.height}`,
          frames: clip.frames,
          paper: clip.paper,
          colourMatch: { before: clip.matchBefore, after: clip.matchAfter },
          metrics: clip.metrics,
        })),
        createdAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  )

  console.log(`Prompt: ${requests[0].body.prompt}`)
  for (const clip of clips) reportClip(clip, options)
}

function reportClip(clip, options) {
  const pct = (v) => `${(v * 100).toFixed(1)} %`
  console.log(`\n${clip.sheet}   ← look at this: eight frames, first to last`)
  for (const file of [clip.mp4, clip.webm, clip.poster]) {
    console.log(`  ${file}  (${(statSync(file).size / 1024).toFixed(0)} KB)`)
  }
  console.log(
    `  colour matched to the still: mean difference ${clip.matchBefore.toFixed(1)} → ${clip.matchAfter.toFixed(1)} levels of 255`,
  )
  if (clip.paper) console.log(`  still's paper rgb(${clip.paper.r}, ${clip.paper.g}, ${clip.paper.b}) → white`)
  const m = clip.metrics
  console.log(
    `  ${clip.width}×${clip.height}, ${clip.frames} frames; moves at some point: ${pct(m.movingArea)}, ` +
      `at most at once: ${pct(m.peakFrameArea)}, biggest frame-to-frame change: ${pct(m.biggestStep)}` +
      (options.loop ? `, loop seam: ${pct(m.seam)}` : ''),
  )
  const warnings = judgeMotion(m, { loop: options.loop, naturalPace: options.naturalPace, scene: options.scene })
  for (const warning of warnings) console.log(`  ! ${warning}`)
  if (warnings.length === 0) console.log(`  numbers look like a ${options.scene || options.naturalPace ? 'clean' : 'quiet'} loop — judge the sheet, then the clip on its page`)
}

// Re-runs the finishing on a clip already downloaded (a re-encode with
// --whiten, say), without paying for another generation. Writes beside it.
function commandFinish(positional, flags) {
  const [still, raw] = positional
  if (!raw) fail('Usage: finish <still.png> <NN.raw.mp4> [--whiten] [--no-loop]')
  for (const file of [still, raw]) if (!existsSync(file)) fail(`No file ${resolve(file)}`)
  if (!raw.endsWith('.raw.mp4')) fail('Pass the NN.raw.mp4 that animate downloaded; its siblings are rewritten.')
  const options = { loop: flags['no-loop'] !== true, whiten: flags.whiten === true }
  requireFfmpeg('finish')
  const rawPath = resolve(raw)
  reportClip(finishClip(rawPath, rawPath.replace(/\.raw\.mp4$/, ''), resolve(still), options), options)
}

const { positional, flags } = parseArgs(argv)
const [command, ...rest] = positional

try {
  if (command === 'styles') commandStyles()
  else if (command === 'generate') await commandGenerate(rest, flags)
  else if (command === 'adopt') commandAdopt(rest)
  else if (command === 'train') await commandTrain(rest)
  else if (command === 'animate') await commandAnimate(rest, flags)
  else if (command === 'finish') commandFinish(rest, flags)
  else fail('Commands: styles | generate <style> "<subject>" | adopt <style> <image.png> | train <style> | animate <style> <still.png> "<what moves>" | finish <still.png> <NN.raw.mp4>')
} catch (error) {
  fail(`image: ${error.message}`)
}
