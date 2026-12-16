/** A story page's picture: a simple SVG backdrop with 3D pictures and the app's own drawings (pot, kolam, Kili). */
import { Art3D } from '../../play/ui'
import { Kili } from '../../shell/Kili'
import type { Backdrop, Prop } from './data'

const SKY: Record<Backdrop, [string, string, string]> = {
  day: ['#9FD8F5', '#E3F4FC', '#8CCB6A'],
  village: ['#A8DDF7', '#EAF6FC', '#D9B57E'],
  forest: ['#B5E3D0', '#EEF8F1', '#6FB257'],
  river: ['#A9DCF2', '#E8F6FC', '#7CC46A'],
  rain: ['#8A9AAE', '#C9D3DE', '#6E9F5C'],
  evening: ['#F6A96B', '#FDE0B8', '#B98D58'],
  night: ['#1C2552', '#3A4C8C', '#2E4A3A'],
}

function Pot() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <ellipse cx="50" cy="94" rx="30" ry="5" fill="#000" opacity="0.15" />
      <path d="M34 14 h32 v8 c14 8 22 22 22 38 c0 20 -16 34 -38 34 c-22 0 -38 -14 -38 -34 c0 -16 8 -30 22 -38 z" fill="#C0622B" />
      <path d="M30 14 h40 v7 h-40 z" fill="#A24F1F" />
      <path d="M20 54 c20 6 40 6 60 0" stroke="#F2C08A" strokeWidth="4" fill="none" />
      <path d="M24 66 c18 5 34 5 52 0" stroke="#8E431A" strokeWidth="3" fill="none" />
    </svg>
  )
}

function Kolam() {
  const dots = []
  for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) dots.push(<circle key={`${x}${y}`} cx={20 + x * 15} cy={20 + y * 15} r="2.4" fill="#fff" />)
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      <rect x="4" y="4" width="92" height="92" rx="14" fill="#7A4B2A" opacity="0.35" />
      {dots}
      <g fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round">
        <circle cx="50" cy="50" r="12" />
        <path d="M50 20 C70 30 70 40 50 50 C30 40 30 30 50 20Z" />
        <path d="M50 80 C70 70 70 60 50 50 C30 60 30 70 50 80Z" />
        <path d="M20 50 C30 30 40 30 50 50 C40 70 30 70 20 50Z" />
        <path d="M80 50 C70 30 60 30 50 50 C60 70 70 70 80 50Z" />
      </g>
    </svg>
  )
}

export function Scene({ bg, props, className = '', label }: { bg: Backdrop; props: Prop[]; className?: string; label?: string }) {
  const [top, mid, ground] = SKY[bg]
  return (
    <div className={`relative aspect-[16/10] w-full overflow-hidden rounded-[1.6rem] ${className}`} role="img" aria-label={label ?? ''} data-no-announce>
      <svg viewBox="0 0 160 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={`sky-${bg}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={top} />
            <stop offset="1" stopColor={mid} />
          </linearGradient>
        </defs>
        <rect width="160" height="100" fill={`url(#sky-${bg})`} />
        {bg === 'night' && [12, 30, 52, 74, 96, 120, 140, 22, 88, 132].map((x, i) => <circle key={i} cx={x} cy={8 + ((i * 13) % 34)} r="0.9" fill="#fff" opacity="0.9" />)}
        {bg === 'rain' && Array.from({ length: 26 }, (_, i) => <line key={i} x1={(i * 17) % 160} y1={(i * 29) % 60} x2={((i * 17) % 160) - 2} y2={((i * 29) % 60) + 6} stroke="#fff" strokeWidth="0.6" opacity="0.7" />)}
        {bg === 'river' ? (
          <>
            <path d="M0 64 C40 58 120 70 160 62 V100 H0Z" fill={ground} />
            <path d="M0 74 C40 70 110 80 160 72 V100 H0Z" fill="#4AA3D8" />
            <path d="M10 84 q8 -3 16 0 M60 88 q8 -3 16 0 M120 82 q8 -3 16 0" stroke="#BFE5F7" strokeWidth="1.2" fill="none" />
          </>
        ) : (
          <path d="M0 66 C40 60 110 72 160 64 V100 H0Z" fill={ground} />
        )}
        {bg === 'village' && (
          <g>
            <rect x="122" y="48" width="26" height="20" fill="#E9C99A" />
            <path d="M118 50 L135 36 L152 50Z" fill="#9C5B2E" />
            <rect x="132" y="56" width="7" height="12" fill="#7A4B2A" />
          </g>
        )}
        {bg === 'forest' && [8, 26, 140, 154].map((x, i) => <circle key={i} cx={x} cy={58} r={10 + (i % 2) * 4} fill="#4F9A45" opacity="0.8" />)}
      </svg>
      {props.map((p, i) => {
        const h = p.s ?? 24
        const style = { left: `${p.x}%`, top: `${p.y}%`, height: `${h}%`, transform: `translate(-50%, -50%)${p.flip ? ' scaleX(-1)' : ''}` }
        const inner = p.e === 'pot' ? <Pot /> : p.e === 'kolam' ? <Kolam /> : p.e === 'kili' ? <Kili size="100%" mood="happy" /> : <Art3D emoji={p.e} size="100%" />
        return (
          <span key={i} className="absolute aspect-square" style={style}>
            {inner}
          </span>
        )
      })}
    </div>
  )
}
