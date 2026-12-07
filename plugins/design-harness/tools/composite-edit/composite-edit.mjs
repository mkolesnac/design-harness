#!/usr/bin/env node
// design-harness composite-edit — puts a generated edit's region back onto the
// painting it was made from, so everything outside that region stays the
// painting's own pixels. Use it after `design-harness image generate --edit`
// changed one thing in a picture and repainted the rest a little: only the
// box is taken from the edit.
//
//   design-harness composite-edit <painting.png> <edit.png> <out.png> --box l,t,w,h \
//     [--feather 16] [--feather-right N] [--keep l,t,w,h;l,t,w,h] [--tone] \
//     [--match-dark l,t,w,h[;l,t,w,h]] [--check l,t,w,h]
//
// --box          the region of the edit to let through, feathered on every side
// --feather-right a shorter ramp on the right edge only, to end just short of an object
// --keep         boxes inside --box kept from the painting (';' between boxes)
// --tone         give the edit the painting's low-frequency colour first (its desk, its wall)
// --match-dark   shift the edit's dark pixels in the first box to the painting's dark
//                pixels in the second (the same object in its old position); one box
//                means the same box in both
// --check        also write <out>.check.png: that region from the painting and the
//                result side by side at 3×, to look at before trusting the file
//
// sharp comes from the plugin's own dependencies.
//
// Exit codes: 0 written · 1 bad arguments, a missing file or a failure.
//
// The pure half is compositeEditLib.mjs, tested by composite-edit.test.mjs.
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

import { loadSharp } from '../../lib/deps.mjs'
import { parseArgs } from '../image/imageLib.mjs'
import { boxMask, compositeThrough, matchDark, parseBox, toneTransfer } from './compositeEditLib.mjs'

const USAGE =
  'Usage: design-harness composite-edit <painting.png> <edit.png> <out.png> --box l,t,w,h [--feather N] [--feather-right N] [--keep l,t,w,h;…] [--tone] [--match-dark l,t,w,h[;l,t,w,h]] [--check l,t,w,h]'

function fail(message, code = 1) {
  console.error(message)
  process.exit(code)
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2))
  const [paintingPath, editPath, outPath] = positional.map((p) => (p ? resolve(p) : p))
  if (!paintingPath || !editPath || !outPath || typeof flags.box !== 'string') fail(USAGE)
  for (const p of [paintingPath, editPath]) if (!existsSync(p)) fail(`No file ${p}`)

  const sharp = loadSharp()
  const painting = await sharp(paintingPath).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width, height } = painting.info
  const editRaw = await sharp(editPath).removeAlpha().resize(width, height, { fit: 'fill' }).raw().toBuffer()

  const box = parseBox(flags.box)
  const feather = flags.feather === undefined ? 16 : Number(flags.feather)
  const featherRight = flags['feather-right'] === undefined ? feather : Number(flags['feather-right'])
  const keep = typeof flags.keep === 'string' ? flags.keep.split(';').map((s) => parseBox(s, 'keep')) : []

  let edit = new Uint8Array(editRaw)
  if (flags.tone) {
    const toned = toneTransfer(painting.data, edit, width, height, box)
    edit = toned.out
    console.log(`tone: the painting's low-frequency colour added back, at most ${toned.maxCorrection.toFixed(1)} levels`)
  }
  if (typeof flags['match-dark'] === 'string') {
    const boxes = flags['match-dark'].split(';').map((s) => parseBox(s, 'match-dark'))
    const matched = matchDark(painting.data, edit, width, boxes[0], boxes[1] ?? boxes[0])
    edit = matched.out
    console.log(
      matched.shift
        ? `match-dark: dark pixels shifted by ${matched.shift.map((v) => v.toFixed(1)).join(', ')}`
        : 'match-dark: no dark pixels found in one of the boxes; nothing shifted',
    )
  }

  const mask = boxMask(width, height, box, { feather, featherRight, keep })
  const out = compositeThrough(painting.data, edit, mask)
  await sharp(Buffer.from(out), { raw: { width, height, channels: 3 } }).png().toFile(outPath)
  let covered = 0
  for (const v of mask) if (v) covered++
  console.log(`${outPath}: ${width} × ${height}, the edit let through on ${((100 * covered) / mask.length).toFixed(2)} % of the picture`)

  if (typeof flags.check === 'string') {
    const c = parseBox(flags.check, 'check')
    const scale = 3
    const tile = async (buf) =>
      sharp(Buffer.from(buf), { raw: { width, height, channels: 3 } })
        .extract(c)
        .resize(c.width * scale, c.height * scale, { kernel: 'lanczos3' })
        .png()
        .toBuffer()
    const left = await tile(painting.data)
    const right = await tile(out)
    const gap = 10
    const checkPath = outPath.replace(/\.png$/i, '') + '.check.png'
    await sharp({
      create: { width: c.width * scale * 2 + gap, height: c.height * scale, channels: 3, background: '#ff0000' },
    })
      .composite([
        { input: left, left: 0, top: 0 },
        { input: right, left: c.width * scale + gap, top: 0 },
      ])
      .png()
      .toFile(checkPath)
    console.log(`${checkPath}: the painting | the result, that region at ${scale}× — look at this before trusting the file`)
  }
}

main().catch((error) => fail(`composite-edit: ${error instanceof Error ? error.message : String(error)}`))
