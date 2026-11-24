// Removes the flat dark background of the animated Blumi GIF and exports a transparent animated WebP.
// Usage: node scripts/gif-to-webp.mjs  (prototype/blumi-celebra.gif → src/assets/blumi/blumi-celebra.webp)
//
// Background = grey pixels (blue barely above red) connected to the frame border. Connectivity keeps the
// white eye highlights, which are grey-ish too but sit inside Blumi. Edge pixels get partial alpha and are
// "un-blended" from the grey so no dark fringe shows on navy.
import sharp from 'sharp'

const SRC = 'prototype/blumi-celebra.gif'
const OUT = 'src/assets/blumi/blumi-celebra.webp'
const BG = [30, 30, 30] // measured flat background
const LOW = 24 // blue - red below this: background-like (the GIF's grey haze and dithering stay under ~20)
const HIGH = 70 // blue - red above this: fully Blumi
const DARK = 48 // very dark pixels touching the outside are background too (no black specks on the edge)
const OUT_HEIGHT = 420
const PAD = 8

const meta = await sharp(SRC, { animated: true }).metadata()
const W = meta.width
const H = meta.pageHeight
const N = meta.pages
const { data } = await sharp(SRC, { animated: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true })

let box = { x0: W, y0: H, x1: 0, y1: 0 }
for (let f = 0; f < N; f++) {
  const base = f * W * H
  const blue = (i) => data[(base + i) * 4 + 2] - data[(base + i) * 4]
  // Flood fill the background from the border through background-like pixels
  const outside = new Uint8Array(W * H)
  const stack = []
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x)
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1)
  while (stack.length) {
    const i = stack.pop()
    const p = (base + i) * 4
    const dark = Math.max(data[p], data[p + 1], data[p + 2]) < DARK
    if (outside[i] || (blue(i) >= LOW && !dark)) continue
    outside[i] = 1
    const x = i % W
    if (x > 0) stack.push(i - 1)
    if (x < W - 1) stack.push(i + 1)
    if (i >= W) stack.push(i - W)
    if (i < W * (H - 1)) stack.push(i + W)
  }
  for (let i = 0; i < W * H; i++) {
    const p = (base + i) * 4
    const b = blue(i)
    const a = outside[i] ? 0 : b >= HIGH || b < LOW ? 1 : (b - LOW) / (HIGH - LOW)
    if (a > 0 && a < 1) for (let c = 0; c < 3; c++) data[p + c] = Math.max(0, Math.min(255, Math.round((data[p + c] - (1 - a) * BG[c]) / a)))
    data[p + 3] = Math.round(a * 255)
    if (a > 0) {
      const x = i % W
      const y = (i / W) | 0
      box = { x0: Math.min(box.x0, x), y0: Math.min(box.y0, y), x1: Math.max(box.x1, x), y1: Math.max(box.y1, y) }
    }
  }
}

// Same crop for every frame (union of all frames) so Blumi does not jump
const x0 = Math.max(0, box.x0 - PAD)
const y0 = Math.max(0, box.y0 - PAD)
const cw = Math.min(W, box.x1 + PAD + 1) - x0
const ch = Math.min(H, box.y1 + PAD + 1) - y0
const scale = Math.min(1, OUT_HEIGHT / ch)
const ow = Math.round(cw * scale)
const oh = Math.round(ch * scale)
// sharp has no raw multi-page input: encode each cropped frame, then join them as an animation
const frames = await Promise.all(Array.from({ length: N }, (_, f) => {
  const frame = Buffer.alloc(cw * ch * 4)
  for (let y = 0; y < ch; y++) {
    const from = ((f * H + y0 + y) * W + x0) * 4
    data.copy(frame, y * cw * 4, from, from + cw * 4)
  }
  return sharp(frame, { raw: { width: cw, height: ch, channels: 4 } }).resize(ow, oh).png().toBuffer()
}))
const info = await sharp(frames, { join: { animated: true } })
  .webp({ quality: 82, alphaQuality: 90, loop: 0, delay: meta.delay, effort: 5 })
  .toFile(OUT)
console.log(`${SRC} (${W}x${H}, ${N} frames) -> ${OUT} ${ow}x${oh} ${(info.size / 1024).toFixed(0)}KB`)
