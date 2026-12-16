/**
 * One multiple-choice game for the newer worlds (Phonics sounds, blending, Tamil letters, Maths steps, the
 * festival quiz): the shared play kit's round flow, picture cards, cheer and end celebration.
 * Rounds come from `make()`, called again on Replay. A right answer cheers and the next round loads by itself;
 * a wrong one says "Try again!" and keeps the round.
 */
import { X } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useRoundFlow } from '../../play/roundFlow'
import { answerMark } from '../../play/testMode'
import { CardGrid, GameComplete, RoundCheer, RoundProgress, SelectionCard, type CardState } from '../../play/ui'
import { say, soundOn } from '../../shared/speech'
import type { WorldId } from '../../shared/store'

export interface QuizOption {
  key: string
  /** a 3D picture */
  emoji?: string
  /** big text instead of a picture (a letter, a number) */
  text?: string
  /** any picture (SVG) */
  picture?: ReactNode
  label?: ReactNode
  ariaLabel?: string
  /** said when the option is tapped (e.g. a Tamil letter's sound) */
  say?: string
}

export interface QuizRound {
  prompt: ReactNode
  /** read aloud when the round starts and when the prompt is tapped */
  say: string
  /** extra picture or tiles above the answers */
  stage?: ReactNode
  options: QuizOption[]
  answer: string
}

export function QuizGame({ world, id, title, make, homeHref, homeLabel = 'Back', onComplete, extraDetail, rate }: { world: WorldId; id: string; title: string; make: () => QuizRound[]; homeHref: string; homeLabel?: string; onComplete?: (stars: number) => void; extraDetail?: ReactNode; rate?: number }) {
  const [rounds, setRounds] = useState(make)
  const [picked, setPicked] = useState<{ key: string; right: boolean } | null>(null)
  const flow = useRoundFlow({
    total: rounds.length,
    record: { world, id, title },
    onAdvance: () => setPicked(null),
    onComplete: (s) => onComplete?.(s.misses === 0 ? 3 : s.misses / Math.max(1, s.wins) <= 0.5 ? 2 : 1),
  })
  const r = rounds[Math.min(flow.round, rounds.length - 1)]
  const spoke = useRef(-1)

  useEffect(() => {
    if (flow.phase === 'done' || spoke.current === flow.round) return
    spoke.current = flow.round
    if (soundOn()) void say(r.say, rate ? { rate } : {})
  }, [flow.round, flow.phase, r, rate])

  if (flow.phase === 'done')
    return (
      <div className="mx-auto max-w-4xl px-4 py-6">
        <GameComplete
          stars={flow.flow.stars()}
          title="You did it!"
          detail={
            <div className="flex flex-col items-center gap-2">
              <p>{title}: {flow.wins} of {rounds.length} right{flow.misses ? `, ${flow.misses} tries` : ' first time'}.</p>
              {extraDetail}
            </div>
          }
          onReplay={() => {
            spoke.current = -1
            setRounds(make())
            setPicked(null)
            flow.flow.replay()
          }}
          homeHref={homeHref}
          homeLabel={homeLabel}
        />
      </div>
    )

  const choose = (o: QuizOption) => {
    if (flow.locked) return
    if (o.say && soundOn()) void say(o.say)
    const right = o.key === r.answer
    setPicked({ key: o.key, right })
    if (right) flow.flow.success()
    else flow.flow.miss()
  }
  const stateOf = (o: QuizOption): CardState => {
    if (!picked) return 'idle'
    if (picked.key === o.key) return picked.right ? 'right' : flow.phase === 'retry' ? 'wrong' : 'idle'
    return picked.right ? 'dim' : 'idle'
  }
  const textual = r.options.every((o) => o.text !== undefined && !o.emoji && !o.picture)

  return (
    <div className="kz-quiz mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-3 pb-10">
      <RoundCheer phase={flow.phase} round={flow.round} />
      <div className="flex items-center gap-3">
        <Link to={homeHref} className="kz-btn kz-btn-secondary kz-btn-md !px-0" aria-label={`Stop and go back: ${homeLabel}`} data-no-announce>
          <X aria-hidden />
        </Link>
        <RoundProgress className="ml-auto" round={flow.round} total={rounds.length} done={flow.phase === 'celebrate' && flow.round + 1 >= rounds.length} />
      </div>
      <h1 className="kz-quiz-prompt cursor-pointer text-center text-3xl leading-tight font-black sm:text-4xl" data-no-announce onClick={() => soundOn() && void say(r.say, rate ? { rate } : {})}>
        {r.prompt}
      </h1>
      {r.stage && <div className="flex justify-center">{r.stage}</div>}
      <CardGrid count={r.options.length}>
        {r.options.map((o) => (
            <SelectionCard
              key={o.key}
              data={answerMark(o.key === r.answer)}
              emoji={o.emoji}
              picture={o.picture ?? (o.text !== undefined ? <span className="leading-none">{o.text}</span> : undefined)}
              label={o.label}
              state={stateOf(o)}
              ariaLabel={o.ariaLabel ?? (typeof o.label === 'string' ? o.label : o.text)}
              onClick={() => choose(o)}
              className={textual || o.text !== undefined ? 'kz-quiz-big' : ''}
            />
        ))}
      </CardGrid>
    </div>
  )
}

