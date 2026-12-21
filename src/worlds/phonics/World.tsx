/**
 * Phonics: letter sounds (tap a letter to hear it), blending CVC words, tracing letters, and Tamil letters
 * (உயிர் எழுத்துகள்). Speech is the device's own voice (Web Speech; native TTS in the phone apps).
 */
import { Play } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Route, Routes, useSearchParams } from 'react-router-dom'
import { Art3D, KzButtonLink } from '../../play/ui'
import { canSpeak, say, soundOn } from '../../shared/speech'
import { record } from '../../shared/store'
import { worldMeta } from '../../shared/worlds'
import { KiliSays } from '../../shell/Kili'
import { WorldFrame } from '../../shell/WorldFrame'
import { QuizGame, type QuizRound } from '../kit/QuizGame'
import { KEYS, useSaved } from '../kit/storage'
import { Tracer } from '../kit/Tracer'
import { blendSay, choiceRounds, CVC, LETTERS, letterSay, soundOf, UYIR, type TamilLetter } from './data'

const M = worldMeta('phonics')
const speak = (t: string, lang?: string) => soundOn() && void say(t, lang ? { lang } : {})
const tamilSay = (l: TamilLetter) => (canSpeak('ta-IN') ? `${l.letter}. ${l.word}` : `${l.roman}, as in ${l.wordRoman}`)

interface PhonicsSave {
  traced: Record<string, number>
}
const EMPTY: PhonicsSave = { traced: {} }

