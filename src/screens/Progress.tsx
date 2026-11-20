import { useNavigate } from 'react-router'
import { ROUTES } from '../lib/routes'
import { Screen, BlumiMascot, BlumiSays } from '../components/shell'
import { Flame } from '../components/icons'
import { useBlumiStore } from '../store/useBlumiStore'
import { WEEKLY_MIN_DAYS } from '../lib/rules'

const VISIBLE_WEEKS = 6

export default function Progress() {
  const { weeks, bestStreak, history } = useBlumiStore()
  const navigate = useNavigate()
  // Completed weeks plus the current one, last 6 only.
  const first = Math.max(1, weeks + 2 - VISIBLE_WEEKS)
  const dots = Array.from({ length: weeks + 2 - first }, (_, i) => first + i)
  const recent = history.slice(-3)
  const max = Math.max(...recent.map((h) => h.points), 1) * 1.1

  return (
    <Screen id="screen-progress" title="Mi progreso">
      <div className="stage">
        <BlumiMascot mood="happy" small />
        <div className="streak-stat">
          <div className="num">{weeks}</div>
          <div className="lbl">{weeks === 1 ? 'semana seguida' : 'semanas seguidas'}</div>
        </div>
        <div className="best-note">Tu mejor racha: {bestStreak} semanas</div>
      </div>

      <div className="week">
        {dots.map((w) => (
          <div key={w} className={w <= weeks ? 'day done' : 'day today'}>
            <div className="dot"><Flame /></div>
            <div className="dn">S{w}</div>
          </div>
        ))}
      </div>

      {recent.length > 0 && (
        <div className="bars">
          <h4>Puntos por semana</h4>
          {recent.map((h) => (
            <div className="bar-row" key={h.week}>
              <span>Semana {h.week}</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${(h.points / max) * 100}%` }} /></div>
              <span className="bar-val">{h.points}</span>
            </div>
          ))}
        </div>
      )}

      <BlumiSays>
        {weeks === 0
          ? <>Tu racha empieza esta semana. <b>{WEEKLY_MIN_DAYS} días con consumo</b> y Blumi se enciende, ñaño.</>
          : weeks >= bestStreak
          ? <>{weeks} semanas sin apagarte. <b>Vas por tu mejor marca</b>, ñaño.</>
          : <>{weeks} {weeks === 1 ? 'semana' : 'semanas'} sin apagarte. <b>Te faltan {bestStreak - weeks}</b> para tu mejor marca, ñaño.</>}
      </BlumiSays>

      <button className="cta" onClick={() => navigate(ROUTES.rewards)}>Ver recompensas</button>
    </Screen>
  )
}
