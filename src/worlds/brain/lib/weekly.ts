/**
 * The weekly brain challenge: five Brain Gym games picked for the week (Monday to Sunday), the same for the whole
 * week, played at one level for the child's age. The child's brain score for the week is the sum of their best
 * score in each of the five. It is a fun weekly event built from the Brain Gym games, not a test of intelligence.
 * Pure and light (no game code), so the Play hub can show it without loading Brain Gym.
 */
import { BRAIN_GAMES, seeded } from '../../../shared/dailyMix'
import type { AgeBand } from '../../../shared/store'

export const WEEKLY_SIZE = 5

/** Monday of the week as YYYY-MM-DD (local time). */
export function weekKey(d = new Date()): string {
  const x = new Date(d)
  x.setHours(12, 0, 0, 0)
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
}

/** Start of that Monday (ms), for filtering results. */
export function weekStartMs(key: string): number {
  return new Date(`${key}T00:00:00`).getTime()
}

/** One level for everybody of an age band, so scores compare fairly within a week. */
export const weeklyLevel = (age: AgeBand) => (age === '4-6' ? 1 : age === '7-9' ? 2 : 3)

/** The week's five games for an age band (the same for every child of that age that week). */
export function weeklyGames(week: string, age: AgeBand): string[] {
  const rng = seeded(`brain-week|${week}|${age}`)
  const pool = BRAIN_GAMES.filter((g) => g.ages.includes(age)).map((g) => g.id)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, WEEKLY_SIZE)
}

export interface WeekResult {
  gameId: string
  level: number
  score: number
  stars: number
  at: number
}

/** Best result per game this week at the challenge level, and the total. */
export function weeklyScore(history: WeekResult[], games: string[], level: number, week: string) {
  const from = weekStartMs(week)
  const to = from + 7 * 86400000 + 3600000 // + an hour for a daylight-saving week
  const best: Record<string, { score: number; stars: number } | null> = {}
  for (const g of games) best[g] = null
  for (const r of history) {
    if (r.at < from || r.at >= to || r.level !== level || !(r.gameId in best)) continue
    const b = best[r.gameId]
    if (!b || r.score > b.score) best[r.gameId] = { score: r.score, stars: r.stars }
  }
  const played = games.filter((g) => best[g]).length
  const total = games.reduce((n, g) => n + (best[g]?.score ?? 0), 0)
  const stars = games.reduce((n, g) => n + (best[g]?.stars ?? 0), 0)
  return { best, played, total, stars, complete: played === games.length }
}

/** Stars (0–3) for the shared progress when the week's five are done: from the average stars per game. */
export const weeklyStars = (starSum: number, games = WEEKLY_SIZE) => Math.max(1, Math.round(starSum / games))
