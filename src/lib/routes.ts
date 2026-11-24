// Hash routes of the app. Screens navigate with these paths only.
export const ROUTES = {
  home: '/',
  streak: '/racha',
  progress: '/progreso',
  level: '/nivel',
  rewards: '/recompensas',
  broken: '/racha-rota',
  weekDone: '/semana-completada',
  howItWorks: '/como-funciona',
} as const

export type RouteName = keyof typeof ROUTES
export type RoutePath = (typeof ROUTES)[RouteName]

/** Marks the bottom history entry. Popping back to it means "about to leave the app". */
export const BASE_STATE = 'blumiBase'

/**
 * Called once before the router mounts. On a fresh load it puts a "home" entry under the current one,
 * so the first browser back (or swipe back, or our "<") lands on home instead of leaving the app.
 * StayInApp then re-pushes home whenever that base entry is reached. Reloads keep their history.
 * The state shape ({ usr, key, idx }) is the one React Router's hash history reads.
 */
export function installHistoryBase() {
  if (window.history.state?.idx != null) return
  const current = window.location.hash.slice(1) || ROUTES.home
  const url = (path: string) => `${window.location.pathname}${window.location.search}#${path}`
  window.history.replaceState({ usr: { [BASE_STATE]: true }, key: 'base', idx: 0 }, '', url(ROUTES.home))
  window.history.pushState({ usr: null, key: 'entry', idx: 1 }, '', url(current))
}
