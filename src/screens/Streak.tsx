import { Screen, ProductTopBar, BlumiMascot, BlumiSays } from '../components/shell'
import { Flame, Ring } from '../components/icons'
import { useBlumiStore } from '../store/useBlumiStore'
import { WEEKLY_GOAL, multiplierFor } from '../lib/rules'
import { weekRangeLabel, weekDays } from '../lib/dates'

const ARIA: Record<string, string> = { done: 'consumo registrado', today: 'hoy, sin consumo', past: 'sin consumo', future: 'aún por venir' }
const WORDS = ['', 'uno', 'dos', 'tres'] // left is 1..WEEKLY_GOAL

export default function Streak() {
  const { weeks, purchases, weekPoints, goTo } = useBlumiStore()
  const left = WEEKLY_GOAL - purchases
  const met = left <= 0
  const days = weekDays(purchases)

  return (
    <Screen id="screen-streak">
      <ProductTopBar title="Mi racha" back="home" />

      <div className="stage">
        <BlumiMascot mood="happy" />
        <button className="streak-stat" onClick={() => goTo('progress')}>
          <div className="num">{weeks}</div>
          <div className="lbl">{weeks === 1 ? 'semana en racha' : 'semanas en racha'}</div>
        </button>
      </div>

      <div className={met ? 'goal met' : 'goal'}>
        <div className="goal-head">
          <span className="goal-title">Meta de esta semana</span>
          <span className="goal-pill">{met ? '✓ Meta' : `${purchases}/${WEEKLY_GOAL}`}</span>
          <span className="goal-range">{weekRangeLabel()}</span>
        </div>
        <div className="goal-track">
          {days.map((d, i) => (
            <div key={i} className={`seg ${d.state}`} role="img" aria-label={`${d.name}: ${ARIA[d.state]}`}>
              {d.state === 'done' ? <Flame /> : <Ring />}
            </div>
          ))}
        </div>
        <div className="goal-days" aria-hidden="true">
          {days.map((d, i) => <span key={i} className={d.state === 'today' ? 'is-today' : ''}>{d.label}</span>)}
        </div>
        <div className="goal-foot">
          {met
            ? <b>¡Meta cumplida! Cada consumo extra suma puntos.</b>
            : <><b>{purchases} de {WEEKLY_GOAL} consumos.</b>{' '}{left === 1 ? 'Te falta uno' : `Te faltan ${WORDS[left]}`} —cualquier día de esta semana.</>}
        </div>
      </div>

      <div className="metrics">
        <div className="metric"><div className="mlabel">Esta semana</div><div className="mval">{weekPoints} pts</div></div>
        <button className="metric" onClick={() => goTo('level')}>
          <div className="mlabel">Multiplicador</div><div className="mval accent">x{multiplierFor(weeks)}</div>
        </button>
      </div>

      <BlumiSays>
        {left <= 0
          ? <>¡Meta cumplida! <b>Blumi está a full</b> esta semana. Cada consumo extra suma puntos.</>
          : left === 1
            ? <>Un consumo más <b>esta semana</b> y mantienes tu racha. Sin apuros: cualquier café o almuerzo cuenta.</>
            : <>{left} consumos <b>esta semana</b> y mantienes tu racha. Sin apuros: cualquier café o almuerzo cuenta.</>}
      </BlumiSays>

      <button className="cta" onClick={() => goTo('rewards')}>Ver mis recompensas</button>
    </Screen>
  )
}
