/** Feel Good: a daily feelings check-in with Kili, a habit chart for the week and short movement breaks. */
import { Check, Minus, Plus, Square } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { burst, cue } from '../../play/feedback'
import { Art3D, KzButton } from '../../play/ui'
import { say, soundOn } from '../../shared/speech'
import { dayKey, record } from '../../shared/store'
import { worldMeta } from '../../shared/worlds'
import { Kili, KiliSays } from '../../shell/Kili'
import { WorldFrame } from '../../shell/WorldFrame'
import { KEYS, useSaved } from '../kit/storage'
import { allHabitsDone, EMPTY_FEEL, habitDone, HABITS, MOODS, MOVES, prune, weekDays, type FeelSave, type Move } from './data'

const M = worldMeta('feelings')
const speak = (t: string) => soundOn() && void say(t)
const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Once per day per kind: report to the shared progress. */
function useReward() {
  const [, update] = useSaved<FeelSave>(KEYS.feelings, EMPTY_FEEL)
  return (kind: string, title: string, stars = 3) => {
    const key = `${dayKey()}:${kind}`
    let fresh = false
    update((v) => {
      if (v.rewarded[key]) return v
      fresh = true
      return prune({ ...v, rewarded: { ...v.rewarded, [key]: true } })
    })
    if (fresh) record('feelings', { id: kind, title, stars, xp: 10 })
  }
}

function Breathe() {
  const [n, setN] = useState(0)
  const [phase, setPhase] = useState<'in' | 'out'>('in')
  useEffect(() => {
    if (n >= 3) return
    speak(phase === 'in' ? 'Breathe in' : 'Breathe out')
    const t = setTimeout(() => {
      if (phase === 'in') setPhase('out')
      else {
        setPhase('in')
        setN((x) => x + 1)
      }
    }, 4000)
    return () => clearTimeout(t)
  }, [n, phase])
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-white p-6 shadow-card" aria-live="polite">
      <div className="grid size-56 place-items-center">
        <div className="grid place-items-center rounded-full text-xl font-black text-white transition-all ease-in-out" style={{ background: M.accent, width: n >= 3 ? 140 : phase === 'in' ? 210 : 110, height: n >= 3 ? 140 : phase === 'in' ? 210 : 110, transitionDuration: '4000ms' }}>
          {n >= 3 ? 'Well done!' : phase === 'in' ? 'Breathe in…' : 'Breathe out…'}
        </div>
      </div>
      <p className="font-bold text-ink-soft">{Math.min(n + 1, 3)} of 3 slow breaths</p>
    </div>
  )
}

