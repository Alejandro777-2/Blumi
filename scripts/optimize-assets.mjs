// Trims transparent padding from the source PNGs in prototype/ and exports WebP to src/assets/blumi/.
// Run: npm run assets
import sharp from 'sharp'
import { mkdir, stat } from 'node:fs/promises'

const SRC = 'prototype'
const OUT = 'src/assets/blumi'

const assets = {
  'Blumi1VG.png': 'blumi-happy',
  'blumi-triste.png': 'blumi-ember-out',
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
