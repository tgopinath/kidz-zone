/** Maths: a path of fifteen stops, counting → adding and taking away → times tables, with stars at every stop. */
import { Lock, Star } from 'lucide-react'
import { useCallback } from 'react'
import { Link, Route, Routes, useParams } from 'react-router-dom'
import { Art3D } from '../../play/ui'
import { shared, useShared } from '../../shared/store'
import { worldMeta } from '../../shared/worlds'
import { KiliSays } from '../../shell/Kili'
import { WorldFrame } from '../../shell/WorldFrame'
import { QuizGame, type QuizRound } from '../kit/QuizGame'
import { KEYS, useSaved } from '../kit/storage'
import { isOpen, LEVELS, makeQuestions, startFor, type MathsQuestion } from './levels'

const M = worldMeta('maths')

interface MathsSave {
  stars: Record<string, number>
}
const EMPTY: MathsSave = { stars: {} }

function Objects({ q }: { q: MathsQuestion }) {
  const p = q.picture
  if (!p) return null
  const row = (n: number, crossed = 0) =>
    Array.from({ length: n }, (_, i) => (
      <span key={i} className={`relative inline-grid ${i >= n - crossed ? 'opacity-35' : ''}`}>
        <Art3D emoji={p.emoji} size={44} />
        {i >= n - crossed && <span className="absolute inset-0 grid place-items-center text-4xl font-black text-danger" aria-hidden>✕</span>}
      </span>
    ))
  return (
    <div className="flex max-w-3xl flex-wrap items-center justify-center gap-1 rounded-3xl bg-white p-3 shadow-card" role="img" aria-label={p.b ? `${p.a} and ${p.b}` : p.takeAway ? `${p.a}, ${p.takeAway} taken away` : `${p.a} things`}>
      {row(p.a, p.takeAway ?? 0)}
      {p.b ? <span className="mx-2 text-4xl font-black" style={{ color: M.accent }}>+</span> : null}
      {p.b ? row(p.b) : null}
    </div>
  )
}

function Path() {
  const [save] = useSaved<MathsSave>(KEYS.maths, EMPTY)
  const { profile } = useShared()
  const start = startFor(profile?.ageBand ?? '4-6')
  const open = (id: number) => isOpen(save.stars, id) || id <= start
  const next = LEVELS.find((l) => open(l.id) && !save.stars[l.id]) ?? LEVELS[LEVELS.length - 1]
  const total = Object.values(save.stars).reduce((a, b) => a + b, 0)
  let stage = ''
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 pt-6 pb-12">
      <KiliSays tone="soft" text={`Follow the path! Next stop: ${next.title}. Win a star to open the stop after it.`} />
      <p className="flex items-center gap-2 text-lg font-black"><Star className="fill-[#E8A900] text-[#9A6A00]" aria-hidden /> {total} of {LEVELS.length * 3} stars on the path</p>
      <ol className="flex flex-col gap-3">
        {LEVELS.map((l, i) => {
          const header = l.stage !== stage
          stage = l.stage
          const ok = open(l.id)
          const st = save.stars[l.id] ?? 0
          const isNext = l.id === next.id
          return (
            <li key={l.id} style={{ marginLeft: `${[0, 12, 24, 12][i % 4]}%` }} className="max-w-[78%]">
              {header && <h2 className="mt-3 mb-2 text-xl font-black" style={{ color: M.accent }}>{l.stage}</h2>}
              {ok ? (
                <Link to={`/maths/play/${l.id}`} className={`kz-card flex min-h-20 items-center gap-4 rounded-full border-2 bg-white py-2 pr-5 pl-2 transition hover:-translate-y-0.5 hover:shadow-card ${isNext ? 'shadow-card' : ''}`} style={{ borderColor: isNext ? M.accent : '#e2e3e8' }} aria-label={`Stop ${l.id}: ${l.title}. ${st} stars`}>
                  <span className="grid size-16 shrink-0 place-items-center rounded-full text-2xl font-black text-white" style={{ background: st ? '#1d7f52' : M.accent }}>{l.id}</span>
                  <span className="min-w-0 flex-1 text-lg leading-tight font-black">{l.title}</span>
                  <span className="flex shrink-0" aria-hidden>
                    {[0, 1, 2].map((k) => <Star key={k} size={20} className={k < st ? 'fill-[#E8A900] text-[#9A6A00]' : 'text-line'} />)}
                  </span>
                </Link>
              ) : (
                <div className="flex min-h-20 items-center gap-4 rounded-full border-2 border-dashed border-line bg-white/60 py-2 pr-5 pl-2 text-ink-soft" aria-label={`Stop ${l.id}: ${l.title}, locked`}>
                  <span className="grid size-16 shrink-0 place-items-center rounded-full bg-black/5"><Lock aria-hidden /></span>
                  <span className="text-lg leading-tight font-bold">{l.title}</span>
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Play() {
  const id = Number(useParams().id) || 1
  const lv = LEVELS.find((l) => l.id === id) ?? LEVELS[0]
  const [, update] = useSaved<MathsSave>(KEYS.maths, EMPTY)
  const make = useCallback(
    (): QuizRound[] =>
      makeQuestions(lv.id).map((q) => ({
        prompt: <span className="text-5xl tabular-nums sm:text-6xl">{q.text}</span>,
        say: q.say,
        stage: q.picture ? <Objects q={q} /> : undefined,
        options: q.options.map((n) => ({ key: String(n), text: String(n) })),
        answer: String(q.answer),
      })),
    [lv.id],
  )
  const onComplete = useCallback(
    (stars: number) => {
      update((v) => ({ stars: { ...v.stars, [lv.id]: Math.max(stars, v.stars[lv.id] ?? 0) } }))
      // the shared record lands just after this; label the world's place on the path afterwards
      setTimeout(() => shared.setWorldLevel('maths', lv.id, `Path stop ${lv.id} of ${LEVELS.length}`), 0)
    },
    [lv.id, update],
  )
  return <QuizGame key={lv.id} world="maths" id={`L${lv.id}`} title={`Maths stop ${lv.id}: ${lv.title}`} make={make} homeHref="/maths" homeLabel="Maths path" onComplete={onComplete} />
}

export default function MathsWorld() {
  return (
    <WorldFrame world="maths">
      <Routes>
        <Route index element={<Path />} />
        <Route path="play/:id" element={<Play />} />
      </Routes>
    </WorldFrame>
  )
}
