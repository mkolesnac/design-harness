// The pure half of `composite-edit`: putting a generated edit's region back
// onto the painting it was made from. All buffers are raw RGB, width × height × 3,
// as sharp's `.raw()` gives them.

// "l,t,w,h" → { left, top, width, height }; throws on anything else.
export function parseBox(spec, name = 'box') {
  const parts = String(spec)
    .split(',')
    .map((v) => Number(v.trim()))
  if (parts.length !== 4 || parts.some((v) => !Number.isFinite(v) || v < 0)) {
    throw new Error(`--${name} needs four non-negative numbers: l,t,w,h (got "${spec}")`)
  }
  const [left, top, width, height] = parts
  if (width <= 0 || height <= 0) throw new Error(`--${name} needs a positive width and height (got "${spec}")`)
  return { left, top, width, height }
}

// A feathered box as an alpha mask (0–255, one byte per pixel): full inside,
// ramping linearly to zero over `feather` px from each edge (`featherRight`
// for the right edge alone, so a box can end just short of an object), and
// zero inside every `keep` box, whose edge is softened by a small blur.
export function boxMask(width, height, box, { feather = 16, featherRight = feather, keep = [] } = {}) {
  const mask = new Uint8Array(width * height)
  const x0 = box.left
  const y0 = box.top
  const x1 = box.left + box.width
  const y1 = box.top + box.height
  // The left and top edges are inside the box, the right and bottom edges outside.
  const rampIn = (d, f) => (f <= 0 ? (d >= 0 ? 1 : 0) : Math.min(1, Math.max(0, d / f)))
  const rampOut = (d, f) => (f <= 0 ? (d > 0 ? 1 : 0) : Math.min(1, Math.max(0, d / f)))
  for (let y = 0; y < height; y++) {
    const ay = Math.min(rampIn(y - y0, feather), rampOut(y1 - y, feather))
    if (ay <= 0) continue
    for (let x = 0; x < width; x++) {
      const ax = Math.min(rampIn(x - x0, feather), rampOut(x1 - x, featherRight))
      const v = Math.min(ax, ay)
      if (v > 0) mask[y * width + x] = Math.round(255 * v)
    }
  }
  if (!keep.length) return mask
  const clearKeep = (m) => {
    for (const k of keep) {
      for (let y = k.top; y < Math.min(height, k.top + k.height); y++)
        for (let x = k.left; x < Math.min(width, k.left + k.width); x++) m[y * width + x] = 0
    }
    return m
  }
  // The softening eats into the edit's side only: the kept patch stays wholly the painting's.
  return clearKeep(boxBlur(clearKeep(mask), width, height, 2))
}

// A separable box blur of radius r over a one-byte-per-pixel mask.
export function boxBlur(src, width, height, r) {
  const tmp = new Float32Array(width * height)
  const out = new Uint8Array(width * height)
  const clampX = (x) => Math.min(width - 1, Math.max(0, x))
  const clampY = (y) => Math.min(height - 1, Math.max(0, y))
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let s = 0
      for (let dx = -r; dx <= r; dx++) s += src[y * width + clampX(x + dx)]
      tmp[y * width + x] = s / (2 * r + 1)
    }
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      let s = 0
      for (let dy = -r; dy <= r; dy++) s += tmp[clampY(y + dy) * width + x]
      out[y * width + x] = Math.round(s / (2 * r + 1))
    }
  return out
}