function CheckIn() {
  const [save, update] = useSaved<FeelSave>(KEYS.feelings, EMPTY_FEEL)
  const reward = useReward()
  const today = dayKey()
  const mood = MOODS.find((m) => m.id === save.moods[today])
  const [breathe, setBreathe] = useState(false)
  const week = weekDays(today)
  const pick = (id: string) => {
    update((v) => prune({ ...v, moods: { ...v.moods, [today]: id } }))
    const m = MOODS.find((x) => x.id === id)!
    speak(m.reply)
    setBreathe(false)
    reward('checkin', 'Feelings check-in')
  }
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pt-6 pb-10">
      {mood ? (
        <KiliSays tone="soft" text={mood.reply} mood={mood.breathe ? 'calm' : 'cheer'} size={96} />
      ) : (
        <KiliSays tone="soft" text="How do you feel today? Tap a face. All feelings are okay." size={96} />
      )}
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6" aria-label="How do you feel?">
        {MOODS.map((m) => (
          <li key={m.id}>
            <button type="button" data-no-announce onClick={() => pick(m.id)} aria-pressed={mood?.id === m.id} className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-3xl border-4 bg-white p-2 text-lg font-black transition hover:-translate-y-0.5" style={{ borderColor: mood?.id === m.id ? M.accent : '#e2e3e8', background: mood?.id === m.id ? M.soft : undefined }}>
              <Art3D emoji={m.emoji} size="62%" />
              {m.name}
            </button>
          </li>
        ))}
      </ul>
      {mood?.breathe && !breathe && <KzButton size="lg" className="self-center" onClick={() => setBreathe(true)}>Breathe with Kili</KzButton>}
      {breathe && <Breathe />}
      <section aria-labelledby="fg-week">
        <h2 id="fg-week" className="mb-2 text-xl font-black">My week</h2>
        <ol className="grid grid-cols-7 gap-2">
          {week.map((d, i) => {
            const m = MOODS.find((x) => x.id === save.moods[d])
            return (
              <li key={d} className={`flex flex-col items-center gap-1 rounded-2xl border bg-white p-2 ${d === today ? 'border-2' : 'border-line'}`} style={d === today ? { borderColor: M.accent } : undefined} aria-label={`${DOW[i]}: ${m ? m.name : 'no check-in'}`}>
                <span className="text-xs font-bold text-ink-soft">{DOW[i]}</span>
                {m ? <Art3D emoji={m.emoji} size={36} /> : <span className="grid size-9 place-items-center text-ink-soft">·</span>}
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}

function Habits() {
  const [save, update] = useSaved<FeelSave>(KEYS.feelings, EMPTY_FEEL)
  const reward = useReward()
  const today = dayKey()
  const week = weekDays(today)
  const todays = save.habits[today] ?? {}
  const set = (id: string, val: number) => {
    const next = { ...todays, [id]: Math.max(0, val) }
    update((v) => prune({ ...v, habits: { ...v.habits, [today]: next } }))
    cue('select')
    if (allHabitsDone(next)) {
      burst(true)
      speak('Super! You did all your habits today!')
      reward('habits', 'All habits done today')
    }
  }
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pt-6 pb-10">
      <KiliSays tone="soft" text="Tick the good habits you did today. Fill the whole row for a big cheer!" />
      <ul className="flex flex-col gap-3">
        {HABITS.map((h) => {
          const v = todays[h.id] ?? 0
          const done = habitDone(h, v)
          return (
            <li key={h.id} className="flex flex-wrap items-center gap-3 rounded-3xl border bg-white p-3" style={{ borderColor: done ? '#1d7f52' : '#e2e3e8' }}>
              <Art3D emoji={h.emoji} size={52} />
              <span className="min-w-0 flex-1 text-lg font-black">{h.name}{h.goal ? ` (${v} of ${h.goal} glasses)` : ''}</span>
              {h.goal ? (
                <span className="flex items-center gap-2">
                  <KzButton tone="secondary" size="md" label="One glass less" icon={<Minus aria-hidden />} onClick={() => set(h.id, v - 1)} disabled={v === 0} />
                  <KzButton tone={done ? 'success' : 'primary'} size="md" label="One more glass" icon={<Plus aria-hidden />} onClick={() => set(h.id, v + 1)} />
                </span>
              ) : (
                <button type="button" role="checkbox" aria-checked={done} aria-label={h.name} onClick={() => set(h.id, done ? 0 : 1)} className="grid size-16 place-items-center rounded-2xl border-4 text-white" style={{ borderColor: done ? '#1d7f52' : '#cfd2da', background: done ? '#1d7f52' : '#fff' }}>
                  {done ? <Check size={34} aria-hidden /> : <Square size={1} className="opacity-0" aria-hidden />}
                </button>
              )}
            </li>
          )
        })}
      </ul>
      <section aria-labelledby="fg-chart">
        <h2 id="fg-chart" className="mb-2 text-xl font-black">This week</h2>
        <div className="overflow-x-auto rounded-3xl border border-line bg-white">
          <table className="w-full min-w-[520px] text-center">
            <thead>
              <tr>
                <th scope="col" className="p-2 text-left text-sm">Habit</th>
                {week.map((d, i) => (
                  <th key={d} scope="col" className="p-2 text-sm" style={d === today ? { color: M.accent } : undefined}>{DOW[i]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HABITS.map((h) => (
                <tr key={h.id} className="border-t border-line">
                  <th scope="row" className="p-2 text-left"><Art3D emoji={h.emoji} size={28} label={h.name} /></th>
                  {week.map((d) => (
                    <td key={d} className="p-2">{habitDone(h, save.habits[d]?.[h.id]) ? <span className="text-xl" aria-label="done">⭐</span> : <span className="text-ink-soft" aria-label="not yet">·</span>}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function MoveBreak({ move, onClose }: { move: Move; onClose: () => void }) {
  const [n, setN] = useState(0)
  const reward = useReward()
  const rewardRef = useRef(reward)
  rewardRef.current = reward
  const doneRef = useRef(false)
  useEffect(() => {
    if (n >= move.count) {
      if (!doneRef.current) {
        doneRef.current = true
        cue('cheer')
        burst(true)
        speak('You did it! Great moving!')
        rewardRef.current(`move:${move.id}`, move.name)
      }
      return
    }
    if (n === 0) speak(move.hold ? 'Stand tall and still. Ready, go!' : `Ready? ${move.cue}`)
    const t = setTimeout(() => {
      setN((x) => x + 1)
      speak(String(n + 1))
    }, move.beat * 1000 + (n === 0 ? 1200 : 0))
    return () => clearTimeout(t)
  }, [n, move])
  const finished = n >= move.count
  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl bg-white p-6 text-center shadow-card" aria-live="polite">
      <h2 className="text-2xl font-black">{move.name}</h2>
      <Kili size={140} mood={finished ? 'cheer' : 'wave'} className={finished ? '' : 'kili-hop'} />
      <p className="text-7xl font-black tabular-nums" style={{ color: M.accent }}>{finished ? '🎉' : n}</p>
      <p className="font-bold text-ink-soft">{finished ? 'All done!' : `${move.count - n} to go`}</p>
      <KzButton size="lg" tone={finished ? 'primary' : 'secondary'} icon={finished ? <Check aria-hidden /> : <Square aria-hidden />} onClick={onClose}>{finished ? 'Done' : 'Stop'}</KzButton>
    </div>
  )
}

function Moves() {
  const [active, setActive] = useState<Move | null>(null)
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 pt-6 pb-10">
      <KiliSays tone="soft" text="Time for a movement break! Pick one, find a little space, and count along with me." />
      {active ? (
        <MoveBreak key={active.id} move={active} onClose={() => setActive(null)} />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {MOVES.map((m) => (
            <li key={m.id}>
              <button type="button" data-no-announce onClick={() => setActive(m)} className="flex min-h-40 w-full flex-col items-center justify-center gap-2 rounded-3xl border border-line bg-white p-4 text-lg font-black transition hover:-translate-y-0.5 hover:shadow-card">
                <Art3D emoji={m.emoji} size={64} />
                {m.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function FeelingsWorld() {
  return (
    <WorldFrame
      world="feelings"
      tabs={[
        { to: '/feelings', label: 'Feelings', end: true },
        { to: '/feelings/habits', label: 'Habits' },
        { to: '/feelings/move', label: 'Move' },
      ]}
    >
      <Routes>
        <Route index element={<CheckIn />} />
        <Route path="habits" element={<Habits />} />
        <Route path="move" element={<Moves />} />
      </Routes>
    </WorldFrame>
  )
}
