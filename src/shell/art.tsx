import type { CSSProperties } from 'react'
import type { WorldId } from '../shared/store'
import { worldMeta } from '../shared/worlds'
import { art3dUrl } from '../play/art'

/**
 * Pictures for the shell (Home, Learn/Play/Explore, Today's mix): a small scene per world built from real artwork
 * the app already uses — Fluent Emoji 3D pictures (public/shell/art, MIT) and, for Money, the RBI specimen notes
 * and coins. All decorative: the text next to them says the same thing, so they carry alt="".
 */
export type ArtName =
  | 'apple' | 'book' | 'lion' | 'seedling' | 'sunflower' | 'bee' | 'puzzle' | 'die' | 'bulb' | 'brain' | 'trophy' | 'star'
  | 'globe' | 'elephant' | 'map' | 'fire' | 'wave' | 'sparkles' | 'party'

export const artSrc = (name: ArtName | string) => (/^[a-z]+$/.test(name) ? `/shell/art/${name}.webp` : (art3dUrl(name) ?? ''))

/** The main picture of each world, then two smaller ones beside it. */
export const WORLD_ART: Record<WorldId, [string, string, string] | null> = {
  words: ['apple', 'book', 'lion'],
  // newer worlds use emoji: their Fluent Emoji 3D pictures from public/art3d
  phonics: ['🔤', '✏️', '🐝'],
  maths: ['🧮', '🔢', '➕'],
  stories: ['📖', '🦉', '🌙'],
  studio: ['🎨', '🥁', '🎹'],
  culture: ['🎉', '🪁', '🌾'],
  feelings: ['😊', '🪥', '💧'],
  garden: ['seedling', 'sunflower', 'bee'],
  money: null, // real notes and coins, drawn below
  puzzles: ['puzzle', 'die', 'bulb'],
  brain: ['brain', 'trophy', 'star'],
  maps: ['globe', 'elephant', 'map'],
}

/** motion: motion-kit effects for the picture, e.g. "pop" (springy entrance) or "float" (gentle bob). */
export function Art({ name, size, className = '', style, motion }: { name: ArtName | string; size: number; className?: string; style?: CSSProperties; motion?: string }) {
  return <img src={artSrc(name)} alt="" width={size} height={size} loading="lazy" decoding="async" draggable={false} data-mk={motion} className={`select-none ${className}`} style={{ width: size, height: size, ...style }} />
}

/** A world's main picture on its soft colour: Today's mix, lists and the Hub header. */
export function WorldBadge({ world, size = 48, done = false }: { world: WorldId; size?: number; done?: boolean }) {
  const m = worldMeta(world)
  const art = WORLD_ART[world]
  return (
    <span className="relative grid shrink-0 place-items-center rounded-2xl" style={{ width: size, height: size, background: m.soft }} aria-hidden>
      {art ? (
        <Art name={art[0]} size={Math.round(size * 0.74)} motion="pop" />
      ) : (
        <img src="/money/currency/coin-5.webp" alt="" width={size} height={size} loading="lazy" data-mk="pop" className="select-none" style={{ width: size * 0.7, height: size * 0.7, objectFit: 'contain' }} />
      )}
      {done && (
        <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-success text-[11px] font-black text-white ring-2 ring-white">✓</span>
      )}
    </span>
  )
}

/** The picture header of a world card: a 16:9 scene. It shimmers until its pictures load (motion kit "skeleton")
 *  and, inside a card with the class mk-card, its pictures lift and spread on hover ("scene-main", "scene-a", "scene-b"). */
export function WorldScene({ world, className = '' }: { world: WorldId; className?: string }) {
  const m = worldMeta(world)
  return (
    <div
      data-mk="skeleton"
      className={`relative aspect-[16/9] overflow-hidden ${className}`}
      style={{ background: `radial-gradient(120% 90% at 30% 110%, ${m.accent}1f, transparent 60%), radial-gradient(70% 80% at 85% 10%, #ffffffb3, transparent 70%), ${m.soft}` }}
      aria-hidden
    >
      <img src={`/cards/worlds/${world}.webp`} alt="" loading="lazy" decoding="async" draggable={false} data-mk="scene-main" className="absolute inset-0 h-full w-full object-cover select-none transition duration-500 group-hover:scale-105" />
    </div>
  )
}
