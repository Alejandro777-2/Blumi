import { useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react'

export const PHONE_W = 390
export const PHONE_H = 844

// Keep in sync with the media queries in styles/blumi.css.
/** Real phone (≤480px) or phone in landscape: no frame, app fills the viewport. */
export const UNFRAMED_QUERY = '(max-width: 480px), (orientation: landscape) and (max-height: 499px)'
export const DESKTOP_QUERY = '(min-width: 1024px)'

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )
}

/** Scale (max 1) at which the 390x844 phone frame fits inside `ref`. */
export function useFitScale(ref: RefObject<HTMLElement>, enabled: boolean): number {
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    const el = ref.current
    if (!enabled || !el) return setScale(1)
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setScale(Math.min(1, width / PHONE_W, height / PHONE_H))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref, enabled])
  return scale
}
