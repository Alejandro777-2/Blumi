// "Pagar con Diners (simulación)": opened from the "d" button. Pick a partner → 1 s processing → approved.
// The purchase is registered when the confirmation closes; Blumi then answers with a banner or the week celebration.
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Check, RewardIcons } from './icons'
import { useBlumiStore } from '../store/useBlumiStore'
import { PAY_MERCHANTS } from '../lib/mockData'

type Merchant = (typeof PAY_MERCHANTS)[number]
type Step = { kind: 'pick' } | { kind: 'processing'; m: Merchant } | { kind: 'done'; m: Merchant }

const PROCESSING_MS = 1000
const CONFIRM_MS = 1200
const usd = (n: number) => `$${n.toFixed(2)}`

export function PaySheet({ onClose }: { onClose: () => void }) {
  const pay = useBlumiStore((s) => s.pay)
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>({ kind: 'pick' })
  const finished = useRef(false)

  const finish = (m: Merchant) => {
    if (finished.current) return
    finished.current = true
    const route = pay(m.id)
    onClose()
    if (route) navigate(route)
  }

  useEffect(() => {
    if (step.kind === 'pick') return
    const t = step.kind === 'processing'
      ? setTimeout(() => setStep({ kind: 'done', m: step.m }), PROCESSING_MS)
      : setTimeout(() => finish(step.m), CONFIRM_MS)
    return () => clearTimeout(t)
  })

  return (
    <div className="sheet-backdrop" onClick={() => (step.kind === 'pick' ? onClose() : step.kind === 'done' && finish(step.m))}>
      <div className="sheet pay-sheet" role="dialog" aria-modal="true" aria-label="Pagar con Diners (simulación)" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-grip" aria-hidden="true" />
        {step.kind === 'pick' && (
          <>
            <h3>Pagar con Diners (simulación)</h3>
            <p className="sheet-note">Diners Club Miles **** 6210 · elige un comercio aliado</p>
            <div className="pay-list">
              {PAY_MERCHANTS.map((m) => {
                const Icon = RewardIcons[m.icon]
                return (
                  <button key={m.id} className="pay-item" onClick={() => setStep({ kind: 'processing', m })}>
                    <span className="ic"><Icon /></span>
                    <span className="pay-name"><b>{m.name}</b><small>{m.partner}</small></span>
                    <span className="pay-amount">{usd(m.usd)}</span>
                  </button>
                )
              })}
            </div>
          </>
        )}
        {step.kind === 'processing' && (
          <div className="pay-status" role="status">
            <span className="pay-spinner" aria-hidden="true" />
            <h3>Procesando</h3>
            <p className="sheet-note">{step.m.name} · {usd(step.m.usd)}</p>
          </div>
        )}
        {step.kind === 'done' && (
          <div className="pay-status" role="status" onClick={() => finish(step.m)}>
            <span className="pay-ok" aria-hidden="true"><Check /></span>
            <h3>Pago aprobado</h3>
            <p className="sheet-note">{step.m.name} en {step.m.partner} · {usd(step.m.usd)}</p>
          </div>
        )}
      </div>
    </div>
  )
}
