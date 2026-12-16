/** Festivals: India's festivals and national symbols as cards (tap to hear), with two quizzes. */
import { Play } from 'lucide-react'
import { useCallback } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Art3D, KzButtonLink } from '../../play/ui'
import { worldMeta } from '../../shared/worlds'
import { KiliSays } from '../../shell/Kili'
import { WorldFrame } from '../../shell/WorldFrame'
import { QuizGame, type QuizRound } from '../kit/QuizGame'
import { choiceRounds } from '../phonics/data'
import { FESTIVALS, SYMBOLS } from './data'

const M = worldMeta('culture')

function Festivals() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 pb-10">
      <KiliSays tone="soft" text="India has festivals all year round, from every part of the country and every faith. Tap a card to hear about it!" />
      <KzButtonLink to="/culture/play/festivals" size="lg" icon={<Play aria-hidden />} className="self-start">Festival quiz</KzButtonLink>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FESTIVALS.map((f) => (
          <li key={f.id}>
            <article className="kz-card flex h-full gap-4 rounded-3xl border border-line bg-white p-4" aria-label={`${f.name}. ${f.when}, ${f.where}. ${f.fact}`}>
              <span className="grid size-20 shrink-0 place-items-center rounded-2xl" style={{ background: M.soft }}><Art3D emoji={f.emoji} size={60} /></span>
              <span className="min-w-0">
                <h2 className="text-xl leading-tight font-black">{f.name}</h2>
                <p className="text-sm font-bold text-ink-soft"><span lang="ta">{f.ta}</span> · <span lang="hi">{f.hi}</span></p>
                <p className="mt-1 text-xs font-bold tracking-wide uppercase" style={{ color: M.accent }}>{f.when} · {f.where}</p>
                <p className="mt-1 leading-snug">{f.fact}</p>
              </span>
            </article>
          </li>
        ))}
      </ul>
      <p className="text-sm text-ink-soft">Many festivals follow the moon or the sun’s calendar, so their dates change a little every year.</p>
    </div>
  )
}

function Symbols() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 pb-10">
      <KiliSays tone="soft" text="These are India’s national symbols. Tap one to hear a fact!" />
      <KzButtonLink to="/culture/play/symbols" size="lg" icon={<Play aria-hidden />} className="self-start">Symbols quiz</KzButtonLink>
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {SYMBOLS.map((s) => (
          <li key={s.what}>
            <article className="kz-card flex h-full flex-col items-center gap-2 rounded-3xl border border-line bg-white p-4 text-center" aria-label={`${s.what}: ${s.name}. ${s.fact}`}>
              <Art3D emoji={s.emoji} size={80} />
              <p className="text-xs font-bold tracking-wide uppercase" style={{ color: M.accent }}>{s.what}</p>
              <h2 className="text-xl leading-tight font-black">{s.name}</h2>
              <p className="text-sm leading-snug text-ink-soft">{s.fact}</p>
            </article>
          </li>
        ))}
      </ul>
    </div>
  )
}

function FestivalQuiz() {
  const make = useCallback(
    (): QuizRound[] =>
      choiceRounds(FESTIVALS, 6, 3).map(({ answer, options }) => ({
        prompt: <span className="text-2xl leading-snug sm:text-3xl">{answer.clue}</span>,
        say: `${answer.clue} Which festival is it?`,
        options: options.map((o) => ({ key: o.id, emoji: o.emoji, label: o.name, say: o.name })),
        answer: answer.id,
      })),
    [],
  )
  return <QuizGame world="culture" id="quiz" title="Festival quiz" make={make} homeHref="/culture" homeLabel="Festivals" />
}

function SymbolQuiz() {
  const make = useCallback(
    (): QuizRound[] =>
      choiceRounds(SYMBOLS, 6, 3).map(({ answer, options }) => ({
        prompt: <>What is India’s {answer.what.toLowerCase()}?</>,
        say: `What is India's ${answer.what.toLowerCase()}?`,
        options: options.map((o) => ({ key: o.name, emoji: o.emoji, label: o.name, say: o.name })),
        answer: answer.name,
      })),
    [],
  )
  return <QuizGame world="culture" id="symbols-quiz" title="National symbols quiz" make={make} homeHref="/culture/symbols" homeLabel="Symbols" />
}

export default function CultureWorld() {
  return (
    <WorldFrame
      world="culture"
      tabs={[
        { to: '/culture', label: 'Festivals', end: true },
        { to: '/culture/symbols', label: 'Symbols of India' },
      ]}
    >
      <Routes>
        <Route index element={<Festivals />} />
        <Route path="symbols" element={<Symbols />} />
        <Route path="play/festivals" element={<FestivalQuiz />} />
        <Route path="play/symbols" element={<SymbolQuiz />} />
      </Routes>
    </WorldFrame>
  )
}
