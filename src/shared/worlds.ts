import type { AgeBand, WorldId } from './store'

export type GroupId = 'learn' | 'play' | 'explore'

export interface WorldMeta {
  id: WorldId
  name: string
  group: GroupId
  /** the original app this world comes from */
  source: string
  tagline: string
  /** what a grown-up gets from it, one line */
  skill: string
  href: string
  /** AA accent on white (text and filled buttons) and its soft tint */
  accent: string
  soft: string
  ages: AgeBand[]
}

export const WORLDS: WorldMeta[] = [
  { id: 'words', name: 'Words', group: 'learn', source: 'Word Wonders', tagline: '314 words that move, speak and play', skill: 'Vocabulary, listening, spaced revision', href: '/words', accent: '#9A2F80', soft: '#FBEAF6', ages: ['4-6', '7-9', '10-12'] },
  { id: 'garden', name: 'Word Garden', group: 'learn', source: 'Word Garden', tagline: '40 levels from first words to rhymes', skill: 'Early reading, phonics, spelling', href: '/garden', accent: '#157A48', soft: '#E3F3EA', ages: ['4-6', '7-9'] },
  { id: 'phonics', name: 'Phonics', group: 'learn', source: 'KidZone', tagline: 'Letter sounds, blending, tracing and Tamil letters', skill: 'Letter sounds, blending CVC words, handwriting, Tamil uyir ezhuthu', href: '/phonics', accent: '#B42318', soft: '#FDECEA', ages: ['4-6', '7-9'] },
  { id: 'maths', name: 'Maths', group: 'learn', source: 'KidZone', tagline: 'A path from counting to times tables', skill: 'Counting, adding, taking away, times tables', href: '/maths', accent: '#7A5C00', soft: '#FBF3DC', ages: ['4-6', '7-9', '10-12'] },
  { id: 'puzzles', name: 'Puzzles', group: 'play', source: 'Puzzle Quest', tagline: 'Eight puzzle types that adapt to the child', skill: 'Reasoning, shapes, numbers, mazes', href: '/puzzles', accent: '#0E66A3', soft: '#E4F1FA', ages: ['4-6', '7-9', '10-12'] },
  { id: 'brain', name: 'Brain Gym', group: 'play', source: 'Brain Gym', tagline: '37 mini-games and a weekly brain challenge', skill: 'Memory, focus, logic, speed', href: '/brain', accent: '#6236C9', soft: '#EFEAFC', ages: ['7-9', '10-12'] },
  { id: 'stories', name: 'Stories', group: 'play', source: 'KidZone', tagline: 'Picture stories, rhymes and short cartoons', skill: 'Listening, reading along, Indian folk tales, rhymes, sing-along videos', href: '/stories', accent: '#3446B5', soft: '#E8EBFA', ages: ['4-6', '7-9', '10-12'] },
  { id: 'studio', name: 'Studio', group: 'play', source: 'KidZone', tagline: 'Draw with colours and stamps, play a xylophone and drums', skill: 'Drawing, colour, rhythm and melody', href: '/studio', accent: '#4F6B00', soft: '#EEF4DC', ages: ['4-6', '7-9', '10-12'] },
  { id: 'maps', name: 'Maps', group: 'explore', source: 'Map Explorer', tagline: 'India’s states and districts, and the whole world', skill: 'Geography, places, cultures', href: '/maps', accent: '#0A7470', soft: '#E1F3F2', ages: ['7-9', '10-12'] },
  { id: 'money', name: 'Money', group: 'explore', source: 'Money Master', tagline: 'Real rupee notes and coins, true to size', skill: 'Counting money, making amounts', href: '/money', accent: '#A84A0B', soft: '#FDEEE2', ages: ['4-6', '7-9', '10-12'] },
  { id: 'culture', name: 'Festivals', group: 'explore', source: 'KidZone', tagline: 'India’s festivals and national symbols', skill: 'Indian festivals, traditions and symbols', href: '/culture', accent: '#A3155F', soft: '#FBE7F1', ages: ['4-6', '7-9', '10-12'] },
  { id: 'feelings', name: 'Feel Good', group: 'explore', source: 'KidZone', tagline: 'How I feel, my habits and movement breaks', skill: 'Naming feelings, daily habits, moving', href: '/feelings', accent: '#00748C', soft: '#E0F3F7', ages: ['4-6', '7-9', '10-12'] },
]

export const GROUPS: { id: GroupId; name: string; href: string; blurb: string }[] = [
  { id: 'learn', name: 'Learn', href: '/learn', blurb: 'Words, reading, phonics and maths' },
  { id: 'play', name: 'Play', href: '/play', blurb: 'Puzzles, brain games, stories and art' },
  { id: 'explore', name: 'Explore', href: '/explore', blurb: 'Maps, money, festivals and me' },
]

/** Kili the parrot, KidZone's guide: one friendly line per world (read aloud when the child taps Kili). */
export const GUIDE: Record<WorldId, string> = {
  words: 'Tap a picture to hear its word, then play Find the Object!',
  garden: 'Grow your garden one level at a time. Read the word and pick the picture.',
  phonics: 'Every letter makes a sound. Listen, blend the sounds into words, then trace the letters.',
  maths: 'Follow the path! Each stop is a little harder. Win a star to open the next one.',
  puzzles: 'Pick a puzzle. They get harder as you get better.',
  brain: 'Play a quick brain game, or try this week’s brain challenge for a big score.',
  stories: 'Pick a story and tap Read to me. Watch the words light up as I read.',
  studio: 'Draw with colours and stamps, or play the xylophone and drums.',
  maps: 'Tap a state to visit it, or spin the globe to see the world.',
  money: 'Drag notes and coins to make the amount.',
  culture: 'India has so many festivals! Tap a card to hear about it.',
  feelings: 'How do you feel today? Tell me, then tick your habits and have a movement break.',
}

export const worldMeta = (id: WorldId) => WORLDS.find((w) => w.id === id)!
export const worldsIn = (g: GroupId) => WORLDS.filter((w) => w.group === g)
export const AGE_BANDS: { id: AgeBand; label: string }[] = [
  { id: '4-6', label: '4–6 years' },
  { id: '7-9', label: '7–9 years' },
  { id: '10-12', label: '10–12 years' },
]

/** Initials avatars (photos and abstract 3D avatars were rejected in earlier apps; initials on a calm colour). */
export const AVATAR_COLOURS: { id: string; name: string; bg: string; fg: string }[] = [
  { id: 'indigo', name: 'Indigo', bg: '#2E3A8C', fg: '#FFFFFF' },
  { id: 'teal', name: 'Teal', bg: '#0A7470', fg: '#FFFFFF' },
  { id: 'plum', name: 'Plum', bg: '#9A2F80', fg: '#FFFFFF' },
  { id: 'saffron', name: 'Saffron', bg: '#A84A0B', fg: '#FFFFFF' },
  { id: 'leaf', name: 'Leaf', bg: '#157A48', fg: '#FFFFFF' },
  { id: 'rose', name: 'Rose', bg: '#B3264E', fg: '#FFFFFF' },
]
export const avatarColour = (id: string | undefined) => AVATAR_COLOURS.find((a) => a.id === id) ?? AVATAR_COLOURS[0]
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'K'
