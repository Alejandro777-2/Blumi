// All reward-screen copy in one place so non-devs can edit it for the pitch.
// TODO alianzas: Spotify, Claro, Movistar, CNT y Deuna, y las cifras ($5, 10%, costos
// en pts) son placeholders de pitch. Validar con las alianzas reales antes de producción.

export const COPY = {
  title: 'Recompensas',
  featuredEyebrow: 'PARA TI', // antes "DESTACADO"
  streakSection: {
    title: 'Premios de racha',
    subtitle: 'Se desbloquean con constancia, no con monto',
  },
  // {x} = pts que faltan, {n} = semanas de racha requeridas
  almost: 'Te faltan {x} pts. Cumple tu meta de esta semana y llegas.',
  lockedByStreak: 'Se desbloquea con {n} semanas en racha',
  lockedByPoints: 'Te faltan {x} pts',
  noneAffordable: 'Aún no alcanzas ninguno. Cumple tu meta de esta semana y empiezas a sumar.',
  streakProgress: 'Racha: {have}/{need} semanas',
  // Flujo de canje
  confirmTitle: '¿Canjear {name}?',
  confirmDetail: 'Se descontarán {cost} pts · te quedan {left} pts',
  confirmPrimary: 'Canjear por {cost} pts',
  confirmSecondary: 'Mejor no',
  successTitle: '¡Listo! Muestra este código en caja.',
  successDone: 'Listo',
  successQrNote: 'Código QR de ejemplo (demo)',
  redeemed: 'Canjeado',
} as const

/** Fills {key} placeholders: t(COPY.almost, { x: 160 }) */
export const t = (tpl: string, vars: Record<string, string | number> = {}) =>
  tpl.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`))
