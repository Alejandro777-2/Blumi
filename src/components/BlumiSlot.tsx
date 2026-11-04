import { useState } from 'react'

// Final Blumi art is generated separately (Google Flow) and dropped here as
// {mood}.png. Until it exists, we render a simple blue-flame placeholder.
const BLUMI_ASSET_BASE = '/assets/blumi'

export type BlumiMood = 'proud' | 'happy' | 'sleepy'
const LABEL: Record<BlumiMood, string> = { proud: 'Blumi orgulloso', happy: 'Blumi feliz', sleepy: 'Blumi dormido' }

export function BlumiSlot({ mood, size = 72 }: { mood: BlumiMood; size?: number }) {
  const [failed, setFailed] = useState(false)
  const label = LABEL[mood]
  if (failed) return <FlamePlaceholder size={size} label={label} />
  return (
    <img className="blumi-slot" src={`${BLUMI_ASSET_BASE}/${mood}.png`} alt={label}
      width={size} height={size} style={{ objectFit: 'contain' }} onError={() => setFailed(true)} />
  )
}

// Placeholder only — NOT the final mascot. Blue flame with a warm ember heart.
function FlamePlaceholder({ size, label }: { size: number; label: string }) {
  return (
    <svg className="blumi-slot" width={size} height={size} viewBox="0 0 48 48" role="img" aria-label={label}>
      <defs>
        <linearGradient id="bluFlame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#3DC8FF" /><stop offset="1" stopColor="#7FE5FF" />
        </linearGradient>
      </defs>
      <path fill="url(#bluFlame)" d="M24 4c3 6 7 8 10 13 2.4 3.6 3 7 1.5 10.5A13 13 0 1 1 12 27c1-2 2.5-3.5 4-5 2.2 2 5.2 2 6.5-.5C24 19 22 15 21 12c-.8-2.6-.3-5.3 3-8z" />
      <circle cx="24" cy="31" r="4.5" fill="#FFE7A8" />
    </svg>
  )
}
