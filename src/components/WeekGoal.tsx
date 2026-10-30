// "Meta de esta semana": 7 days Monday..Sunday, minimum 3 with a purchase. Dates come from the simulated clock.
import { Flame } from './icons'
import { simNow, useBlumiStore, useToday } from '../store/useBlumiStore'
import { WEEKLY_MIN_DAYS } from '../lib/rules'
import { WEEKDAY_INITIALS, weekDays, weekRangeLabel } from '../lib/dates'

export function WeekGoal() {
  const weekStart = useBlumiStore((s) => s.weekStart)
  const purchaseDays = useBlumiStore((s) => s.purchaseDays)
  const clockOffset = useBlumiStore((s) => s.clockOffset)
  const today = useToday()
  const count = purchaseDays.length
  const left = WEEKLY_MIN_DAYS - count

  return (
    <div className="goal">
      <div className="goal-head">
        <span className="goal-title">Meta de esta semana</span>
        <span className="goal-range">{weekRangeLabel(simNow(clockOffset))}</span>
      </div>
      <div className="week-days" role="list">
        {weekDays(weekStart).map((day, i) => {
          const done = purchaseDays.includes(day)
          const state = done ? 'done' : day === today ? 'today' : day < today ? 'past' : 'future'
          return (
            <div key={day} role="listitem" className={`week-day ${state}${day === today ? ' is-today' : ''}`}
              aria-label={`${day}: ${done ? 'con consumo' : 'sin consumo'}`}>
              <span className="wd-dot">{done && <Flame />}</span>
              <span className="wd-letter">{WEEKDAY_INITIALS[i]}</span>
            </div>
          )
        })}
      </div>
      <div className="goal-foot">
        {left > 0
          ? <><b>{count} de {WEEKLY_MIN_DAYS} días.</b> Te {left === 1 ? 'falta' : 'faltan'} {left} esta semana.</>
          : <><b>Meta cumplida.</b> Llevas {count} días esta semana.</>}
      </div>
      <div className="goal-note">Mínimo {WEEKLY_MIN_DAYS} días para mantener tu racha.</div>
    </div>
  )
}
