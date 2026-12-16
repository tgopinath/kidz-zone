/**
 * The maths path: fifteen stops from counting to times tables. Each stop is eight questions with four number
 * answers. Pure and seeded, so it is unit-tested.
 */
import { seeded } from '../../shared/dailyMix'

export interface MathsQuestion {
  text: string
  say: string
  answer: number
  options: number[]
  /** objects to count or add: `a` of one picture, then `b` of another (b for adding) */
  picture?: { emoji: string; a: number; b?: number; takeAway?: number }
}

export interface MathsLevel {
  id: number
  title: string
  stage: 'Counting' | 'Adding and taking away' | 'Times tables'
  make: (rng: () => number) => Omit<MathsQuestion, 'options'>
}

const OBJ = ['🍎', '🌟', '🐟', '🎈', '🥭', '🐞', '🍪', '🌸']
const int = (rng: () => number, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1))
const pic = (rng: () => number) => OBJ[Math.floor(rng() * OBJ.length)]

const count = (max: number) => (rng: () => number) => {
  const n = int(rng, 1, max)
  return { text: 'How many?', say: 'How many can you count?', answer: n, picture: { emoji: pic(rng), a: n } }
}
const add = (max: number, pictures: boolean) => (rng: () => number) => {
  const a = int(rng, 1, max - 1)
  const b = int(rng, 1, max - a)
  return { text: `${a} + ${b} = ?`, say: `${a} plus ${b} makes how many?`, answer: a + b, picture: pictures ? { emoji: pic(rng), a, b } : undefined }
}
const sub = (max: number, pictures: boolean) => (rng: () => number) => {
  const a = int(rng, 2, max)
  const b = int(rng, 1, a - 1)
  return { text: `${a} − ${b} = ?`, say: `${a} take away ${b} leaves how many?`, answer: a - b, picture: pictures ? { emoji: pic(rng), a, takeAway: b } : undefined }
}
const times = (tables: number[], upTo = 10) => (rng: () => number) => {
  const a = tables[Math.floor(rng() * tables.length)]
  const b = int(rng, 1, upTo)
  return { text: `${a} × ${b} = ?`, say: `${a} times ${b}?`, answer: a * b }
}

export const LEVELS: MathsLevel[] = [
  { id: 1, title: 'Count to 5', stage: 'Counting', make: count(5) },
  { id: 2, title: 'Count to 10', stage: 'Counting', make: count(10) },
  {
    id: 3, title: 'What comes next?', stage: 'Counting', make: (rng) => {
      const n = int(rng, 1, 19)
      return { text: `${n}, ${n + 1}, ?`, say: `${n}, ${n + 1}, what comes next?`, answer: n + 2 }
    },
  },
  { id: 4, title: 'Add within 5', stage: 'Adding and taking away', make: add(5, true) },
  { id: 5, title: 'Add within 10', stage: 'Adding and taking away', make: add(10, true) },
  { id: 6, title: 'Take away within 5', stage: 'Adding and taking away', make: sub(5, true) },
  { id: 7, title: 'Take away within 10', stage: 'Adding and taking away', make: sub(10, true) },
  { id: 8, title: 'Add within 20', stage: 'Adding and taking away', make: add(20, false) },
  { id: 9, title: 'Take away within 20', stage: 'Adding and taking away', make: sub(20, false) },
  {
    id: 10, title: 'Doubles', stage: 'Adding and taking away', make: (rng) => {
      const a = int(rng, 1, 10)
      return { text: `${a} + ${a} = ?`, say: `Double ${a}. ${a} plus ${a}?`, answer: a * 2 }
    },
  },
  { id: 11, title: 'Tables of 2, 5 and 10', stage: 'Times tables', make: times([2, 5, 10]) },
  { id: 12, title: 'Tables of 3 and 4', stage: 'Times tables', make: times([3, 4]) },
  { id: 13, title: 'Tables of 6 and 7', stage: 'Times tables', make: times([6, 7]) },
  { id: 14, title: 'Tables of 8 and 9', stage: 'Times tables', make: times([8, 9]) },
  { id: 15, title: 'All the tables', stage: 'Times tables', make: times([2, 3, 4, 5, 6, 7, 8, 9, 10]) },
]

export const ROUNDS = 8

/** Four different answers near the right one, never below zero. */
export function optionsFor(answer: number, rng: () => number): number[] {
  const set = new Set([answer])
  const spread = Math.max(3, Math.round(answer * 0.25))
  let guard = 0
  while (set.size < 4 && guard++ < 200) {
    const d = int(rng, 1, spread) * (rng() < 0.5 ? -1 : 1)
    if (answer + d >= 0) set.add(answer + d)
  }
  for (let k = 1; set.size < 4; k++) set.add(answer + k)
  return [...set].sort(() => rng() - 0.5)
}

export function makeQuestions(levelId: number, seed: string = String(Math.random())): MathsQuestion[] {
  const lv = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0]
  const rng = seeded(`${seed}|${levelId}`)
  const out: MathsQuestion[] = []
  const seen = new Set<string>()
  for (let guard = 0; out.length < ROUNDS && guard < 200; guard++) {
    const q = lv.make(rng)
    if (seen.has(q.text) && guard < 150) continue
    seen.add(q.text)
    out.push({ ...q, options: optionsFor(q.answer, rng) })
  }
  return out
}

/** A stop is open when it is the first or the one before it has at least one star. */
export const isOpen = (stars: Record<string, number>, id: number) => id === 1 || (stars[id - 1] ?? 0) > 0

/** Where a child of this age starts if they have no stars yet. */
export const startFor = (age: '4-6' | '7-9' | '10-12') => (age === '4-6' ? 1 : age === '7-9' ? 4 : 11)
