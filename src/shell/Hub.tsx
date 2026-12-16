import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useShared } from '../shared/store'
import { useTodayMix } from '../shared/useMix'
import { GROUPS, worldMeta, worldsIn, type GroupId } from '../shared/worlds'
import { weekKey } from '../worlds/brain/lib/weekly'
import { WorldBadge } from './art'
import { WorldCard } from './Home'
import { useMotionKit, Words } from './motion'
import { Eyebrow } from './ui'
import { groupName, useT, type Key } from '../shared/i18n'
import { Kili } from './Kili'

/** Learn, Play and Explore: the worlds of one group with their progress. */
export function Hub({ group }: { group: GroupId }) {
  const g = GROUPS.find((x) => x.id === group)!
  const s = useShared()
  const { items } = useTodayMix()
  const worlds = worldsIn(group)
  const mine = items.filter((it) => worlds.some((w) => w.id === it.world) && !it.done)
  const tint = worldMeta(worlds[0].id)
  const t = useT()
  useMotionKit()
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10">
      <header
        data-mk="drift"
        className="mb-8 flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-3xl border border-line p-6 sm:p-8"
        style={{ background: `radial-gradient(80% 140% at 100% 0%, ${tint.soft}, transparent 70%), #fff`, ['--mk-blob-a' as string]: worldMeta(worlds[1].id).soft, ['--mk-blob-b' as string]: tint.soft }}
      >
        <div className="min-w-0 max-w-2xl">
          <Eyebrow className="mb-1">{t('hub.worlds', { n: worlds.length })}</Eyebrow>
          <Words key={t.lang} text={groupName(t, g.id)} className="text-[32px] leading-tight font-black sm:text-5xl" />
          <p className="mt-2 text-ink-soft sm:text-lg">{t(`g.${group}.lead` as Key)}</p>
        </div>
        <span className="flex -space-x-4" aria-hidden>
          {worlds.map((w, i) => (
            <span key={w.id} className="rounded-3xl ring-4 ring-white" style={{ rotate: `${(i - (worlds.length - 1) / 2) * 6}deg` }}>
              <WorldBadge world={w.id} size={84} />
            </span>
          ))}
        </span>
      </header>
      <ul data-mk="stagger" className="grid max-w-5xl grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {worlds.map((w) => (
          <li key={w.id}><WorldCard id={w.id} /></li>
        ))}
      </ul>
      {group === 'play' && <BrainChallengeCard />}
      {mine.length > 0 && (
        <section className="mt-10" aria-labelledby="hub-mix">
          <Eyebrow>{t('hub.fromMix')}</Eyebrow>
          <h2 id="hub-mix" className="text-xl font-black">{t('hub.stillToDo', { name: s.profile!.name })}</h2>
          <ul data-mk="stagger" className="mt-3 flex flex-col gap-2">
            {mine.map((it) => (
              <li key={it.world + it.activityId}>
                <Link to={it.href} data-mk="press" className="kz-card group flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-white px-3 py-2.5 font-bold transition hover:shadow-card">
                  <WorldBadge world={it.world} size={44} />
                  <span className="min-w-0 flex-1">
                    {it.title}
                    <span className="block text-sm font-normal text-ink-soft">{it.subtitle}</span>
                  </span>
                  <ArrowRight size={18} className="shrink-0 transition group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

/** Play: this week's brain challenge (five Brain Gym games, one score), so it is easy to find. */
function BrainChallengeCard() {
  const m = worldMeta('brain')
  return (
    <section className="mt-6 max-w-5xl" aria-labelledby="hub-bc">
      <Link
        to="/brain/challenge"
        data-mk="press"
        className="kz-card group flex min-h-24 items-center gap-4 rounded-3xl border border-line bg-white p-4 transition hover:shadow-card"
        style={{ background: `linear-gradient(90deg, ${m.soft}, #fff 70%)` }}
      >
        <Kili size={72} mood="think" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold tracking-[0.1em] uppercase" style={{ color: m.accent }}>Brain Gym · week of {weekKey()}</span>
          <span id="hub-bc" className="block text-xl font-black">This week’s brain challenge</span>
          <span className="block text-sm text-ink-soft">Five quick games, one brain score. New games every Monday.</span>
        </span>
        <ArrowRight size={22} className="shrink-0 transition group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </section>
  )
}
