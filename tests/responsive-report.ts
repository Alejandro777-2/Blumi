// Playwright globalTeardown: turns tests/visual/out/results/*.json into docs/RESPONSIVE_REPORT.md.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { SCREENS, VIEWPORTS } from './viewports'

const RESULTS = 'tests/visual/out/results'
const KEY_SHOTS = [['320x568', 'home'], ['390x844', 'streak'], ['1366x768', 'home']] as const
const NOTES_START = '<!-- notes:start -->'
const NOTES_END = '<!-- notes:end -->'

type Result = { width: number; height: number; id: string; checks: Record<string, { ok: boolean; detail: string }> }

export default function report() {
  if (!existsSync(RESULTS)) return
  const results = new Map<string, Result>()
  for (const f of readdirSync(RESULTS)) {
    const r: Result = JSON.parse(readFileSync(`${RESULTS}/${f}`, 'utf8'))
    results.set(`${r.width}x${r.height}-${r.id}`, r)
  }

  const header = `| Viewport | ${SCREENS.join(' | ')} |\n|---|${SCREENS.map(() => '---').join('|')}|`
  const rows = VIEWPORTS.map(([w, h]) => {
    const cells = SCREENS.map((id) => {
      const r = results.get(`${w}x${h}-${id}`)
      if (!r) return '—'
      const failed = Object.entries(r.checks).filter(([, c]) => !c.ok).map(([k]) => k)
      const base = r.checks.baseline ? ` (Δ ${r.checks.baseline.detail.split(' ')[0]})` : ''
      return failed.length ? `FALLA: ${failed.join(', ')}` : `OK${base}`
    })
    return `| ${w}x${h} | ${cells.join(' | ')} |`
  })

  const failures = [...results.values()].flatMap((r) =>
    Object.entries(r.checks).filter(([, c]) => !c.ok).map(([k, c]) => `- ${r.width}x${r.height} ${r.id} · ${k}: ${c.detail}`))

  mkdirSync('docs/responsive', { recursive: true })
  for (const [vp, id] of KEY_SHOTS) {
    const src = `tests/visual/out/${vp}-${id}.png`
    if (existsSync(src)) copyFileSync(src, `docs/responsive/${vp}-${id}.png`)
  }

  // Keep the hand-written notes section between runs.
  const prev = existsSync('docs/RESPONSIVE_REPORT.md') ? readFileSync('docs/RESPONSIVE_REPORT.md', 'utf8') : ''
  const notes = prev.includes(NOTES_START) ? prev.slice(prev.indexOf(NOTES_START), prev.indexOf(NOTES_END) + NOTES_END.length) : `${NOTES_START}\n${NOTES_END}`

  writeFileSync('docs/RESPONSIVE_REPORT.md', `# Responsive report

Generado por \`npm run test:responsive\` (Playwright + Chrome, reduced motion). ${results.size} combinaciones.

Checks por celda: sin scroll horizontal · bottom nav (home) y teléfono dentro del viewport · sin marco ni status bar ni reloj en teléfono real (con marco, el reloj existe) y nada fuera del teléfono · último elemento interactivo alcanzable con scroll interno y sin tapar · en Mi racha, la fila de 7 días sin overflow, con las letras L M M J V S D visibles (≥ 11px) y círculos ≥ 30px · screenshot en \`tests/visual/out/\`. A 390x844 además se compara contra \`tests/visual/baseline/\` con pixelmatch (límite 0.5%).

${header}
${rows.join('\n')}

## Fallas

${failures.length ? failures.join('\n') : 'Ninguna.'}

## Capturas clave

${KEY_SHOTS.map(([vp, id]) => `**${vp} · ${id}**\n\n![${vp} ${id}](responsive/${vp}-${id}.png)`).join('\n\n')}

## Notas y pendientes

${notes}
`)
}
