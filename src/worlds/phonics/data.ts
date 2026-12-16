/**
 * Phonics content: each English letter's sound (spelled so a text-to-speech voice says it, e.g. "buh"), a picture
 * word that starts with it, CVC words to blend, and the twelve Tamil vowels (uyir ezhuthu) with a picture word each.
 */
import { seeded } from '../../shared/dailyMix'

export interface Letter {
  upper: string
  lower: string
  /** the letter's sound, spelled for a speech voice */
  sound: string
  word: string
  emoji: string
}

const L = (u: string, sound: string, word: string, emoji: string): Letter => ({ upper: u, lower: u.toLowerCase(), sound, word, emoji })

export const LETTERS: Letter[] = [
  L('A', 'ah', 'apple', '🍎'), L('B', 'buh', 'balloon', '🎈'), L('C', 'kuh', 'cat', '🐱'), L('D', 'duh', 'dog', '🐶'),
  L('E', 'eh', 'egg', '🥚'), L('F', 'fff', 'fish', '🐟'), L('G', 'guh', 'goat', '🐐'), L('H', 'huh', 'hat', '🎩'),
  L('I', 'ih', 'insect', '🐞'), L('J', 'juh', 'jar', '🫙'), L('K', 'kuh', 'kite', '🪁'), L('L', 'lll', 'lion', '🦁'),
  L('M', 'mmm', 'monkey', '🐵'), L('N', 'nnn', 'nest', '🪺'), L('O', 'aw', 'octopus', '🐙'), L('P', 'puh', 'pig', '🐷'),
  L('Q', 'kwuh', 'queen', '👸'), L('R', 'rrr', 'robot', '🤖'), L('S', 'sss', 'sun', '🌞'), L('T', 'tuh', 'tiger', '🐯'),
  L('U', 'uh', 'umbrella', '☂️'), L('V', 'vvv', 'violin', '🎻'), L('W', 'wuh', 'watermelon', '🍉'), L('X', 'ks', 'fox', '🦊'),
  L('Y', 'yuh', 'yo-yo', '🪀'), L('Z', 'zzz', 'zebra', '🦓'),
]

export const letterSay = (l: Letter) => `${l.upper}. ${l.upper} says ${l.sound}, ${l.sound}, as in ${l.word}.`

/** Consonant-vowel-consonant words with a picture. */
export const CVC: { word: string; emoji: string }[] = [
  { word: 'cat', emoji: '🐱' }, { word: 'dog', emoji: '🐶' }, { word: 'pig', emoji: '🐷' }, { word: 'sun', emoji: '🌞' },
  { word: 'bus', emoji: '🚌' }, { word: 'hen', emoji: '🐔' }, { word: 'fox', emoji: '🦊' }, { word: 'bat', emoji: '🦇' },
  { word: 'bed', emoji: '🛏️' }, { word: 'pen', emoji: '🖊️' }, { word: 'map', emoji: '🗺️' }, { word: 'net', emoji: '🥅' },
  { word: 'cup', emoji: '☕' }, { word: 'bug', emoji: '🐞' }, { word: 'hat', emoji: '🎩' },
]

export const soundOf = (ch: string) => LETTERS.find((l) => l.lower === ch.toLowerCase())?.sound ?? ch

/** "kuh, ah, tuh ... cat!" */
export const blendSay = (word: string) => `${word.split('').map(soundOf).join(', ')}. ${word}!`

export interface TamilLetter {
  letter: string
  /** how it sounds, in English letters */
  roman: string
  word: string
  wordRoman: string
  meaning: string
  emoji: string
}

/** உயிர் எழுத்துகள்: the twelve Tamil vowels. */
export const UYIR: TamilLetter[] = [
  { letter: 'அ', roman: 'a', word: 'அம்மா', wordRoman: 'amma', meaning: 'mother', emoji: '👩' },
  { letter: 'ஆ', roman: 'aa', word: 'ஆடு', wordRoman: 'aadu', meaning: 'goat', emoji: '🐐' },
  { letter: 'இ', roman: 'i', word: 'இலை', wordRoman: 'ilai', meaning: 'leaf', emoji: '🍃' },
  { letter: 'ஈ', roman: 'ee', word: 'ஈ', wordRoman: 'ee', meaning: 'housefly', emoji: '🪰' },
  { letter: 'உ', roman: 'u', word: 'உடை', wordRoman: 'udai', meaning: 'dress', emoji: '👗' },
  { letter: 'ஊ', roman: 'oo', word: 'ஊசி', wordRoman: 'oosi', meaning: 'needle', emoji: '🪡' },
  { letter: 'எ', roman: 'e', word: 'எலி', wordRoman: 'eli', meaning: 'rat', emoji: '🐭' },
  { letter: 'ஏ', roman: 'ae', word: 'ஏரி', wordRoman: 'aeri', meaning: 'lake', emoji: '🏞️' },
  { letter: 'ஐ', roman: 'ai', word: 'ஐந்து', wordRoman: 'aindhu', meaning: 'five', emoji: '5️⃣' },
  { letter: 'ஒ', roman: 'o', word: 'ஒட்டகம்', wordRoman: 'ottagam', meaning: 'camel', emoji: '🐫' },
  { letter: 'ஓ', roman: 'oa', word: 'ஓடம்', wordRoman: 'oadam', meaning: 'boat', emoji: '🛶' },
  { letter: 'ஔ', roman: 'au', word: 'ஔடதம்', wordRoman: 'audatham', meaning: 'medicine', emoji: '💊' },
]

const shuffle = <T,>(xs: T[], rng: () => number) => {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** `n` rounds, each an answer and `k - 1` different distractors from the same pool. */
export function choiceRounds<T>(pool: T[], n: number, k: number, seed = String(Math.random())): { answer: T; options: T[] }[] {
  const rng = seeded(seed)
  const answers = shuffle(pool, rng).slice(0, n)
  return answers.map((answer) => ({ answer, options: shuffle([answer, ...shuffle(pool.filter((p) => p !== answer), rng).slice(0, k - 1)], rng) }))
}
