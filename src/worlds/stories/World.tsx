/**
 * Stories and rhymes, read aloud with the words lighting up as they are read. The web voice reports each word
 * (speechSynthesis boundary events); where a voice does not (the phone apps' native voices), the highlight follows
 * an estimate of the reading speed instead.
 */
import { ArrowLeft, ArrowRight, Check, Clapperboard, Pause, Volume2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { Art3D, GameComplete, KzButton, KzButtonLink } from '../../play/ui'
import { hush, isNativeApp, say, scriptLang, soundOn, voiceFor, voiceRate } from '../../shared/speech'
import { record } from '../../shared/store'
import { worldMeta } from '../../shared/worlds'
import { KiliSays } from '../../shell/Kili'
import { WorldFrame } from '../../shell/WorldFrame'
import { KEYS, useSaved } from '../kit/storage'
import { RHYMES, STORIES, type Rhyme, type Story } from './data'
import { Scene } from './Scene'
import { VIDEOS, type Video } from './videos.generated'
import { splitWords, wordAt } from './words'

const M = worldMeta('stories')

interface StoriesSave {
  read: Record<string, number>
}
const EMPTY: StoriesSave = { read: {} }

/**
 * Read `text`, calling onWord(i) as each word is read and onEnd() at the end. Returns a stop function.
 * Uses boundary events when the voice sends them, otherwise an estimate.
 */
function readAloud(text: string, onWord: (i: number) => void, onEnd: () => void): () => void {
  const words = splitWords(text)
  let stopped = false
  let timer: ReturnType<typeof setTimeout> | null = null
  let gotBoundary = false
  const perWord = (w: string) => (180 + w.replace(/[^\w]/g, '').length * 62 + (/[.,!?"”]$/.test(w) ? 260 : 0)) / voiceRate()
  const estimate = (from: number) => {
    let i = from
    const step = () => {
      if (stopped || gotBoundary) return
      onWord(i)
      const w = words[i]
      i++
      if (i < words.length) timer = setTimeout(step, perWord(w.w))
    }
    step()
  }
  const finish = () => {
    if (stopped) return
    stopped = true
    if (timer) clearTimeout(timer)
    onEnd()
  }
  if (!soundOn()) {
    // no sound: still move the highlight so the child can read along
    estimate(0)
    timer = setTimeout(finish, words.reduce((n, w) => n + perWord(w.w), 400))
    return () => {
      stopped = true
      if (timer) clearTimeout(timer)
    }
  }
  if (!isNativeApp && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      const lang = scriptLang(text) ?? 'en-IN'
      u.lang = lang
      const v = voiceFor(lang)
      if (v) u.voice = v
      u.rate = voiceRate(0.85)
      u.pitch = 1.05
      u.onboundary = (e) => {
        if (e.name && e.name !== 'word') return
        gotBoundary = true
        if (timer) clearTimeout(timer)
        onWord(wordAt(words, e.charIndex))
      }
      u.onend = finish
      u.onerror = finish
      speechSynthesis.speak(u)
      // voices that never send word boundaries: fall back to the estimate
      timer = setTimeout(() => !gotBoundary && estimate(0), 700)
      return () => {
        stopped = true
        if (timer) clearTimeout(timer)
        speechSynthesis.cancel()
      }
    } catch {
      /* fall through */
    }
  }
  estimate(0)
  void say(text, { rate: voiceRate(0.85) }).then(finish)
  return () => {
    stopped = true
    if (timer) clearTimeout(timer)
    hush()
  }
}

function Shelf() {
  const [save] = useSaved<StoriesSave>(KEYS.stories, EMPTY)
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 pb-10">
      <KiliSays tone="soft" text="Pick a story and tap Read to me. Watch the words light up as I read!" />
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STORIES.map((s) => (
          <li key={s.id}>
            <Link to={`/stories/read/${s.id}`} className="kz-card group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white transition hover:-translate-y-1 hover:shadow-card" aria-label={`${s.title}. ${s.from}.${save.read[s.id] ? ' Read before.' : ''}`}>
              <Scene bg={s.pages[0].bg} props={s.pages[0].props} className="!rounded-none" />
              <span className="flex flex-1 flex-col gap-1 p-4">
                <span className="text-xl leading-tight font-black">{s.title}</span>
                <span className="text-sm text-ink-soft">{s.from} · {s.pages.length} pages</span>
                {save.read[s.id] ? <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-bold text-success"><Check size={16} aria-hidden /> Read {save.read[s.id]}×</span> : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Words({ text, at, lang }: { text: string; at: number; lang?: string }) {
  const words = splitWords(text)
  return (
    <p translate="no" className="text-[clamp(1.35rem,2.4vw+0.8rem,2.4rem)] leading-snug font-bold" style={{ fontFamily: lang ? undefined : 'var(--font-reader)' }} lang={lang}>
      {words.map((w, i) => (
        <span key={i}>
          <span
            className={`cursor-pointer rounded-lg px-0.5 transition-colors ${i === at ? 'text-white' : ''}`}
            style={i === at ? { background: M.accent } : undefined}
            data-no-announce
            onClick={() => soundOn() && void say(w.w.replace(/[^\p{L}\p{M}'’-]/gu, ''))}
          >
            {w.w}
          </span>{' '}
        </span>
      ))}
    </p>
  )
}

function Reader() {
  const { id } = useParams()
  const story = STORIES.find((s) => s.id === id)
  if (!story) return <p className="p-6">That story could not be found. <Link to="/stories" className="font-bold text-brand">All stories</Link></p>
  return <StoryReader key={story.id} story={story} />
}

function StoryReader({ story }: { story: Story }) {
  const [page, setPage] = useState(0)
  const [word, setWord] = useState(-1)
  const [reading, setReading] = useState(false)
  const [done, setDone] = useState(false)
  const stop = useRef<(() => void) | null>(null)
  const auto = useRef(false)
  const [, update] = useSaved<StoriesSave>(KEYS.stories, EMPTY)
  const nav = useNavigate()
  const p = story.pages[page]
  const last = page === story.pages.length - 1

  const finish = useCallback(() => {
    setDone(true)
    update((v) => ({ read: { ...v.read, [story.id]: (v.read[story.id] ?? 0) + 1 } }))
    record('stories', { id: `story:${story.id}`, title: story.title, stars: 3, xp: 20 })
  }, [story, update])

  const read = useCallback(
    (n: number) => {
      stop.current?.()
      setWord(0)
      setReading(true)
      stop.current = readAloud(
        story.pages[n].text,
        setWord,
        () => {
          setReading(false)
          setWord(-1)
          if (!auto.current) return
          setTimeout(() => {
            if (!auto.current) return
            if (n + 1 < story.pages.length) {
              setPage(n + 1)
              read(n + 1)
            } else {
              auto.current = false
              finish()
            }
          }, 900)
        },
      )
    },
    [story, finish],
  )
  useEffect(() => () => stop.current?.(), [])

  const go = (n: number) => {
    auto.current = false
    stop.current?.()
    setReading(false)
    setWord(-1)
    if (n >= story.pages.length) finish()
    else setPage(Math.max(0, n))
  }

  if (done)
    return (
      <div className="mx-auto max-w-4xl px-4 py-6">
        <GameComplete
          stars={3}
          title="The end!"
          detail={<p>You finished “{story.title}”.</p>}
          onReplay={() => {
            setDone(false)
            setPage(0)
          }}
          onHome={() => nav('/stories')}
          homeLabel="More stories"
        />
      </div>
    )

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-3 pb-10">
      <div className="flex items-center gap-3">
        <Link to="/stories" className="kz-btn kz-btn-secondary kz-btn-md !px-0" aria-label="Close the story" data-no-announce><X aria-hidden /></Link>
        <h1 className="min-w-0 flex-1 truncate text-xl font-black sm:text-2xl">{story.title}</h1>
        <span className="shrink-0 font-black text-ink-soft">{page + 1}/{story.pages.length}</span>
      </div>
      <Scene bg={p.bg} props={p.props} label={`Picture for page ${page + 1}`} className="max-h-[42dvh] [aspect-ratio:16/9] sm:[aspect-ratio:16/8]" />
      <Words text={p.text} at={word} />
      <div className="flex flex-wrap items-center justify-center gap-3">
        <KzButton tone="secondary" size="lg" onClick={() => go(page - 1)} disabled={page === 0} icon={<ArrowLeft aria-hidden />} label="Previous page" />
        {reading ? (
          <KzButton size="lg" icon={<Pause aria-hidden />} onClick={() => { auto.current = false; stop.current?.(); setReading(false); setWord(-1) }}>Stop</KzButton>
        ) : (
          <KzButton size="lg" icon={<Volume2 aria-hidden />} onClick={() => { auto.current = true; read(page) }}>Read to me</KzButton>
        )}
        <KzButton tone={last ? 'success' : 'secondary'} size="lg" onClick={() => go(page + 1)} icon={<ArrowRight aria-hidden />} label={last ? 'Finish the story' : 'Next page'} />
      </div>
    </div>
  )
}

function RhymeList() {
  const [save] = useSaved<StoriesSave>(KEYS.stories, EMPTY)
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 pb-10">
      <KiliSays tone="soft" text="Rhymes to say and sing along. Tap one and I will read it with you." />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {RHYMES.map((r) => (
          <li key={r.id}>
            <Link to={`/stories/rhyme/${r.id}`} className="kz-card flex min-h-24 items-center gap-4 rounded-3xl border border-line bg-white p-4 transition hover:shadow-card" aria-label={`${r.title}. ${r.source}`}>
              <Art3D emoji={r.emoji} size={60} />
              <span className="min-w-0 flex-1">
                <span className="block text-lg leading-tight font-black">{r.title}</span>
                <span className="block text-sm text-ink-soft">{r.source}</span>
              </span>
              {save.read[`rhyme:${r.id}`] ? <Check className="text-success" aria-label="Read before" /> : null}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function RhymeReader() {
  const { id } = useParams()
  const rhyme = RHYMES.find((r) => r.id === id)
  if (!rhyme) return <p className="p-6">That rhyme could not be found. <Link to="/stories/rhymes" className="font-bold text-brand">All rhymes</Link></p>
  return <RhymeView key={rhyme.id} rhyme={rhyme} />
}

function RhymeView({ rhyme }: { rhyme: Rhyme }) {
  const [line, setLine] = useState(-1)
  const [word, setWord] = useState(-1)
  const stop = useRef<(() => void) | null>(null)
  const [, update] = useSaved<StoriesSave>(KEYS.stories, EMPTY)
  const tamil = !!scriptLang(rhyme.lines.join(' '))
  const play = (n: number) => {
    stop.current?.()
    if (n >= rhyme.lines.length) {
      setLine(-1)
      setWord(-1)
      update((v) => ({ read: { ...v.read, [`rhyme:${rhyme.id}`]: (v.read[`rhyme:${rhyme.id}`] ?? 0) + 1 } }))
      record('stories', { id: `rhyme:${rhyme.id}`, title: rhyme.title, stars: 3, xp: 10 })
      return
    }
    setLine(n)
    stop.current = readAloud(rhyme.lines[n], setWord, () => setTimeout(() => play(n + 1), 250))
  }
  useEffect(() => () => stop.current?.(), [])
  const playing = line >= 0
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5 px-4 pt-3 pb-10">
      <div className="flex items-center gap-3">
        <Link to="/stories/rhymes" className="kz-btn kz-btn-secondary kz-btn-md !px-0" aria-label="Close the rhyme" data-no-announce><X aria-hidden /></Link>
        <h1 className="min-w-0 flex-1 text-2xl font-black">{rhyme.title}</h1>
        <Art3D emoji={rhyme.emoji} size={64} />
      </div>
      <ol className="flex flex-col gap-1 rounded-3xl bg-white p-5 shadow-card">
        {rhyme.lines.map((l, i) => (
          <li key={i} className={`rounded-2xl px-2 transition ${i === line ? 'bg-[var(--kz-soft)]' : ''}`}>
            <Words text={l} at={i === line ? word : -1} lang={tamil ? 'ta' : undefined} />
            {rhyme.meaning && <p className="pb-1 text-ink-soft italic">{rhyme.meaning[i]}</p>}
          </li>
        ))}
      </ol>
      <div className="flex justify-center">
        {playing ? (
          <KzButton size="xl" icon={<Pause aria-hidden />} onClick={() => { stop.current?.(); setLine(-1); setWord(-1) }}>Stop</KzButton>
        ) : (
          <KzButton size="xl" icon={<Volume2 aria-hidden />} onClick={() => play(0)}>Read to me</KzButton>
        )}
      </div>
      <p className="text-center text-sm text-ink-soft">{rhyme.source}</p>
    </div>
  )
}

const mmss = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`

/** KidZone's own short cartoons (rendered by tools/render-videos.mjs; no outside videos, no ads). */
function VideoList() {
  const [save] = useSaved<StoriesSave>(KEYS.stories, EMPTY)
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 pb-10">
      <KiliSays tone="soft" text="Short cartoons made just for KidZone. Count, sing and watch along!" />
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {VIDEOS.map((v) => (
          <li key={v.id}>
            <Link to={`/stories/video/${v.id}`} className="kz-card group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white transition hover:-translate-y-1 hover:shadow-card" aria-label={`${v.title}. ${v.kind} video, ${v.seconds} seconds.${save.read[`video:${v.id}`] ? ' Watched before.' : ''}`}>
              <span className="relative block aspect-video w-full overflow-hidden bg-[var(--kz-soft)]">
                <img src={v.poster} alt="" loading="lazy" className="h-full w-full object-cover" />
                <span className="absolute right-2 bottom-2 rounded-full bg-black/70 px-2 py-0.5 text-sm font-bold text-white">{mmss(v.seconds)}</span>
              </span>
              <span className="flex flex-1 flex-col gap-1 p-4">
                <span className="text-xl leading-tight font-black">{v.title}</span>
                <span className="text-sm text-ink-soft">{v.blurb}</span>
                {save.read[`video:${v.id}`] ? <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-bold text-success"><Check size={16} aria-hidden /> Watched {save.read[`video:${v.id}`]}×</span> : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-center text-sm text-ink-soft">Every cartoon here is drawn, written and scored for KidZone.</p>
    </div>
  )
}

function VideoPage() {
  const { id } = useParams()
  const video = VIDEOS.find((v) => v.id === id)
  if (!video) return <p className="p-6">That video could not be found. <Link to="/stories/videos" className="font-bold text-brand">All videos</Link></p>
  return <VideoView key={video.id} video={video} />
}

function VideoView({ video }: { video: Video }) {
  const [, update] = useSaved<StoriesSave>(KEYS.stories, EMPTY)
  const counted = useRef(false)
  const i = VIDEOS.findIndex((v) => v.id === video.id)
  const next = VIDEOS[(i + 1) % VIDEOS.length]
  useEffect(() => hush(), [])
  const ended = () => {
    if (counted.current) return
    counted.current = true
    update((v) => ({ read: { ...v.read, [`video:${video.id}`]: (v.read[`video:${video.id}`] ?? 0) + 1 } }))
    record('stories', { id: `video:${video.id}`, title: video.title, stars: 3, xp: 10 })
  }
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4 px-4 pt-3 pb-10">
      <div className="flex items-center gap-3">
        <Link to="/stories/videos" className="kz-btn kz-btn-secondary kz-btn-md !px-0" aria-label="Close the video" data-no-announce><X aria-hidden /></Link>
        <h1 className="min-w-0 flex-1 truncate text-xl font-black sm:text-2xl">{video.title}</h1>
      </div>
      <video
        className="aspect-video w-full rounded-[1.6rem] bg-black shadow-card"
        src={video.src}
        poster={video.poster}
        controls
        playsInline
        preload="metadata"
        controlsList="nodownload noremoteplayback"
        disablePictureInPicture
        onEnded={ended}
        aria-label={`${video.title}, a ${video.seconds} second cartoon`}
      />
      <details className="rounded-3xl bg-white p-4 shadow-card">
        <summary className="cursor-pointer text-lg font-black">Words in this video</summary>
        <ul className="mt-2 flex flex-col gap-1 text-lg">
          {video.words.map((w, k) => <li key={k}>{w}</li>)}
        </ul>
      </details>
      <div className="flex justify-center">
        <KzButtonLink to={`/stories/video/${next.id}`} tone="primary" icon={<Clapperboard aria-hidden />} label={`Next video: ${next.title}`}>Next video</KzButtonLink>
      </div>
    </div>
  )
}

export default function StoriesWorld() {
  return (
    <WorldFrame
      world="stories"
      tabs={[
        { to: '/stories', label: 'Stories', end: true },
        { to: '/stories/rhymes', label: 'Rhymes' },
        { to: '/stories/videos', label: 'Videos' },
      ]}
    >
      <Routes>
        <Route index element={<Shelf />} />
        <Route path="read/:id" element={<Reader />} />
        <Route path="rhymes" element={<RhymeList />} />
        <Route path="rhyme/:id" element={<RhymeReader />} />
        <Route path="videos" element={<VideoList />} />
        <Route path="video/:id" element={<VideoPage />} />
      </Routes>
    </WorldFrame>
  )
}
