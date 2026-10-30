import { Screen, BlumiMascot, BlumiSays } from '../components/shell'
import { WeekGoal } from '../components/WeekGoal'
import { useBlumiStore } from '../store/useBlumiStore'
import { weekPoints } from '../lib/streakEngine'
import { WEEKLY_MIN_DAYS, multiplierFor } from '../lib/rules'

export default function Streak() {
  const state = useBlumiStore()
  const { weeks, purchaseDays, goTo } = state
  const left = WEEKLY_MIN_DAYS - purchaseDays.length

  return (
    <Screen id="screen-streak" title="Mi racha" back="home">
      <div className="stage">
        <BlumiMascot mood="happy" glow={left <= 0 ? 1.3 : weeks === 0 && purchaseDays.length === 0 ? 0.6 : 1} />
        <button className="streak-stat" onClick={() => goTo('progress')}>
          <div className="num">{weeks}</div>
          <div className="lbl">{weeks === 1 ? 'semana en racha' : 'semanas en racha'}</div>
        </button>
      </div>

      <WeekGoal />

      <div className="metrics">
        <div className="metric"><div className="mlabel">Esta semana</div><div className="mval">{weekPoints(state)} pts</div></div>
        <button className="metric" onClick={() => goTo('level')}>
          <div className="mlabel">Multiplicador</div><div className="mval accent">x{multiplierFor(weeks)}</div>
        </button>
      </div>

      <BlumiSays>
        {left <= 0
          ? <>¡Meta cumplida! <b>Blumi está a full</b> esta semana y tu racha está asegurada.</>
          : left === 1
            ? <>Un día más con consumo <b>esta semana</b> y mantienes tu racha. Sin apuros: cualquier café o almuerzo cuenta.</>
            : <>{left} días con consumo <b>esta semana</b> y mantienes tu racha. Sin apuros: cualquier café o almuerzo cuenta.</>}
      </BlumiSays>

      <button className="cta" onClick={() => goTo('rewards')}>Ver mis recompensas</button>
    </Screen>
  )
}
