import { useNavigate } from 'react-router'
import { ROUTES } from '../lib/routes'
import { Screen, BlumiMascot } from '../components/shell'
import { Check } from '../components/icons'
import { useBlumiStore } from '../store/useBlumiStore'
import { LEVELS, levelIndexFor, multiplierFor } from '../lib/rules'
import { formatPts } from '../lib/dates'

export default function StreakBroken() {
  const { balance, brokenFromWeeks, reminderSet, reignite, setReminder } = useBlumiStore()
  const navigate = useNavigate()
  const lostMultiplier = multiplierFor(brokenFromWeeks)
  const lostLevel = levelIndexFor(brokenFromWeeks)
  const lost = [
    lostMultiplier > multiplierFor(0) && `tu multiplicador x${lostMultiplier}`,
    lostLevel > 0 && `tu nivel ${LEVELS[lostLevel].title}`,
  ].filter(Boolean)

  return (
    <Screen id="screen-broken" title="Mi racha" desaturate>
      <div className="stage">
        <BlumiMascot mood="ember-out" />
      </div>

      <div className="rota-head">
        <h2>Se apagó tu brasa</h2>
        <p>
          Esta semana no llegamos a la meta, y está bien, ñaño.{' '}
          {lost.length > 0 ? `Lo que sí se reinició: ${lost.join(' y ')}. Los recuperas semana a semana.` : 'Solo se reinició tu contador de semanas.'}
          {' '}Un consumo y la volvemos a encender.
        </p>
        {balance > 0 && (
          <div className="keep-chip"><Check />Conservas tus {formatPts(balance)} puntos</div>
        )}
      </div>

      <button className="cta" onClick={() => { reignite(); navigate(ROUTES.home) }}>Encender de nuevo</button>
      <button className="cta ghost" onClick={setReminder} disabled={reminderSet}>
        {reminderSet ? 'Te lo recordamos mañana' : 'Recuérdame mañana'}
      </button>
    </Screen>
  )
}