function Sounds() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 pb-10">
      <KiliSays tone="soft" text="Every letter makes a sound. Tap a letter to hear it, then play the sounds game!" />
      <div className="flex flex-wrap gap-3">
        <KzButtonLink to="/phonics/play/sounds" tone="primary" size="lg" icon={<Play aria-hidden />}>Sounds game</KzButtonLink>
        <KzButtonLink to="/phonics/play/blend" tone="secondary" size="lg">Blend words</KzButtonLink>
      </div>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-7">
        {LETTERS.map((l) => (
          <li key={l.upper}>
            <button type="button" data-no-announce onClick={() => speak(letterSay(l))} className="kz-card flex min-h-28 w-full flex-col items-center justify-center gap-1 rounded-3xl border border-line bg-white p-2 transition hover:-translate-y-0.5 hover:shadow-card" aria-label={`${l.upper}: ${l.sound}, as in ${l.word}`}>
              <span className="text-4xl font-black" style={{ color: M.accent }}>{l.upper}{l.lower}</span>
              <span className="flex items-center gap-1 text-sm font-bold text-ink-soft"><Art3D emoji={l.emoji} size={28} /> {l.word}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Blend() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 pb-10">
      <KiliSays tone="soft" text="Say each sound, then push them together: c, a, t ... cat! Tap a word to hear it blend." />
      <KzButtonLink to="/phonics/play/blend" tone="primary" size="lg" icon={<Play aria-hidden />} className="self-start">Blending game</KzButtonLink>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {CVC.map((w) => (
          <li key={w.word}>
            <button type="button" data-no-announce onClick={() => speak(blendSay(w.word))} className="kz-card flex min-h-28 w-full items-center justify-center gap-3 rounded-3xl border border-line bg-white p-3 hover:shadow-card" aria-label={`Blend ${w.word}`}>
              <Art3D emoji={w.emoji} size={52} />
              <span className="flex gap-1">
                {w.word.split('').map((c, i) => (
                  <span key={i} className="grid size-10 place-items-center rounded-xl text-2xl font-black text-white" style={{ background: M.accent }}>{c}</span>
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Trace() {
  const [params, setParams] = useSearchParams()
  const set = params.get('set') === 'ta' ? 'ta' : params.get('set') === 'lower' ? 'lower' : 'upper'
  const glyphs = set === 'ta' ? UYIR.map((u) => u.letter) : LETTERS.map((l) => (set === 'lower' ? l.lower : l.upper))
  const [save, update] = useSaved<PhonicsSave>(KEYS.phonics, EMPTY)
  const [i, setI] = useState(() => Math.max(0, glyphs.findIndex((g) => !save.traced[g])))
  const glyph = glyphs[Math.min(i, glyphs.length - 1)]
  const onDone = useCallback(
    (stars: number) => {
      update((v) => ({ traced: { ...v.traced, [glyph]: Math.max(stars, v.traced[glyph] ?? 0) } }))
      record('phonics', { id: `trace:${glyph}`, title: `Traced ${glyph}`, stars, xp: 5 })
      setI((n) => (n + 1) % glyphs.length)
    },
    [glyph, glyphs.length, update],
  )
  const font = set === 'ta' ? '"Noto Sans Tamil", sans-serif' : 'Andika, Lato, sans-serif'
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-4 pb-10">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Letters to trace">
        {([['upper', 'ABC'], ['lower', 'abc'], ['ta', 'அஆஇ']] as const).map(([id, label]) => (
          <button key={id} type="button" role="radio" aria-checked={set === id} onClick={() => { setParams({ set: id }); setI(0) }} className={`min-h-16 rounded-2xl border px-5 text-xl font-black ${set === id ? 'text-white' : 'border-line bg-white'}`} style={set === id ? { background: M.accent, borderColor: M.accent } : undefined}>
            {label}
          </button>
        ))}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]" aria-label="Pick a letter">
        {glyphs.map((g, n) => (
          <button key={g} type="button" onClick={() => setI(n)} aria-label={`Trace ${g}${save.traced[g] ? `, ${save.traced[g]} stars` : ''}`} aria-current={n === i ? 'true' : undefined} className={`relative grid size-16 shrink-0 place-items-center rounded-2xl border-2 text-2xl font-black ${n === i ? 'text-white' : 'bg-white'}`} style={n === i ? { background: M.accent, borderColor: M.accent } : { borderColor: save.traced[g] ? '#1d7f52' : '#e2e3e8' }}>
            {g}
            {save.traced[g] ? <span className="absolute -top-1 -right-1 text-xs" aria-hidden>⭐</span> : null}
          </button>
        ))}
      </div>
      <p className="text-center text-xl font-black" data-say={`Trace the letter ${glyph}`}>Trace <span style={{ color: M.accent }}>{glyph}</span> with your finger</p>
      <Tracer key={glyph} glyph={glyph} font={font} colour={M.accent} onDone={onDone} />
    </div>
  )
}

function Tamil() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 pb-10">
      <KiliSays tone="soft" text="Vanakkam! These are the twelve Tamil vowels, uyir ezhuthu. Tap a letter to hear it." />
      <div className="flex flex-wrap gap-3">
        <KzButtonLink to="/phonics/play/tamil" tone="primary" size="lg" icon={<Play aria-hidden />}>Find the letter</KzButtonLink>
        <KzButtonLink to="/phonics/trace?set=ta" tone="secondary" size="lg">Trace Tamil letters</KzButtonLink>
      </div>
      <h2 className="text-2xl font-black">உயிர் எழுத்துகள் <span className="text-base font-bold text-ink-soft">(uyir ezhuthu, the vowels)</span></h2>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {UYIR.map((u) => (
          <li key={u.letter}>
            <button type="button" data-no-announce onClick={() => speak(tamilSay(u))} className="kz-card flex min-h-32 w-full flex-col items-center justify-center gap-1 rounded-3xl border border-line bg-white p-2 transition hover:-translate-y-0.5 hover:shadow-card" aria-label={`${u.letter}, ${u.roman}, as in ${u.wordRoman}, ${u.meaning}`}>
              <span className="text-5xl font-black" style={{ color: M.accent, fontFamily: '"BT Emoji", "Noto Sans Tamil", sans-serif' }}>{u.letter}</span>
              <span className="text-sm font-bold text-ink-soft">{u.roman}</span>
              <span className="flex items-center gap-1 text-sm font-bold"><Art3D emoji={u.emoji} size={24} /> {u.word}</span>
              <span className="text-xs text-ink-soft">{u.wordRoman} · {u.meaning}</span>
            </button>
          </li>
        ))}
      </ul>
      {!canSpeak('ta-IN') && <p className="text-sm text-ink-soft">This device has no Tamil voice, so letters are read with their English spelling. A grown-up can add a Tamil voice in the device’s speech settings.</p>}
    </div>
  )
}

function SoundsGame() {
  const make = useCallback(
    (): QuizRound[] =>
      choiceRounds(LETTERS, 8, 4).map(({ answer, options }) => ({
        prompt: <>Which letter says <span style={{ color: M.accent }}>“{answer.sound}”</span>?</>,
        say: `Which letter says ${answer.sound}? ${answer.sound}, as in ${answer.word}.`,
        stage: <Art3D emoji={answer.emoji} size={96} label={answer.word} />,
        options: options.map((o) => ({ key: o.upper, text: o.upper + o.lower, ariaLabel: o.upper })),
        answer: answer.upper,
      })),
    [],
  )
  return <QuizGame world="phonics" id="sounds" title="Letter sounds game" make={make} homeHref="/phonics" homeLabel="Phonics" />
}

function BlendGame() {
  const make = useCallback(
    (): QuizRound[] =>
      choiceRounds(CVC, 6, 3).map(({ answer, options }) => ({
        prompt: <>Blend the sounds. What is it?</>,
        say: `${answer.word.split('').map(soundOf).join('... ')}... What word is it?`,
        stage: (
          <span className="flex gap-2">
            {answer.word.split('').map((c, i) => (
              <button key={i} type="button" data-no-announce onClick={() => speak(soundOf(c))} className="grid size-20 place-items-center rounded-2xl text-5xl font-black text-white shadow-card" style={{ background: M.accent }} aria-label={`Sound ${soundOf(c)}`}>
                {c}
              </button>
            ))}
          </span>
        ),
        options: options.map((o) => ({ key: o.word, emoji: o.emoji, label: o.word, say: o.word })),
        answer: answer.word,
      })),
    [],
  )
  return <QuizGame world="phonics" id="blend" title="Blend the sounds" make={make} homeHref="/phonics/blend" homeLabel="Blend" rate={0.75} />
}

function TamilGame() {
  const make = useCallback(
    (): QuizRound[] =>
      choiceRounds(UYIR, 8, 4).map(({ answer, options }) => ({
        prompt: <>Find “{answer.roman}”, as in {answer.wordRoman}</>,
        say: canSpeak('ta-IN') ? `${answer.letter}. ${answer.word}` : `Find ${answer.roman}, as in ${answer.wordRoman}, ${answer.meaning}.`,
        stage: <span className="flex items-center gap-3 text-2xl font-black"><Art3D emoji={answer.emoji} size={80} label={answer.meaning} /> {answer.word}</span>,
        options: options.map((o) => ({ key: o.letter, text: o.letter, ariaLabel: `${o.letter}, ${o.roman}` })),
        answer: answer.letter,
      })),
    [],
  )
  return <QuizGame world="phonics" id="tamil" title="Find the Tamil letter" make={make} homeHref="/phonics/tamil" homeLabel="Tamil letters" />
}

export default function PhonicsWorld() {
  const tabs = useMemo(
    () => [
      { to: '/phonics', label: 'Sounds', end: true },
      { to: '/phonics/blend', label: 'Blend' },
      { to: '/phonics/trace', label: 'Trace' },
      { to: '/phonics/tamil', label: 'தமிழ்' },
    ],
    [],
  )
  return (
    <WorldFrame world="phonics" tabs={tabs}>
      <Routes>
        <Route index element={<Sounds />} />
        <Route path="blend" element={<Blend />} />
        <Route path="trace" element={<Trace />} />
        <Route path="tamil" element={<Tamil />} />
        <Route path="play/sounds" element={<SoundsGame />} />
        <Route path="play/blend" element={<BlendGame />} />
        <Route path="play/tamil" element={<TamilGame />} />
      </Routes>
    </WorldFrame>
  )
}
