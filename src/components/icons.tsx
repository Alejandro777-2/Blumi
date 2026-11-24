// Inline SVG icons copied from the prototype (stroke icons are Lucide-style).
import type { ReactNode } from 'react'

const stroke = (w: number, children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w}>
    {children}
  </svg>
)

export const Flame = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
)
export const Back = () => stroke(2, <path d="M15 6l-6 6 6 6" />)
export const Chevron = () => stroke(2, <path d="M9 6l6 6-6 6" />)
export const Minus = () => stroke(2, <path d="M19 12H5" />)
export const Check = () => stroke(2.2, <path d="M5 12.5l4.5 4.5L19 7.5" />)
export const Info = () => stroke(2, <><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.6v.01" /></>)

// blu host
export const Bell = () => stroke(1.8, <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></>)
export const User = () => stroke(1.8, <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>)
export const CardIcon = () => stroke(1.7, <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>)
export const Doc = () => stroke(1.7, <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></>)
export const Defer = () => stroke(1.7, <path d="M12 2v20M5 9h9a3 3 0 0 1 0 6H6" />)
export const Lock = () => stroke(1.7, <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>)
export const Home = () => stroke(1.7, <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />)
export const Wallet = () => stroke(1.7, <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M16 12h.01" /></>)
export const Grid = () => stroke(1.7, <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>)

// rewards
export const RewardIcons = {
  coffee: () => stroke(1.8, <><path d="M17 8h1a4 4 0 1 1 0 8h-1" /><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z" /><path d="M6 2v2M10 2v2M14 2v2" /></>),
  film: () => stroke(1.8, <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M7 3v18M17 3v18M3 7.5h4M3 12h18M3 16.5h4M17 7.5h4M17 16.5h4" /></>),
  music: () => stroke(1.8, <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>),
  phone: () => stroke(1.8, <><rect x="6" y="2" width="12" height="20" rx="2" /><path d="M12 18h.01" /></>),
  bag: () => stroke(1.8, <><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18M16 10a4 4 0 0 1-8 0" /></>),
  tag: () => stroke(1.8, <><path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z" /><circle cx="7.5" cy="7.5" r="1" /></>),
}
export type RewardIcon = keyof typeof RewardIcons
