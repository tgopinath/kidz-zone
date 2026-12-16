import { describe, expect, it } from 'vitest'
import { DICTS } from '../shared/i18n'
import { STORY_TITLES, BRAIN_GAMES } from '../shared/dailyMix'
import { WORLD_IDS, emptyState, sanitize } from '../shared/store'
import { GUIDE, WORLDS, GROUPS } from '../shared/worlds'
import { SYNC_KEYS } from '../shared/cloudMerge'
import { KEYS } from './kit/storage'
import { coverage, traceStars } from './kit/Tracer'
import { LEVELS, ROUNDS, isOpen, makeQuestions, optionsFor } from './maths/levels'
import { seeded } from '../shared/dailyMix'
import { CVC, LETTERS, UYIR, blendSay, choiceRounds } from './phonics/data'
import { RHYMES, STORIES } from './stories/data'
import { splitWords, wordAt } from './stories/words'
import { FESTIVALS, SYMBOLS } from './culture/data'
import { EMPTY_FEEL, HABITS, allHabitsDone, prune, weekDays } from './feelings/data'
import { weekKey, weeklyGames, weeklyLevel, weeklyScore, weeklyStars } from './brain/lib/weekly'
import { GAMES } from './brain/games/registry'

describe('twelve worlds', () => {
  it('has metadata, a guide line and four worlds per group for every world id', () => {
    expect(WORLDS.map((w) => w.id).sort()).toEqual([...WORLD_IDS].sort())
    for (const id of WORLD_IDS) expect(GUIDE[id].length).toBeGreaterThan(10)
    for (const g of GROUPS) expect(WORLDS.filter((w) => w.group === g.id)).toHaveLength(4)
  })
  it('syncs every new world save to the family account', () => {
    for (const k of Object.values(KEYS)) expect(SYNC_KEYS.some((s) => s.key === k)).toBe(true)
  })
  it('loads an old six-world save with the new worlds empty', () => {
    const s = sanitize({ ...emptyState(), worlds: { words: { stars: 2, xp: 20, plays: 1, level: 0, levelLabel: '', lastAt: 1 } } } as never)
    expect(s.worlds.words.stars).toBe(2)
    expect(s.worlds.maths.plays).toBe(0)
    expect(s.settings.lang).toBe('en')
  })
})

describe('languages', () => {
  it('has every key in Tamil and Hindi, in their own script', () => {
    const keys = Object.keys(DICTS.en)
    for (const lang of ['ta', 'hi'] as const) {
      expect(Object.keys(DICTS[lang]).sort()).toEqual([...keys].sort())
      for (const k of keys) expect(DICTS[lang][k as keyof typeof DICTS.en].trim()).not.toBe('')
    }
    expect(DICTS.ta['nav.home']).toMatch(/[஀-௿]/)
    expect(DICTS.hi['nav.home']).toMatch(/[ऀ-ॿ]/)
  })
  it('keeps the same placeholders in every language', () => {
    for (const [k, v] of Object.entries(DICTS.en)) {
      const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join()
      expect(ph(DICTS.ta[k as keyof typeof DICTS.en]), k).toBe(ph(v))
      expect(ph(DICTS.hi[k as keyof typeof DICTS.en]), k).toBe(ph(v))
    }
  })
})

describe('maths path', () => {
  it('makes eight questions per stop with four different options including the answer', () => {
    for (const l of LEVELS) {
      const qs = makeQuestions(l.id, 'seed')
      expect(qs).toHaveLength(ROUNDS)
      for (const q of qs) {
        expect(new Set(q.options).size).toBe(4)
        expect(q.options).toContain(q.answer)
        expect(Math.min(...q.options)).toBeGreaterThanOrEqual(0)
      }
    }
  })
  it('gets the sums right', () => {
    for (const q of makeQuestions(5, 'x')) {
      const [a, b] = q.text.split(' + ').map((x) => parseInt(x))
      expect(a + b).toBe(q.answer)
      expect(q.answer).toBeLessThanOrEqual(10)
    }
    for (const q of makeQuestions(14, 'x')) {
      const [a, b] = q.text.split(' × ').map((x) => parseInt(x))
      expect(a * b).toBe(q.answer)
      expect([8, 9]).toContain(a)
    }
    for (const q of makeQuestions(7, 'y')) expect(q.answer).toBeGreaterThanOrEqual(1)
  })
  it('opens a stop after a star on the one before', () => {
    expect(isOpen({}, 1)).toBe(true)
    expect(isOpen({}, 2)).toBe(false)
    expect(isOpen({ 1: 1 }, 2)).toBe(true)
    expect(optionsFor(0, seeded('z'))).toContain(0)
  })
})

