// Side-by-side "Antes / Después" of a screen: baseline vs the last test screenshot at 390x844.
// Usage: node scripts/before-after.mjs <name> <screen> [screen...]  → docs/visual-changes/<name>-<screen>.png
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'

const [name, ...screens] = process.argv.slice(2)
const label = (t) => Buffer.from(
  `<svg width="390" height="40"><rect width="390" height="40" fill="#0a1424"/>` +
  `<text x="195" y="27" font-family="Arial" font-size="18" fill="#7FE5FF" text-anchor="middle">${t}</text></svg>`)

mkdirSync('docs/visual-changes', { recursive: true })
for (const screen of screens) {
  const out = `docs/visual-changes/${name}-${screen}.png`
  await sharp({ create: { width: 810, height: 884, channels: 4, background: '#0a1424' } })
    .composite([
      { input: label('Antes'), left: 0, top: 0 },
      { input: `tests/visual/baseline/${screen}.png`, left: 0, top: 40 },
      { input: label('Después'), left: 420, top: 0 },
      { input: `tests/visual/out/390x844-${screen}.png`, left: 420, top: 40 },
    ])
    .png()
    .toFile(out)
  console.log(out)
}
