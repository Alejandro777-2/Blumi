import { useNavigate } from 'react-router'
import { Screen, BlumiMascot, BlumiSays } from '../components/shell'
import { WeekGoal } from '../components/WeekGoal'
import { Info } from '../components/icons'
import { useBlumiStore } from '../store/useBlumiStore'
import { weekCompleted } from '../lib/streakEngine'
import { WEEKLY_MIN_DAYS, multiplierFor, weekPointsFor } from '../lib/rules'
import { ROUTES } from '../lib/routes'

export default function Streak() {
  const state = useBlumiStore()
  const { weeks, purchaseDays, lastBonus } = state
  const completed = weekCompleted(state)
  const navigate = useNavigate()
  const left = WEEKLY_MIN_DAYS - purchaseDays.length

  return (
    <Screen id="screen-streak" title="Mi racha" topRight={
      <button className="info-btn" aria-label="Cómo funciona" onClick={() => navigate(ROUTES.howItWorks)}><Info /></button>
    }>
      <div className="stage">
        <BlumiMascot mood="happy" glow={left <= 0 ? 1.3 : weeks === 0 && purchaseDays.length === 0 ? 0.6 : 1} />
        <button className="streak-stat" onClick={() => navigate(ROUTES.progress)}>
          <div className="num">{weeks}</div>
          <div className="lbl">{weeks === 1 ? 'semana en racha' : 'semanas en racha'}</div>
        </button>
      </div>

      <WeekGoal />

      <div className="metrics">
        <div className="metric">
          <div className="mlabel">{completed ? 'Ganados esta semana' : 'Al cumplir la meta'}</div>
          <div className="mval">+{completed ? lastBonus : weekPointsFor(weeks)} pts</div>
        </div>
        <button className="metric" onClick={() => navigate(ROUTES.level)}>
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

      <button className="cta" onClick={() => navigate(ROUTES.rewards)}>Ver mis recompensas</button>
    </Screen>
  )
}
