// "Cómo funciona": 3-step carousel. First visit ends with "Empezar mi racha" (+ consent line) → /racha in week 0.
// Opened again from the "i" in Mi racha, it just closes with "Entendido".
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useReducedMotion } from 'framer-motion'
import { Screen, BLUMI_IMG } from '../components/shell'
import { Check, Flame } from '../components/icons'
import { useBlumiStore } from '../store/useBlumiStore'
import { DAYS_IN_WEEK, MULTIPLIER_TIERS, POINTS_PER_WEEK, WEEKLY_MIN_DAYS } from '../lib/rules'
import { WEEKDAY_INITIALS } from '../lib/dates'
import { ROUTES } from '../lib/routes'

// "Semanas 1–2" · "Semanas 3–4" · "Desde la 5", from the multiplier tiers
const tiers = [...MULTIPLIER_TIERS].reverse().map((t, i, all) => {
  const next = all[i + 1]
  const weeks = !next ? `Desde la ${t.fromWeek}` : next.fromWeek - 1 === t.fromWeek ? `Semana ${t.fromWeek}` : `Semanas ${t.fromWeek}–${next.fromWeek - 1}`
  return { weeks, multiplier: t.multiplier }
})

const STEPS = [
  {
    title: `${WEEKLY_MIN_DAYS} días mínimo de ${DAYS_IN_WEEK}`,
    text: `Usa tu Diners al menos ${WEEKLY_MIN_DAYS} días de la semana, de lunes a domingo. El monto no importa: cuenta la constancia.`,
    visual: (
      <div className="week-days hiw-days" aria-hidden="true">
        {WEEKDAY_INITIALS.map((d, i) => (
          <div key={i} className={`week-day ${[0, 2, 4].includes(i) ? 'done' : 'future'}`}>
            <span className="wd-dot">{[0, 2, 4].includes(i) && <Flame />}</span>
            <span className="wd-letter">{d}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: 'Tu multiplicador crece cada semana',
    text: `Cada semana cumplida suma ${POINTS_PER_WEEK} pts por tu multiplicador. Mientras más semanas seguidas, más vale cada una.`,
    visual: (
      <div className="hiw-tiers" aria-hidden="true">
        {tiers.map((t) => (
          <div key={t.weeks} className="hiw-tier"><b>x{t.multiplier}</b><span>{t.weeks}</span></div>
        ))}
      </div>
    ),
  },
  {
    title: 'Si fallas, conservas tus puntos',
    text: `Si una semana no llegas a ${WEEKLY_MIN_DAYS} días, la racha vuelve a empezar, pero tus puntos se quedan contigo.`,
    visual: (
      <div className="hiw-keep" aria-hidden="true">
        <img src={BLUMI_IMG['ember-out']} alt="" />
        <span className="keep-chip"><Check />Tus puntos siguen contigo</span>
      </div>
    ),
  },
]

export default function HowItWorks() {
  const onboarded = useBlumiStore((s) => s.onboarded)
  const startStreak = useBlumiStore((s) => s.startStreak)
  const navigate = useNavigate()
  const track = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const reduce = useReducedMotion()

  const goToStep = (i: number) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: reduce ? 'auto' : 'smooth' })
  const onScroll = () => {
    const el = track.current
    if (el) setStep(Math.round(el.scrollLeft / el.clientWidth))
  }
  const start = () => {
    startStreak()
    navigate(ROUTES.streak, { replace: true }) // back from Mi racha goes home, not to the onboarding
  }

  return (
    <Screen id="screen-how-it-works" title="Cómo funciona">
      <div className="hiw-carousel" ref={track} onScroll={onScroll} role="region" aria-roledescription="carrusel" aria-label="Cómo funciona Blumi">
        {STEPS.map((s, i) => (
          <section key={s.title} className="hiw-slide" aria-roledescription="paso" aria-label={`Paso ${i + 1} de ${STEPS.length}`}>
            <div className="hiw-visual">{s.visual}</div>
            <h2>{s.title}</h2>
            <p>{s.text}</p>
          </section>
        ))}
      </div>

      <div className="hiw-dots">
        {STEPS.map((s, i) => (
          <button key={s.title} className={i === step ? 'on' : ''} aria-label={`Paso ${i + 1}: ${s.title}`} aria-current={i === step}
            onClick={() => goToStep(i)} />
        ))}
      </div>

      {onboarded ? (
        <button className="cta" onClick={() => navigate(-1)}>Entendido</button>
      ) : (
        <>
          <button className="cta" onClick={start}>Empezar mi racha</button>
          <p className="hiw-consent">Usamos tus consumos con Diners solo para calcular tu racha.</p>
        </>
      )}
    </Screen>
  )
}
