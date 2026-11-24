// blu host home. Markup and copy mirror the prototype exactly; only the Blumi card reads from the store.
// Everything else belongs to today's blu app: tapping it only shows a discreet toast.
import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Screen, BLUMI_IMG } from '../components/shell'
import { PaySheet } from '../components/PaySheet'
import { Bell, CardIcon, Chevron, Defer, Doc, Flame, Grid, Home as HomeIcon, Lock, User, Wallet } from '../components/icons'
import { simNow, useBlumiStore } from '../store/useBlumiStore'
import { paymentDueLabel } from '../lib/dates'
import { WEEKLY_MIN_DAYS } from '../lib/rules'
import { ROUTES } from '../lib/routes'

const SHORTCUTS = [
  { label: 'Datos de tarjeta', Icon: CardIcon },
  { label: 'Estado de cuenta', Icon: Doc },
  { label: 'Diferir consumos', Icon: Defer },
  { label: 'Desactivar tarjeta', Icon: Lock },
]

const HOST_FEATURE = 'Función de la app blu actual'

/** Props that make a host element tappable (toast only, no navigation), with keyboard support. */
function useHostTap() {
  const showToast = useBlumiStore((s) => s.showToast)
  const tap = () => showToast(HOST_FEATURE)
  return {
    role: 'button',
    tabIndex: 0,
    className: 'host-tap',
    onClick: tap,
    onKeyDown: (e: React.KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && tap(),
  }
}

export default function Home() {
  const clockOffset = useBlumiStore((s) => s.clockOffset)
  const { className: hostTap, ...tap } = useHostTap()
  const [paying, setPaying] = useState(false)
  return (
    <Screen id="screen-home" header={<BluTop />} footer={<BottomNav onPay={() => setPaying(true)} />}>
      <div className="blu-body">
        <div className="section-label">Tus productos</div>
        <div className={`card-diners ${hostTap}`} {...tap}>
          <div className="card-diners-head">
            <div className="chip" />
            <div>
              <div className="cd-name">DINERS CLUB MILES</div>
              <div className="cd-mask">**** 6210</div>
            </div>
          </div>
          <div className="cd-amount">$0.00</div>
          <div className="cd-foot">Saldo a pagar hasta {paymentDueLabel(simNow(clockOffset))}</div>
        </div>

        <div className="section-label">Atajos principales</div>
        <div className="atajos">
          {SHORTCUTS.map(({ label, Icon }) => (
            <div className={`atajo ${hostTap}`} key={label} {...tap} aria-label={label}>
              <div className="ic"><Icon /></div>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <div className="section-label">Tu racha</div>
        <BlumiCard />
      </div>
      {paying && <PaySheet onClose={() => setPaying(false)} />}
    </Screen>
  )
}

// Triple tap on the logo opens the hidden presenter mode (the way in on real phones, where there is no clock).
function BluTop() {
  const openPresenter = useBlumiStore((s) => s.setPresenterOpen)
  const { className: hostTap, ...tap } = useHostTap()
  const taps = useRef<number[]>([])
  const onLogoTap = () => {
    const now = Date.now()
    taps.current = [...taps.current.filter((t) => now - t < 700), now]
    if (taps.current.length >= 3) {
      taps.current = []
      openPresenter(true)
    }
  }
  return (
    <div className="blu-top">
      <div className="blu-logo" onClick={onLogoTap}>blu</div>
      <div className="blu-top-icons">
        <span className={hostTap} {...tap} aria-label="Notificaciones"><Bell /></span>
        <span className={hostTap} {...tap} aria-label="Perfil"><User /></span>
      </div>
    </div>
  )
}

// The "d" button opens the simulated Diners payment.
function BottomNav({ onPay }: { onPay: () => void }) {
  const { className: hostTap, ...tap } = useHostTap()
  return (
    <nav className="bottomnav">
      <div className="nav-i active"><HomeIcon />Inicio</div>
      <div className={`nav-i ${hostTap}`} {...tap}><Wallet />Billetera</div>
      <div className="nav-d host-tap" role="button" tabIndex={0} aria-label="Pagar con Diners" onClick={onPay}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPay()}>d</div>
      <div className={`nav-i ${hostTap}`} {...tap}><Grid />Más</div>
    </nav>
  )
}

function BlumiCard() {
  const { weeks, status, onboarded } = useBlumiStore()
  const navigate = useNavigate()
  const broken = status === 'broken'
  const open = () => navigate(!onboarded ? ROUTES.howItWorks : broken ? ROUTES.broken : ROUTES.streak)
  const copy = !onboarded
    ? { h3: 'Empieza tu racha', p: `Usa tu Diners ${WEEKLY_MIN_DAYS} días a la semana y Blumi se enciende. Te contamos cómo funciona.` }
    : broken
    ? { h3: 'Se apagó tu brasa', p: 'Tus puntos siguen contigo. Un consumo y Blumi vuelve a encenderse.' }
    : weeks === 0
      ? { h3: 'Enciende tu racha', p: `${WEEKLY_MIN_DAYS} días con consumo esta semana y Blumi se enciende.` }
      : { h3: 'Tu racha sigue encendida', p: `${weeks} ${weeks === 1 ? 'semana' : 'semanas seguidas'} usando tu Diners. No dejes que Blumi se apague.` }

  return (
    <div className={broken ? 'blumi-card is-out' : 'blumi-card'} role="button" tabIndex={0} onClick={open}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && open()}>
      <div className="eyebrow">Nuevo en blu</div>
      <h3>{copy.h3}</h3>
      <p>{copy.p}</p>
      <div className="streak-pill">
        <Flame />
        {onboarded ? `${weeks} ${weeks === 1 ? 'semana' : 'semanas'}` : 'Cómo funciona'}
      </div>
      <div className="go"><Chevron /></div>
      <img className="mini-blumi" src={BLUMI_IMG[broken ? 'ember-out' : 'happy']} alt="Blumi Mini" />
    </div>
  )
}
