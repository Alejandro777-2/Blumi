import { Screen, BlumiMascot, BlumiSays } from '../components/shell'
import { Flame, Ring } from '../components/icons'
import { useBlumiStore } from '../store/useBlumiStore'
import { WEEKLY_GOAL, multiplierFor } from '../lib/rules'
import { weekRangeLabel } from '../lib/dates'

export default function Streak() {
  const { weeks, purchases, weekPoints, goTo } = useBlumiStore()
  const left = WEEKLY_GOAL - purchases

  return (
    <Screen id="screen-streak" title="Mi racha" back="home">
      <div className="stage">
        <BlumiMascot mood="happy" glow={left <= 0 ? 1.3 : weeks === 0 && purchases === 0 ? 0.6 : 1} />
        <button className="streak-stat" onClick={() => goTo('progress')}>
          <div className="num">{weeks}</div>
          <div className="lbl">{weeks === 1 ? 'semana en racha' : 'semanas en racha'}</div>
        </button>
      </div>

      <div className="goal">
        <div className="goal-head">
          <span className="goal-title">Meta de esta semana</span>
          <span className="goal-range">{weekRangeLabel()}</span>
        </div>
        <div className="goal-track">
          {Array.from({ length: WEEKLY_GOAL }, (_, i) => (
            <div key={i} className={i < purchases ? 'seg done' : 'seg'}>{i < purchases ? <Flame /> : <Ring />}</div>
          ))}
        </div>
        <div className="goal-foot">
          <b>{Math.min(purchases, WEEKLY_GOAL)} de {WEEKLY_GOAL} consumos.</b>{' '}
          {left <= 0 ? 'Meta cumplida: tu racha está asegurada.' : left === 1 ? 'Te falta uno —cualquier día de esta semana.' : `Te faltan ${left} esta semana.`}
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