describe('phonics', () => {
  it('has 26 letters, 12 Tamil vowels and three-letter words', () => {
    expect(LETTERS.map((l) => l.upper).join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    expect(UYIR).toHaveLength(12)
    for (const w of CVC) expect(w.word).toMatch(/^[a-z]{3}$/)
    expect(blendSay('cat')).toBe('kuh, ah, tuh. cat!')
  })
  it('builds choice rounds with distinct options and the answer', () => {
    const r = choiceRounds(LETTERS, 8, 4, 's')
    expect(r).toHaveLength(8)
    for (const x of r) {
      expect(new Set(x.options).size).toBe(4)
      expect(x.options).toContain(x.answer)
    }
  })
  it('scores tracing by how much of the letter is covered', () => {
    expect(coverage([1, 1, 1, 1, 0], [1, 1, 0, 0, 1])).toBe(0.5)
    expect(coverage([0, 0], [1, 1])).toBe(0)
    expect(traceStars(0.4)).toBe(0)
    expect(traceStars(0.5)).toBe(1)
    expect(traceStars(0.7)).toBe(2)
    expect(traceStars(0.9)).toBe(3)
  })
})

describe('stories and rhymes', () => {
  it('has 6–10 stories of 5–7 pages, listed for Today’s mix', () => {
    expect(STORIES.length).toBeGreaterThanOrEqual(6)
    expect(STORIES.length).toBeLessThanOrEqual(10)
    for (const s of STORIES) expect(s.pages.length).toBeGreaterThanOrEqual(5)
    expect(STORY_TITLES).toEqual(STORIES.map((s) => ({ id: s.id, title: s.title })))
  })
  it('says where every rhyme comes from, and gives Tamil rhymes a meaning line per line', () => {
    for (const r of RHYMES) {
      expect(r.source).toMatch(/public domain|Written for KidZone/)
      if (r.meaning) expect(r.meaning).toHaveLength(r.lines.length)
    }
  })
  it('finds the word being read', () => {
    const w = splitWords('One by one, he dropped')
    expect(w.map((x) => x.w)).toEqual(['One', 'by', 'one,', 'he', 'dropped'])
    expect(wordAt(w, 0)).toBe(0)
    expect(wordAt(w, 7)).toBe(2)
    expect(wordAt(w, 99)).toBe(4)
  })
})

describe('festivals and feelings', () => {
  it('has festivals from many traditions with a fact and a clue that does not name them', () => {
    const ids = FESTIVALS.map((f) => f.id)
    for (const id of ['pongal', 'diwali', 'eid', 'christmas', 'onam']) expect(ids).toContain(id)
    for (const f of FESTIVALS) {
      expect(f.fact.length).toBeGreaterThan(20)
      expect(f.clue.toLowerCase()).not.toContain(f.name.toLowerCase().split(' ')[0])
    }
    expect(SYMBOLS.length).toBeGreaterThanOrEqual(6)
  })
  it('knows the week and when all habits are done', () => {
    expect(weekDays('2026-12-17')).toEqual(['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'])
    expect(allHabitsDone({})).toBe(false)
    expect(allHabitsDone(Object.fromEntries(HABITS.map((h) => [h.id, h.goal ?? 1])))).toBe(true)
    const p = prune({ ...EMPTY_FEEL, moods: { '2026-01-01': 'sad', '2026-12-10': 'happy' }, rewarded: { '2026-01-01:checkin': true } }, '2026-12-15')
    expect(p.moods).toEqual({ '2026-12-10': 'happy' })
    expect(p.rewarded).toEqual({})
  })
})

describe('weekly brain challenge', () => {
  it('picks five real Brain Gym games that suit the age, the same all week', () => {
    expect(weekKey(new Date('2026-12-17T10:00:00'))).toBe('2026-12-14')
    expect(weekKey(new Date('2026-12-20T22:00:00'))).toBe('2026-12-14')
    for (const age of ['4-6', '7-9', '10-12'] as const) {
      const g = weeklyGames('2026-12-14', age)
      expect(g).toHaveLength(5)
      expect(new Set(g).size).toBe(5)
      for (const id of g) {
        expect(GAMES.some((x) => x.id === id)).toBe(true)
        expect(BRAIN_GAMES.find((b) => b.id === id)!.ages).toContain(age)
      }
    }
    expect(weeklyGames('2026-12-14', '7-9')).toEqual(weeklyGames('2026-12-14', '7-9'))
    expect(weeklyLevel('10-12')).toBe(3)
  })
  it('adds up the best score per game this week at the challenge level', () => {
    const games = ['a', 'b']
    const at = new Date('2026-12-15T10:00:00').getTime()
    const h = [
      { gameId: 'a', level: 2, score: 100, stars: 2, at },
      { gameId: 'a', level: 2, score: 150, stars: 3, at },
      { gameId: 'a', level: 1, score: 999, stars: 3, at },
      { gameId: 'b', level: 2, score: 80, stars: 1, at: at - 7 * 86400000 },
    ]
    const s = weeklyScore(h, games, 2, '2026-12-14')
    expect(s.total).toBe(150)
    expect(s.played).toBe(1)
    expect(s.complete).toBe(false)
    expect(weeklyStars(4, 2)).toBe(2)
  })
})
