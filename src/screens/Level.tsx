import { useNavigate } from 'react-router'
import { ROUTES } from '../lib/routes'
import { Screen, BlumiMascot } from '../components/shell'
import { Check } from '../components/icons'
import { useBlumiStore } from '../store/useBlumiStore'
import { LEVELS, levelIndexFor, multiplierFor } from '../lib/rules'
import { LEVEL_PERKS } from '../lib/mockData'

export default function Level() {
  const { weeks } = useBlumiStore()
  const navigate = useNavigate()
  const index = levelIndexFor(weeks)
  const level = LEVELS[index]
  const next = LEVELS[index + 1]
  const pct = next ? Math.round(((weeks - level.minWeeks) / (next.minWeeks - level.minWeeks)) * 100) : 100
  const mult = multiplierFor(weeks)

  return (
    <Screen id="screen-level" title="Mi nivel">
      <div className="stage">
        <BlumiMascot mood="happy" small />
      </div>

      <div className="level-head">
        <h2>{level.name}</h2>
        <div className="level-sub">Nivel {index + 1} · x{mult} puntos</div>
      </div>

      <div className="level-progress">
        <div className="level-track"><div className="level-fill" style={{ width: `${pct}%` }} /></div>
        <div className="level-progress-foot">
          <span>{next ? `${pct}% hacia ${next.name}` : 'Nivel máximo'}</span>
          {next && <span>Nivel {index + 2}</span>}
        </div>
      </div>

      <div className="level-steps">
        {LEVELS.map((l, i) => (
          <div key={l.name} className={i <= index ? 'level-step on' : 'level-step'}><i />{l.name}</div>
        ))}
      </div>

      <ul className="perks">
        {[`x${mult} en los puntos de cada semana cumplida`, ...LEVEL_PERKS].map((p) => (
          <li key={p}><Check />{p}</li>
        ))}
      </ul>

      <button className="cta" onClick={() => navigate(ROUTES.rewards)}>Ver recompensas del nivel</button>
    </Screen>
  )
}
