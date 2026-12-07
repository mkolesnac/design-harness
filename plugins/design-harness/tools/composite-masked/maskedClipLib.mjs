// The pure half of `composite-masked`: parsing a clip's placement, building
// the masks and compositing frames. Everything here works on interleaved RGB
// buffers (as sharp's .raw() and ffmpeg's rawvideo rgb24 give them) or on
// single-channel Uint8Array masks of the still's size, and touches no file.
//
// Why a masked clip exists: a video model re-renders every pixel of the frame
// it is given, so a full-frame clip of a painting comes back softer and paler
// than its still — the colour match recovers the colours, not the texture.
// When only a small thing in the picture should move, the clip is generated
// from a close crop of that thing (so the model paints the motion at
// resolution), placed back into the still's frame, and let through only where
// that thing moves. Every other pixel of every frame is the still's own.

// How far a pixel must differ (in any channel) to count as the thing's
// footprint against the still without it, and as motion against a clip's
// first frame. Both sit above codec noise.
export const FOOTPRINT_THRESHOLD = 22
export const MOTION_THRESHOLD = 18
// Motion is sampled every Nth frame, and on the last frame; a leaf that moves
// at all moves within eight frames at 24 fps.
export const MOTION_SAMPLE_EVERY = 8
// The core mask is grown by this many pixels and feathered by this blur, so
// the clip's edge never shows as a hard seam in the still.
export const MASK_GROW_PX = 4
export const MASK_FEATHER_SIGMA = 2

/**
 * `<clip>@<left>,<top>,<width>,<height>@<x0>,<y0>,<x1>,<y1>[;<x0>,<y0>,<x1>,<y1>…][@full]`
 *
 * The crop is where the clip's frame sits in the still (still pixels); the
 * clip is scaled to that size. The boxes bound where the clip may show at
 * all (still pixels, exclusive upper bounds). `@full` says the clip shows the
 * whole still rather than the crop, so the crop is cut out of it after
 * scaling to the still's size.
 */
export function parseClipSpec(spec) {
  const parts = spec.split('@')
  if (parts.length < 3 || parts.length > 4) throw new Error(`Clip spec needs <path>@<crop>@<boxes>[@full]: ${spec}`)
  const [path, cropText, boxesText, kind] = parts
  if (kind !== undefined && kind !== 'full') throw new Error(`Unknown clip kind "${kind}" in ${spec}; only "full" is allowed`)
  const crop = numbers(cropText, 4, spec)
  const [left, top, width, height] = crop
  if (width <= 0 || height <= 0) throw new Error(`Crop width and height must be positive: ${spec}`)
  const boxes = boxesText.split(';').map((b) => {
    const [x0, y0, x1, y1] = numbers(b, 4, spec)
    if (x1 <= x0 || y1 <= y0) throw new Error(`A box must have x1 > x0 and y1 > y0: ${b} in ${spec}`)
    return { x0, y0, x1, y1 }
  })
  return { path, left, top, width, height, boxes, full: kind === 'full' }
}

function numbers(text, count, spec) {
  const values = text.split(',').map((v) => Number(v))
  if (values.length !== count || values.some((v) => !Number.isInteger(v))) {
    throw new Error(`Expected ${count} integers, got "${text}" in ${spec}`)
  }
  return values
}

/** A mask (0/255) of a box list, in a frame of width × height. */
export function boxesMask(boxes, width, height) {
  const mask = new Uint8Array(width * height)
  for (const b of boxes) {
    for (let y = Math.max(0, b.y0); y < Math.min(height, b.y1); y++) {
      for (let x = Math.max(0, b.x0); x < Math.min(width, b.x1); x++) mask[y * width + x] = 255
    }
  }
  return mask
}

/** Grows every set pixel of a mask into a disc of the given radius. */
export function dilate(mask, width, height, radius) {
  if (radius <= 0) return Uint8Array.from(mask)
  const out = new Uint8Array(mask.length)
  const r2 = radius * radius
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!mask[y * width + x]) continue
      for (let dy = -radius; dy <= radius; dy++) {
        const yy = y + dy
        if (yy < 0 || yy >= height) continue
        for (let dx = -radius; dx <= radius; dx++) {
          if (dx * dx + dy * dy > r2) continue
          const xx = x + dx
          if (xx >= 0 && xx < width) out[yy * width + xx] = 255
        }
      }
    }
  }
  return out
}

/**
 * Where the thing that should move is, inside the boxes: the still's pixels
 * that differ from a variant of the still painted without that thing. RGB
 * buffers of the still's size.
 */
export function footprintMask(still, without, boxes, width, height, threshold = FOOTPRINT_THRESHOLD) {
  const mask = new Uint8Array(width * height)
  for (const b of boxes) {
    for (let y = Math.max(0, b.y0); y < Math.min(height, b.y1); y++) {
      for (let x = Math.max(0, b.x0); x < Math.min(width, b.x1); x++) {
        const i = (y * width + x) * 3
        const d = Math.max(Math.abs(still[i] - without[i]), Math.abs(still[i + 1] - without[i + 1]), Math.abs(still[i + 2] - without[i + 2]))
        if (d > threshold) mask[y * width + x] = 255
      }
    }
  }
  return mask
}

/**
 * Where a clip moves, in the still's frame: the pixels inside `allowed`
 * (a mask of the still's size) whose colour in any sampled frame differs
 * from the clip's first frame. `clip` is { frames, width, height, left, top }
 * with `frames` the clip's RGB frames concatenated.
 */