// Gives the edit back the painting's low-frequency colour. Inside `box`, the
// per-pixel difference painting − edit is taken only where the two differ by
// less than `threshold` in every channel (so the object the edit added or moved
// does not vote), blurred twice at `radius` with normalised weights, and added
// to the edit. Returns a new RGB buffer and the largest correction applied.
export function toneTransfer(painting, edit, width, height, box, { threshold = 28, radius = 14 } = {}) {
  const out = new Uint8Array(edit)
  const bw = box.width
  const bh = box.height
  const diff = [0, 1, 2].map(() => new Float32Array(bw * bh))
  const weight = new Float32Array(bw * bh)
  for (let y = 0; y < bh; y++)
    for (let x = 0; x < bw; x++) {
      const px = box.left + x
      const py = box.top + y
      if (px >= width || py >= height) continue
      const i = (py * width + px) * 3
      const d = [painting[i] - edit[i], painting[i + 1] - edit[i + 1], painting[i + 2] - edit[i + 2]]
      const w = Math.max(Math.abs(d[0]), Math.abs(d[1]), Math.abs(d[2])) < threshold ? 1 : 0
      weight[y * bw + x] = w
      for (let c = 0; c < 3; c++) diff[c][y * bw + x] = d[c] * w
    }
  const blurred = (src) => blurFloat(blurFloat(src, bw, bh, radius), bw, bh, radius)
  const wb = blurred(weight)
  const db = diff.map(blurred)
  let maxCorrection = 0
  for (let y = 0; y < bh; y++)
    for (let x = 0; x < bw; x++) {
      const k = y * bw + x
      if (wb[k] < 1e-3) continue
      const px = box.left + x
      const py = box.top + y
      if (px >= width || py >= height) continue
      const i = (py * width + px) * 3
      for (let c = 0; c < 3; c++) {
        const corr = db[c][k] / wb[k]
        maxCorrection = Math.max(maxCorrection, Math.abs(corr))
        out[i + c] = clamp(edit[i + c] + corr)
      }
    }
  return { out, maxCorrection }
}

// Shifts the edit's dark pixels inside `editBox` so that their mean colour
// matches the painting's dark pixels inside `paintingBox` (the same object in
// its old position). A pixel counts as dark below luminance `dark`; the shift
// fades in between `dark + fade` and `dark`, so mid-tones are left alone.
export function matchDark(painting, edit, width, editBox, paintingBox, { dark = 100, fade = 25 } = {}) {
  const lum = (b, i) => 0.299 * b[i] + 0.587 * b[i + 1] + 0.114 * b[i + 2]
  const meanDark = (b, box) => {
    const s = [0, 0, 0]
    let n = 0
    for (let y = box.top; y < box.top + box.height; y++)
      for (let x = box.left; x < box.left + box.width; x++) {
        const i = (y * width + x) * 3
        if (lum(b, i) < dark) {
          s[0] += b[i]
          s[1] += b[i + 1]
          s[2] += b[i + 2]
          n++
        }
      }
    return n ? s.map((v) => v / n) : null
  }
  const mp = meanDark(painting, paintingBox)
  const me = meanDark(edit, editBox)
  const out = new Uint8Array(edit)
  if (!mp || !me) return { out, shift: null }
  const shift = mp.map((v, c) => v - me[c])
  for (let y = editBox.top; y < editBox.top + editBox.height; y++)
    for (let x = editBox.left; x < editBox.left + editBox.width; x++) {
      const i = (y * width + x) * 3
      const w = Math.min(1, Math.max(0, (dark + fade - lum(edit, i)) / fade))
      if (w <= 0) continue
      for (let c = 0; c < 3; c++) out[i + c] = clamp(edit[i + c] + w * shift[c])
    }
  return { out, shift }
}

// painting ⊕ edit through mask: the edit where the mask is 255, the painting
// where it is 0, blended between.
export function compositeThrough(painting, edit, mask) {
  const out = new Uint8Array(painting.length)
  for (let p = 0; p < mask.length; p++) {
    const a = mask[p] / 255
    const i = p * 3
    for (let c = 0; c < 3; c++) out[i + c] = Math.round(painting[i + c] * (1 - a) + edit[i + c] * a)
  }
  return out
}

function blurFloat(src, width, height, r) {
  const tmp = new Float32Array(width * height)
  const out = new Float32Array(width * height)
  const clampX = (x) => Math.min(width - 1, Math.max(0, x))
  const clampY = (y) => Math.min(height - 1, Math.max(0, y))
  for (let y = 0; y < height; y++) {
    let s = 0
    for (let dx = -r; dx <= r; dx++) s += src[y * width + clampX(dx)]
    for (let x = 0; x < width; x++) {
      tmp[y * width + x] = s
      s += src[y * width + clampX(x + r + 1)] - src[y * width + clampX(x - r)]
    }
  }
  for (let x = 0; x < width; x++) {
    let s = 0
    for (let dy = -r; dy <= r; dy++) s += tmp[clampY(dy) * width + x]
    for (let y = 0; y < height; y++) {
      out[y * width + x] = s
      s += tmp[clampY(y + r + 1) * width + x] - tmp[clampY(y - r) * width + x]
    }
  }
  return out
}

function clamp(v) {
  return Math.min(255, Math.max(0, Math.round(v)))
}
