// blu host home. Markup and copy mirror the prototype exactly; only the Blumi card reads from the store.
import { Screen, BLUMI_IMG } from '../components/shell'
import { Bell, CardIcon, Chevron, Defer, Doc, Flame, Grid, Home as HomeIcon, Lock, User, Wallet } from '../components/icons'
import { useBlumiStore } from '../store/useBlumiStore'
import { paymentDueLabel } from '../lib/dates'

const SHORTCUTS = [
  { label: 'Datos de tarjeta', Icon: CardIcon },
  { label: 'Estado de cuenta', Icon: Doc },
  { label: 'Diferir consumos', Icon: Defer },
  { label: 'Desactivar tarjeta', Icon: Lock },
]

export default function Home() {
  return (
    <Screen id="screen-home" product={false}>
      <div className="blu-top">
        <div className="blu-logo">blu</div>
        <div className="blu-top-icons"><Bell /><User /></div>
      </div>

      <div className="blu-body">
        <div className="section-label">Tus productos</div>
        <div className="card-diners">
          <div className="card-diners-head">
            <div className="chip" />
            <div>
              <div className="cd-name">DINERS CLUB MILES</div>
              <div className="cd-mask">**** 6210</div>
            </div>
          </div>
          <div className="cd-amount">$0.00</div>
          <div className="cd-foot">Saldo a pagar hasta {paymentDueLabel()}</div>
        </div>

        <div className="section-label">Atajos principales</div>
        <div className="atajos">
          {SHORTCUTS.map(({ label, Icon }) => (
            <div className="atajo" key={label}>
              <div className="ic"><Icon /></div>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <div className="section-label">Tu racha</div>
        <BlumiCard />
      </div>

      <nav className="bottomnav">
        <div className="nav-i active"><HomeIcon />Inicio</div>
        <div className="nav-i"><Wallet />Billetera</div>
        <div className="nav-d">d</div>
        <div className="nav-i"><Grid />Más</div>
      </nav>
    </Screen>
  )
}

function BlumiCard() {
  const { weeks, status, goTo } = useBlumiStore()
  const broken = status === 'broken'
  const copy = broken
    ? { h3: 'Se apagó tu brasa', p: 'Tus puntos siguen contigo. Un consumo y Blumi vuelve a encenderse.' }
    : weeks === 0
      ? { h3: 'Enciende tu racha', p: '3 consumos esta semana con tu Diners y Blumi se enciende.' }
      : { h3: 'Tu racha sigue encendida', p: `${weeks} ${weeks === 1 ? 'semana' : 'semanas seguidas'} usando tu Diners. No dejes que Blumi se apague.` }

  return (
    <div className={broken ? 'blumi-card is-out' : 'blumi-card'} onClick={() => goTo(broken ? 'broken' : 'streak')}>
      <div className="eyebrow">Nuevo en blu</div>
      <h3>{copy.h3}</h3>
      <p>{copy.p}</p>
      <div className="streak-pill">
        <Flame />
        {weeks} {weeks === 1 ? 'semana' : 'semanas'}
      </div>
      <div className="go"><Chevron /></div>
      <img className="mini-blumi" src={BLUMI_IMG[broken ? 'ember-out' : 'happy']} alt="Blumi Mini" />
    </div>
  )
}
