import { ArrowRight, Check, Trophy } from 'lucide-react'
import { useEffect } from 'react'
import { record, useShared } from '../../../shared/store'
import { Kili } from '../../../shell/Kili'
import { KEYS, useSaved } from '../../kit/storage'
import { gameById } from '../games/registry'
import { href } from '../lib/router'
import { weekKey, weeklyGames, weeklyLevel, weeklyScore, weeklyStars } from '../lib/weekly'
import { useActive } from '../store/AppContext'

interface WeekSave {
  weeks: Record<string, { total: number; stars: number }>
}
const EMPTY: WeekSave = { weeks: {} }

/** This week's brain challenge: five Brain Gym games, one brain score, new games every Monday. */
export function WeeklyChallenge() {
  const { progress } = useActive()
  const { profile } = useShared()
  const [save, update] = useSaved<WeekSave>(KEYS.brainWeek, EMPTY)
  const week = weekKey()
  const age = profile?.ageBand ?? '7-9'
  const level = weeklyLevel(age)
  const games = weeklyGames(week, age)
  const sc = weeklyScore(progress.history, games, level, week)
  const saved = save.weeks[week]

  // all five played: report the week to the shared progress once, and keep the best total for the week
  useEffect(() => {
    if (!sc.complete) return
    if (!saved) record('brain', { id: `weekly:${week}`, title: 'Weekly brain challenge', stars: weeklyStars(sc.stars), xp: 50 })
    if (!saved || saved.total < sc.total) update((v) => ({ weeks: { ...v.weeks, [week]: { total: sc.total, stars: weeklyStars(sc.stars) } } }))
  }, [sc.complete, sc.total, sc.stars, saved, week, update])

  const past = Object.entries(save.weeks)
    .filter(([k]) => k !== week)
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, 6)

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pt-6 pb-10">
      <section className="flex flex-wrap items-center gap-5 rounded-3xl bg-primary p-6 text-white sm:p-8">
        <Kili size={96} mood={sc.complete ? 'cheer' : 'think'} className="kili-bob" />
        <div className="min-w-0 flex-1 basis-64">
          <p className="font-bold text-white/80">Week of {new Date(`${week}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })} · level {level}</p>
          <h1 className="text-3xl font-black sm:text-4xl">This week’s brain challenge</h1>
          <p className="mt-1 max-w-xl text-lg text-white/90">Five quick games. Your best score in each adds up to your brain score for the week. Play them again to beat it!</p>
        </div>
        <div className="rounded-3xl bg-white/15 px-6 py-4 text-center" aria-live="polite">
          <p className="text-sm font-bold text-white/80">Brain score</p>
          <p className="text-5xl font-black tabular-nums">{sc.total}</p>
          <p className="text-sm font-bold text-white/80">{sc.played} of {games.length} played</p>
        </div>
      </section>

      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {games.map((id, i) => {
          const g = gameById(id)
          if (!g) return null
          const b = sc.best[id]
          return (
            <li key={id}>
              <a
                href={href({ name: 'play', id, level, week: true })}
                className="bcard group flex min-h-28 items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-pop"
                aria-label={`Game ${i + 1}: ${g.title}. ${b ? `Best score ${b.score}, ${b.stars} stars. Play again` : 'Not played yet. Play'}`}
              >
                <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary-soft text-4xl" aria-hidden>{g.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold tracking-[0.1em] text-primary uppercase">Game {i + 1}</span>
                  <span className="block text-lg leading-tight font-black">{g.title}</span>
                  <span className="mt-0.5 flex items-center gap-1 text-sm font-bold text-muted">
                    {b ? (
                      <>
                        <Check size={16} className="text-success" aria-hidden /> Best {b.score} · {'★'.repeat(b.stars)}{'☆'.repeat(3 - b.stars)}
                      </>
                    ) : (
                      'Not played yet'
                    )}
                  </span>
                </span>
                <ArrowRight size={20} className="shrink-0 transition group-hover:translate-x-0.5" aria-hidden />
              </a>
            </li>
          )
        })}
      </ol>

      {sc.complete && (
        <p className="flex items-center gap-3 rounded-2xl bg-success-soft p-4 text-lg font-black text-success" role="status">
          <Trophy aria-hidden /> All five done this week! Come back on Monday for five new games.
        </p>
      )}

      {past.length > 0 && (
        <section aria-labelledby="bw-past">
          <h2 id="bw-past" className="mb-2 text-xl font-black">Earlier weeks</h2>
          <ul className="bcard divide-y divide-line">
            {past.map(([k, v]) => (
              <li key={k} className="flex min-h-16 items-center justify-between px-4 py-3">
                <span className="font-bold">Week of {new Date(`${k}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                <span className="font-black tabular-nums">{v.total}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="text-sm text-muted">A weekly game event made from Brain Gym’s games. Scores show practice and improvement over time; they are not a measure of intelligence.</p>
    </div>
  )
}