export function motionMask(clip, allowed, width, height, { threshold = MOTION_THRESHOLD, every = MOTION_SAMPLE_EVERY } = {}) {
  const mask = new Uint8Array(width * height)
  const frameBytes = clip.width * clip.height * 3
  const frameCount = Math.floor(clip.frames.length / frameBytes)
  for (let cy = 0; cy < clip.height; cy++) {
    const y = cy + clip.top
    if (y < 0 || y >= height) continue
    for (let cx = 0; cx < clip.width; cx++) {
      const x = cx + clip.left
      if (x < 0 || x >= width) continue
      const p = y * width + x
      if (!allowed[p]) continue
      const i0 = (cy * clip.width + cx) * 3
      // Every Nth frame, and the last frame whatever N, so a short clip is still read.
      for (let f = every; f < frameCount + every; f += every) {
        const frame = Math.min(f, frameCount - 1)
        if (frame <= 0) break
        const j = frame * frameBytes + i0
        if (
          Math.abs(clip.frames[j] - clip.frames[i0]) > threshold ||
          Math.abs(clip.frames[j + 1] - clip.frames[i0 + 1]) > threshold ||
          Math.abs(clip.frames[j + 2] - clip.frames[i0 + 2]) > threshold
        ) {
          mask[p] = 255
          break
        }
      }
    }
  }
  return mask
}

/** The pixel-wise union of masks. */
export function unionMasks(...masks) {
  const out = new Uint8Array(masks[0].length)
  for (const m of masks) for (let p = 0; p < out.length; p++) if (m[p] > out[p]) out[p] = m[p]
  return out
}

/**
 * The hard mask a clip is let through: its footprint, plus where it moves
 * near that footprint. Without a footprint (no "without" still), motion
 * anywhere inside the boxes counts.
 */
export function coreMask({ footprint, allowed, clip, width, height, near }) {
  if (!footprint) return motionMask(clip, allowed, width, height)
  const nearby = dilate(footprint, width, height, near)
  // Restrict the neighbourhood to the boxes, which `allowed` already is.
  for (let p = 0; p < nearby.length; p++) if (!allowed[p]) nearby[p] = 0
  return unionMasks(footprint, motionMask(clip, nearby, width, height))
}

/**
 * One output frame: the ground everywhere, each clip's frame f let through
 * its soft mask (Float32Array of 0…1, the still's size). Writes into `out`
 * (RGB, the still's size) and returns it.
 */
export function compositeFrame(out, ground, clips, f, width, height) {
  out.set(ground)
  for (const clip of clips) {
    const frameBytes = clip.width * clip.height * 3
    const offset = f * frameBytes
    for (let cy = 0; cy < clip.height; cy++) {
      const y = cy + clip.top
      if (y < 0 || y >= height) continue
      for (let cx = 0; cx < clip.width; cx++) {
        const x = cx + clip.left
        if (x < 0 || x >= width) continue
        const p = y * width + x
        const m = clip.mask[p]
        if (m <= 0) continue
        const i = p * 3
        const j = offset + (cy * clip.width + cx) * 3
        out[i] += (clip.frames[j] - out[i]) * m
        out[i + 1] += (clip.frames[j + 1] - out[i + 1]) * m
        out[i + 2] += (clip.frames[j + 2] - out[i + 2]) * m
      }
    }
  }
  return out
}

/**
 * Blends a frame toward the first frame inside the mask by t (0…1), so the
 * last frames of a clip land on its first and the loop has no seam.
 */
export function blendTowardFirst(frame, first, mask, t) {
  for (let p = 0; p < mask.length; p++) {
    if (!mask[p]) continue
    const i = p * 3
    frame[i] += (first[i] - frame[i]) * t
    frame[i + 1] += (first[i + 1] - frame[i + 1]) * t
    frame[i + 2] += (first[i + 2] - frame[i + 2]) * t
  }
  return frame
}

/** Weight of frame f of n for the seam blend over the last `seam` frames. */
export function seamWeight(f, frameCount, seam) {
  const k = f - (frameCount - seam)
  return k < 0 ? 0 : (k + 1) / (seam + 1)
}

/** Fraction of a mask that is on (above half). */
export function maskCoverage(mask) {
  let on = 0
  for (let p = 0; p < mask.length; p++) if (mask[p] > 127) on++
  return on / mask.length
}

/**
 * The ffmpeg filter that scales a clip to its crop (or, for a full-frame
 * clip, scales to the still and cuts the crop out) and, when slow > 1,
 * stretches it in time with motion interpolation.
 */
export function clipFilter(clip, { stillWidth, stillHeight, slow = 1, fps = 24 }) {
  const scale = clip.full
    ? `scale=${stillWidth}:${stillHeight}:flags=lanczos,crop=${clip.width}:${clip.height}:${clip.left}:${clip.top}`
    : `scale=${clip.width}:${clip.height}:flags=lanczos`
  const time = slow !== 1 ? `,setpts=${slow}*PTS,minterpolate=fps=${fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1` : ''
  return scale + time
}

export function resolveMaskedOptions(flags) {
  const slow = flags.slow === undefined ? 1 : Number(flags.slow)
  const near = flags.near === undefined ? 10 : Number(flags.near)
  const seam = flags.seam === undefined ? 12 : Number(flags.seam)
  const fps = flags.fps === undefined ? 24 : Number(flags.fps)
  if (!(slow >= 1 && slow <= 4)) throw new Error('--slow must be between 1 and 4')
  if (!(Number.isInteger(near) && near >= 0 && near <= 60)) throw new Error('--near must be an integer between 0 and 60 px')
  if (!(Number.isInteger(seam) && seam >= 0 && seam <= 48)) throw new Error('--seam must be an integer between 0 and 48 frames')
  if (!(Number.isInteger(fps) && fps >= 12 && fps <= 60)) throw new Error('--fps must be an integer between 12 and 60')
  return { slow, near, seam, fps, without: typeof flags.without === 'string' ? flags.without : null }
}
