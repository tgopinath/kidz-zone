import { ChevronLeft } from 'lucide-react'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { isImmersive } from '../shared/native'
import type { WorldId } from '../shared/store'
import { GROUPS, GUIDE, worldMeta } from '../shared/worlds'
import { groupName, useT, worldName } from '../shared/i18n'
import { KiliTip } from './Kili'
import { WorldIcon } from './ui'

export interface WorldTab {
  to: string
  label: string
  end?: boolean
}

/**
 * The shared frame every world sits in: a world bar (back to its group, name, the world's own sections,
 * sound) and the world's accent on a scope class (.w-<id>). `fill` gives full-screen worlds a box that fills the rest of the viewport.
 */
export function WorldFrame({ world, tabs, actions, fill = false, children, className = '' }: { world: WorldId; tabs?: WorldTab[]; actions?: ReactNode; fill?: boolean; children: ReactNode; className?: string }) {
  const m = worldMeta(world)
  const t = useT()
  const group = GROUPS.find((g) => g.id === m.group)!
  const box = useRef<HTMLDivElement>(null)
  // inside a game the world's section tabs step aside, so the game gets the screen
  const playing = isImmersive(useLocation().pathname)

  useLayoutEffect(() => {
    if (!fill) return
    const el = box.current
    if (!el) return
    const size = () => {
      const top = el.getBoundingClientRect().top + window.scrollY
      const bottomInset = parseFloat(getComputedStyle(document.body).paddingBottom) || 0
      el.style.height = `${Math.max(420, window.innerHeight - top - bottomInset)}px`
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(document.body)
    window.addEventListener('resize', size)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', size)
    }
  }, [fill])

  return (
    <div data-theme="light" className={`w-${world} ${className}`} style={{ ['--kz-accent' as string]: m.accent, ['--kz-soft' as string]: m.soft }}>
      <div className="border-b border-line bg-white">
        <div className="kz-bar-inner mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2">
          <Link to={group.href} className="kz-web-only -ml-2 flex min-h-16 items-center gap-1 rounded-2xl pr-3 pl-1 text-lg font-bold text-ink-soft hover:text-ink" aria-label={`Back to ${groupName(t, group.id)}`}>
            <ChevronLeft size={26} aria-hidden /> {groupName(t, group.id)}
          </Link>
          <div className="kz-web-only flex items-center gap-2">
            <WorldIcon world={world} size={24} tile />
            <span className="text-2xl font-black">{worldName(t, world)}</span>
          </div>
          {tabs && tabs.length > 1 && !playing && (
            <nav aria-label={`${m.name} sections`} className="-mx-1 flex max-w-full items-center gap-1 overflow-x-auto px-1 [scrollbar-width:none] sm:ml-4">
              {tabs.map((t) => (
                <NavLink
                  key={t.to}
                  to={t.to}
                  end={t.end}
                  className={({ isActive }) =>
                    `flex min-h-16 shrink-0 items-center rounded-full px-5 text-lg font-black whitespace-nowrap transition ${isActive ? 'text-white' : 'text-ink-soft hover:bg-black/5 hover:text-ink'}`
                  }
                  style={({ isActive }) => (isActive ? { background: m.accent } : undefined)}
                >
                  {t.label}
                </NavLink>
              ))}
            </nav>
          )}
          <div className="ml-auto flex items-center gap-2">
            {actions}
            {!playing && <KiliTip tip={GUIDE[world]} label={t('kili.tip')} />}
          </div>
        </div>
      </div>
      {fill ? (
        <div ref={box} className="relative overflow-hidden">
          {children}
        </div>
      ) : (
        children
      )}
    </div>
  )
}
