import { useState } from 'react'
import { Screen, ProductTopBar } from '../components/shell'
import { BlumiSlot } from '../components/BlumiSlot'
import { RewardIcons, Lock, Check } from '../components/icons'
import { useBlumiStore } from '../store/useBlumiStore'
import { formatPts } from '../lib/dates'
import { COPY, t } from '../lib/copy'
import {
  REWARDS, RACHA_ACTUAL_SEMANAS, rewardState, byState,
  type Reward, type RewardState,
} from '../lib/rewards'

type CardState = RewardState | 'canjeado'
type View = { kind: 'grid' } | { kind: 'confirm'; reward: Reward } | { kind: 'success'; reward: Reward; code: string }

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const randChunk = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('')
const genCode = () => `BLU-${randChunk()}-${randChunk()}`

export default function Rewards() {
  const { balance, redeemedIds, redeemReward } = useBlumiStore()
  const [view, setView] = useState<View>({ kind: 'grid' })

  const featured = REWARDS.find((r) => r.destacado)!
  const streakRewards = REWARDS.filter((r) => r.requiereRachaSemanas != null)
  const gridRewards = REWARDS
    .filter((r) => !r.destacado && r.requiereRachaSemanas == null)
    .sort(byState(balance))

  // 'canjeado' is a session overlay on top of the computed state.
  const stateOf = (r: Reward): CardState => (redeemedIds.includes(r.id) ? 'canjeado' : rewardState(r, balance))
  const noneAffordable = REWARDS.every((r) => stateOf(r) !== 'canjeable')

  const openConfirm = (reward: Reward) => setView({ kind: 'confirm', reward })
  const confirm = (r: Reward) => {
    redeemReward(r.id, r.costoPts)
    setView({ kind: 'success', reward: r, code: genCode() })
  }

  if (view.kind === 'success') {
    return <RedeemSuccess reward={view.reward} code={view.code} onDone={() => setView({ kind: 'grid' })} />
  }

  return (
    <Screen id="screen-rewards">
      <ProductTopBar title={COPY.title} back="streak">
        <span className="pts-pill">{formatPts(balance)} pts</span>
      </ProductTopBar>

      <div className="featured">
        <div className="featured-text">
          <div className="eyebrow">{COPY.featuredEyebrow}</div>
          <h3>{featured.titulo}</h3>
          <p>{featured.subtitulo}</p>
          <button className="btn-warm" disabled={stateOf(featured) !== 'canjeable'} onClick={() => openConfirm(featured)}>
            {t(COPY.confirmPrimary, { cost: formatPts(featured.costoPts) })}
          </button>
        </div>
        <BlumiSlot mood="proud" size={84} />
      </div>

      {streakRewards.length > 0 && (
        <section className="streak-rewards" aria-label={COPY.streakSection.title}>
          <div className="sec-head">
            <h4>{COPY.streakSection.title}</h4>
            <p>{COPY.streakSection.subtitle}</p>
          </div>
          <div className="streak-row">
            {streakRewards.map((r) => (
              <StreakCard key={r.id} reward={r} balance={balance} state={stateOf(r)} onRedeem={() => openConfirm(r)} />
            ))}
          </div>
        </section>
      )}

      {noneAffordable && <p className="rewards-hint">{COPY.noneAffordable}</p>}

      <div className="reward-grid">
        {gridRewards.map((r) => (
          <RewardCard key={r.id} reward={r} balance={balance} state={stateOf(r)} onRedeem={() => openConfirm(r)} />
        ))}
      </div>

      {view.kind === 'confirm' && (
        <ConfirmSheet reward={view.reward} balance={balance} onConfirm={() => confirm(view.reward)} onCancel={() => setView({ kind: 'grid' })} />
      )}
    </Screen>
  )
}

function ariaFor(r: Reward, state: CardState, falta: number) {
  const base = `${r.titulo}, ${r.costoPts} puntos`
  if (state === 'canjeado') return `${base}, ya canjeado`
  if (state === 'canjeable') return `${base}, disponible para canjear`
  if (state === 'casi') return `${base}, casi: te faltan ${falta} puntos`
  return r.requiereRachaSemanas != null
    ? `${base}, bloqueado: requiere ${r.requiereRachaSemanas} semanas en racha`
    : `${base}, bloqueado: te faltan ${falta} puntos`
}

