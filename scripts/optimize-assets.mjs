// Trims transparent padding from the prototype PNGs and exports WebP to src/assets/blumi/.
// Run: npm run assets
import sharp from 'sharp'
import { mkdir, stat } from 'node:fs/promises'

const SRC = 'prototype'
const OUT = 'src/assets/blumi'

const assets = {
  'RachaEncendida3D.png': 'blumi-happy',
  'RachaApagada3D.png': 'blumi-ember-out',
  'Blumi1VG.png': 'blumi-smooth-happy', // legacy smooth style, kept only for reference
  'RachaEncendida.png': 'blumi-happy-2d',
  'RachaApagada.png': 'blumi-ember-out-2d',
}

await mkdir(OUT, { recursive: true })
for (const [file, name] of Object.entries(assets)) {
  const out = `${OUT}/${name}.webp`
  const info = await sharp(`${SRC}/${file}`)
    .ensureAlpha()
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 10 })
    .resize({ height: 600, withoutEnlargement: true })
    .webp({ quality: 85, alphaQuality: 90 })
    .toFile(out)
  const before = (await stat(`${SRC}/${file}`)).size
  console.log(`${file} -> ${out}  ${info.width}x${info.height}  ${(before / 1024).toFixed(0)}KB -> ${(info.size / 1024).toFixed(0)}KB`)
}
