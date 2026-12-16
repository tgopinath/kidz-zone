/**
 * Kili (கிளி, "parrot"), KidZone's own guide: an original character drawn here in SVG (no outside artwork).
 * She greets the child on Home, sits in every world's bar with a tip (tap to hear it), introduces the new worlds'
 * activities and cheers at the end of every game.
 */
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { sayText } from '../shared/tapToHear'
import './kili.css'

export type KiliMood = 'happy' | 'cheer' | 'wave' | 'think' | 'calm'

export function Kili({ size = 96, mood = 'happy', className = '', style, label }: { size?: number | string; mood?: KiliMood; className?: string; style?: CSSProperties; label?: string }) {
  const dim = typeof size === 'number' ? `${size}px` : size
  const lookUp = mood === 'think'
  const closed = mood === 'calm'
  return (
    <svg
      viewBox="0 0 120 120"
      className={`kili kili-${mood} ${className}`}
      style={{ width: dim, height: dim, ...style }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      data-no-art
    >
      {/* tail feathers */}
      <path d="M52 96 C46 110 40 116 34 118 C44 118 54 112 58 100 Z" fill="#1E9BD7" />
      <path d="M60 98 C60 112 58 118 54 120 C64 118 68 110 66 98 Z" fill="#2F6FD1" />
      {/* feet */}
      <path d="M50 99 l-4 7 M50 99 l1 8 M70 99 l4 7 M70 99 l-1 8" stroke="#F08A24" strokeWidth="3.4" strokeLinecap="round" />
      {/* body */}
      <ellipse cx="60" cy="74" rx="28" ry="27" fill="#36B24E" />
      <ellipse cx="60" cy="80" rx="17" ry="18" fill="#B6E36F" />
      {/* wings */}
      <g className="kili-wing kili-wing-l">
        <path d="M34 64 C20 70 18 86 28 94 C34 88 40 78 40 68 Z" fill="#23913C" />
        <path d="M26 84 C24 88 25 91 28 94 C30 90 32 86 32 82 Z" fill="#1E9BD7" />
      </g>
      <g className="kili-wing kili-wing-r">
        <path d="M86 64 C100 70 102 86 92 94 C86 88 80 78 80 68 Z" fill="#23913C" />
        <path d="M94 84 C96 88 95 91 92 94 C90 90 88 86 88 82 Z" fill="#1E9BD7" />
      </g>
      {/* head */}
      <circle cx="60" cy="40" r="26" fill="#3CC257" />
      {/* crest */}
      <path d="M56 15 C54 6 60 2 64 4 C60 8 62 12 64 16 Z" fill="#7DD957" />
      <path d="M62 15 C64 8 70 6 73 9 C68 10 67 14 66 17 Z" fill="#9BE35E" />
      {/* collar, a soft ring like a rose-ringed parakeet's */}
      <path d="M38 55 C48 64 72 64 82 55" stroke="#F2648A" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* cheeks */}
      <circle cx="40" cy="47" r="5" fill="#FF9DB4" opacity="0.75" />
      <circle cx="80" cy="47" r="5" fill="#FF9DB4" opacity="0.75" />
      {/* eyes */}
      {closed ? (
        <>
          <path d="M42 37 q6 5 12 0" stroke="#1F2433" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M66 37 q6 5 12 0" stroke="#1F2433" strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <g className="kili-eyes">
          <circle cx="48" cy="36" r="9" fill="#fff" />
          <circle cx="72" cy="36" r="9" fill="#fff" />
          <circle cx={49} cy={lookUp ? 32 : 37} r="5" fill="#1F2433" />
          <circle cx={73} cy={lookUp ? 32 : 37} r="5" fill="#1F2433" />
          <circle cx={51} cy={lookUp ? 30 : 35} r="1.8" fill="#fff" />
          <circle cx={75} cy={lookUp ? 30 : 35} r="1.8" fill="#fff" />
        </g>
      )}
      {/* beak: a parrot's hooked red beak */}
      <path d="M52 44 C54 38 66 38 68 44 C68 52 62 58 58 60 C60 54 57 50 52 48 Z" fill="#E5412D" />
      <path d="M54 50 C57 51 60 54 58 60 C55 57 53 54 54 50 Z" fill="#B42A1C" />
      {/* smile under the beak when cheering */}
      {mood === 'cheer' && <path d="M50 58 q10 8 20 0" stroke="#1F2433" strokeWidth="2.4" strokeLinecap="round" fill="none" />}
    </svg>
  )
}

/** Kili with a speech bubble. Tapping the bubble (or Kili) reads the text aloud. */
export function KiliSays({ children, text, size = 88, mood = 'wave', className = '', tone = 'light' }: { children?: ReactNode; text: string; size?: number; mood?: KiliMood; className?: string; tone?: 'light' | 'soft' }) {
  return (
    <div className={`kili-says ${tone === 'soft' ? 'kili-says-soft' : ''} ${className}`} data-say={text}>
      <Kili size={size} mood={mood} className="kili-bob shrink-0" />
      <p className="kili-bubble">{children ?? text}</p>
    </div>
  )
}

/** The small Kili button in every world's bar: tap to hear the world's tip. */
export function KiliTip({ tip, label }: { tip: string; label: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => setOpen(false), 5000)
    return () => clearTimeout(t)
  }, [open])
  return (
    <span className="kili-tip-wrap">
      <button
        type="button"
        className="kili-tip"
        aria-label={`${label}: ${tip}`}
        aria-expanded={open}
        data-no-announce
        onClick={() => {
          setOpen((o) => !o)
          sayText(tip)
        }}
      >
        <Kili size={52} mood={open ? 'cheer' : 'wave'} />
      </button>
      {open && (
        <span className="kili-pop" role="status">
          {tip}
        </span>
      )}
    </span>
  )
}
