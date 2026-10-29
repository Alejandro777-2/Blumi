import { Screen, ProductTopBar, BlumiMascot } from '../components/shell'
import { Minus } from '../components/icons'
import { useBlumiStore } from '../store/useBlumiStore'

export default function StreakBroken() {
  const { lostPoints, reminderSet, reignite, setReminder } = useBlumiStore()

  return (
    <Screen id="screen-broken" desaturate>
      <ProductTopBar title="Mi racha" back="home" />

      <div className="stage">
        <BlumiMascot mood="ember-out" />
      </div>

      <div className="rota-head">
        <h2>Se apagó tu brasa</h2>
        <p>Rompiste la racha de esta semana. Blumi no se rinde fácil… y sabe que tú tampoco. Un consumo y la volvemos a encender.</p>
        {lostPoints > 0 && (
          <div className="loss-chip"><Minus />{lostPoints} puntos perdidos</div>
        )}
      </div>

      <button className="cta" onClick={reignite}>Encender de nuevo</button>
      <button className="cta ghost" onClick={setReminder} disabled={reminderSet}>
        {reminderSet ? 'Te lo recordamos mañana' : 'Recuérdame mañana'}
      </button>
    </Screen>
  )
}