function RewardCard({ reward: r, balance, state, onRedeem }: { reward: Reward; balance: number; state: CardState; onRedeem: () => void }) {
  const Icon = RewardIcons[r.icono]
  const falta = Math.max(0, r.costoPts - balance)
  const clickable = state === 'canjeable'
  const pct = Math.min(100, Math.round((balance / r.costoPts) * 100))
  return (
    <button className={`reward st-${state}`} aria-label={ariaFor(r, state, falta)} disabled={!clickable} onClick={onRedeem}>
      <div className={`ic cat-${r.categoria}`}>
        <Icon />
        {state === 'bloqueado' && <span className="ic-badge" aria-hidden="true"><Lock /></span>}
        {state === 'canjeado' && <span className="ic-badge done" aria-hidden="true"><Check /></span>}
      </div>
      <b>{r.titulo}</b>
      <small>{r.subtitulo}</small>

      {state === 'casi' && (
        <div className="reward-progress" aria-hidden="true">
          <div className="bar"><i style={{ width: `${pct}%` }} /></div>
          <span className="progress-note">{t(COPY.almost, { x: formatPts(falta) })}</span>
        </div>
      )}
      {state === 'bloqueado' && (
        <span className="locked-note">
          {r.requiereRachaSemanas != null ? t(COPY.lockedByStreak, { n: r.requiereRachaSemanas }) : t(COPY.lockedByPoints, { x: formatPts(falta) })}
        </span>
      )}

      <span className={`cost st-${state}`}>
        {state === 'canjeado' ? COPY.redeemed : `${formatPts(r.costoPts)} pts`}
      </span>
    </button>
  )
}

function StreakCard({ reward: r, balance, state, onRedeem }: { reward: Reward; balance: number; state: CardState; onRedeem: () => void }) {
  const Icon = RewardIcons[r.icono]
  const need = r.requiereRachaSemanas!
  const unlocked = state === 'canjeable'
  const falta = Math.max(0, r.costoPts - balance)
  return (
    <button className={`streak-card st-${state}`} aria-label={ariaFor(r, state, falta)} disabled={!unlocked} onClick={onRedeem}>
      <div className={`ic cat-${r.categoria}`}>
        <Icon />
        {!unlocked && state !== 'canjeado' && <span className="ic-badge" aria-hidden="true"><Lock /></span>}
      </div>
      <b>{r.titulo}</b>
      <small>{r.subtitulo}</small>
      <span className="streak-prog">{t(COPY.streakProgress, { have: RACHA_ACTUAL_SEMANAS, need })}</span>
      <span className={`cost st-${state}`}>{state === 'canjeado' ? COPY.redeemed : `${formatPts(r.costoPts)} pts`}</span>
    </button>
  )
}

function ConfirmSheet({ reward: r, balance, onConfirm, onCancel }: { reward: Reward; balance: number; onConfirm: () => void; onCancel: () => void }) {
  const left = balance - r.costoPts
  return (
    <div className="sheet-backdrop" onClick={onCancel}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={t(COPY.confirmTitle, { name: r.titulo })} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" aria-hidden="true" />
        <h3>{t(COPY.confirmTitle, { name: r.titulo })}</h3>
        <p className="sheet-detail">{t(COPY.confirmDetail, { cost: formatPts(r.costoPts), left: formatPts(left) })}</p>
        <p className="sheet-note">{r.subtitulo}</p>
        <button className="btn-warm block" onClick={onConfirm}>{t(COPY.confirmPrimary, { cost: formatPts(r.costoPts) })}</button>
        <button className="btn-ghost block" onClick={onCancel}>{COPY.confirmSecondary}</button>
      </div>
    </div>
  )
}

function RedeemSuccess({ reward: r, code, onDone }: { reward: Reward; code: string; onDone: () => void }) {
  return (
    <Screen id="screen-redeem-success">
      <div className="redeem-success">
        <BlumiSlot mood="happy" size={120} />
        <h2>{COPY.successTitle}</h2>
        <p className="redeem-reward">{r.titulo}</p>
        <div className="redeem-code">{code}</div>
        <QrMock code={code} />
        <p className="qr-note">{COPY.successQrNote}</p>
        <button className="btn-warm block" onClick={onDone}>{COPY.successDone}</button>
      </div>
    </Screen>
  )
}

// Mock QR: deterministic module pattern from the code + the 3 finder squares.
// Not scannable — a placeholder for the real QR in production.
function QrMock({ code }: { code: string }) {
  const N = 21
  let h = 0
  for (const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const inFinder = (x: number, y: number) => {
    const q = (cx: number, cy: number) => Math.abs(x - cx) <= 3 && Math.abs(y - cy) <= 3
    return q(3, 3) || q(N - 4, 3) || q(3, N - 4)
  }
  const cells = []
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const finder = inFinder(x, y)
      const ring = finder && (Math.abs(x - (x < N / 2 ? 3 : N - 4)) === 3 || Math.abs(y - (y < N / 2 ? 3 : N - 4)) === 3)
      const core = finder && Math.abs(x - (x < N / 2 ? 3 : N - 4)) <= 1 && Math.abs(y - (y < N / 2 ? 3 : N - 4)) <= 1
      const on = finder ? ring || core : (((h >> ((x * 7 + y * 13) % 31)) ^ (x * y)) & 1) === 1
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)
    }
  }
  return (
    <svg className="qr-mock" viewBox={`-1 -1 ${N + 2} ${N + 2}`} role="img" aria-label="Código QR de ejemplo">
      <rect x="-1" y="-1" width={N + 2} height={N + 2} fill="#fff" />
      <g fill="#0E2748">{cells}</g>
    </svg>
  )
}
