// Hidden presenter mode inside the phone. Opened by a 1.5 s press on the status-bar clock (framed),
// a triple tap on the blu logo, or ?demo=1. Nothing here shows in the normal UI.
import { useNavigate } from 'react-router'
import { useBlumiStore, useToday } from '../store/useBlumiStore'
import { LEVELS, WEEKLY_MIN_DAYS, levelIndexFor, multiplierFor } from '../lib/rules'
import { dayLabel } from '../lib/dates'
import { ROUTES, type RoutePath } from '../lib/routes'

export function PresenterSheet() {
  const s = useBlumiStore()
  const today = useToday()
  const navigate = useNavigate()
  const close = () => s.setPresenterOpen(false)
  // Every action closes the sheet so the audience sees the result in the app.
  const run = (action: () => RoutePath | null) => () => {
    const to = action()
    close()
    if (to) navigate(to)
  }

  if (!s.presenterOpen) return null
  return (
    <div className="sheet-backdrop presenter" onClick={close}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label="Modo presentador" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" aria-hidden="true" />
        <h3>Modo presentador</h3>
        <p className="sheet-note">
          Hoy {dayLabel(today)} · {s.purchaseDays.length} de {WEEKLY_MIN_DAYS} días · {s.weeks} semanas · x{multiplierFor(s.weeks)} · {LEVELS[levelIndexFor(s.weeks)].name}
        </p>
        <div className="presenter-actions">
          <button onClick={run(s.advanceDay)}>Avanzar un día</button>
          <button onClick={run(s.closeWeek)}>Cerrar semana</button>
          <button onClick={run(s.leaveAtTwoOfThree)}>Dejar en 2 de 3</button>
          <button onClick={run(s.breakStreak)}>Llevar a racha rota</button>
          <button onClick={run(s.showAsNewUser)}>Ver como usuario nuevo</button>
          <button onClick={run(() => { s.reset(); return ROUTES.home })}>Resetear a la historia de demo</button>
        </div>
      </div>
    </div>
  )
}
