/** Feel Good: feelings, daily habits and movement breaks (data and pure helpers, unit-tested). */
import { dayKey } from '../../shared/store'

export interface Mood {
  id: string
  name: string
  emoji: string
  /** what Kili says back */
  reply: string
  /** offer the breathing bubble */
  breathe?: boolean
}

export const MOODS: Mood[] = [
  { id: 'happy', name: 'Happy', emoji: '😄', reply: 'Yay! I’m happy too. What made you smile today?' },
  { id: 'calm', name: 'Calm', emoji: '😊', reply: 'Nice and calm, like a quiet lake. That’s a lovely way to feel.' },
  { id: 'sad', name: 'Sad', emoji: '😢', reply: 'It’s okay to feel sad. A hug, a drink of water or telling a grown-up can help. I’m here with you.', breathe: true },
  { id: 'angry', name: 'Angry', emoji: '😠', reply: 'Angry feelings are big! Let’s take three slow breaths together and let them float away.', breathe: true },
  { id: 'scared', name: 'Scared', emoji: '😨', reply: 'Feeling scared is normal. Breathe slowly with me, and tell a grown-up you trust.', breathe: true },
  { id: 'tired', name: 'Tired', emoji: '😴', reply: 'Sleepy? Maybe a little rest, some water, or an early bedtime tonight.' },
]

export interface Habit {
  id: string
  name: string
  emoji: string
  /** count habits (glasses of water): how many make it done */
  goal?: number
}

export const HABITS: Habit[] = [
  { id: 'teeth-am', name: 'Brushed my teeth this morning', emoji: '🪥' },
  { id: 'teeth-pm', name: 'Brushed my teeth at night', emoji: '🦷' },
  { id: 'water', name: 'Drank water', emoji: '💧', goal: 6 },
  { id: 'fruit', name: 'Ate a fruit or a vegetable', emoji: '🍎' },
  { id: 'play', name: 'Played outside', emoji: '🏃' },
  { id: 'sleep', name: 'Went to bed on time', emoji: '😴' },
]

export interface Move {
  id: string
  name: string
  emoji: string
  count: number
  /** seconds per count */
  beat: number
  /** say this before each count ("Jump!"), or hold for `count` seconds */
  cue: string
  hold?: boolean
}

export const MOVES: Move[] = [
  { id: 'jump', name: 'Jump 10 times', emoji: '🦘', count: 10, beat: 1.1, cue: 'Jump!' },
  { id: 'toes', name: 'Touch your toes 10 times', emoji: '🙌', count: 10, beat: 1.6, cue: 'Touch!' },
  { id: 'march', name: 'March on the spot 20 steps', emoji: '🏃', count: 20, beat: 0.8, cue: 'March!' },
  { id: 'flap', name: 'Flap like a bird 10 times', emoji: '🐦', count: 10, beat: 1.1, cue: 'Flap!' },
  { id: 'frog', name: 'Frog jumps 5 times', emoji: '🐸', count: 5, beat: 1.8, cue: 'Hop!' },
  { id: 'tree', name: 'Stand tall like a tree for 10 seconds', emoji: '🌳', count: 10, beat: 1, cue: 'Hold', hold: true },
]

export interface FeelSave {
  moods: Record<string, string>
  habits: Record<string, Record<string, number>>
  rewarded: Record<string, boolean>
}
export const EMPTY_FEEL: FeelSave = { moods: {}, habits: {}, rewarded: {} }

export const habitDone = (h: Habit, v: number | undefined) => (v ?? 0) >= (h.goal ?? 1)
export const allHabitsDone = (day: Record<string, number> | undefined) => HABITS.every((h) => habitDone(h, day?.[h.id]))

/** The seven days Monday–Sunday of the week containing `today` (YYYY-MM-DD keys). */
export function weekDays(today = dayKey()): string[] {
  const d = new Date(`${today}T12:00:00`)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(d)
    x.setDate(d.getDate() + i)
    return dayKey(x)
  })
}

/** Keep the last `days` days only, so the save stays small. */
export function prune(s: FeelSave, today = dayKey(), days = 60): FeelSave {
  const cut = new Date(`${today}T12:00:00`)
  cut.setDate(cut.getDate() - days)
  const min = dayKey(cut)
  const keep = <T,>(o: Record<string, T>) => Object.fromEntries(Object.entries(o).filter(([k]) => k.slice(0, 10) >= min))
  return { moods: keep(s.moods), habits: keep(s.habits), rewarded: keep(s.rewarded) }
}
