/**
 * Studio: a drawing canvas (colours, brush sizes, eraser, picture stamps, undo) whose pictures are saved to the
 * playing child's profile on this device, and music: a xylophone with follow-the-lights songs and a drum pad.
 * Drawings stay on the device (they are too big for the family account copy); each child has their own.
 */
import { Brush, Eraser, Save, Trash2, Undo2, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { burst, cue } from '../../play/feedback'
import { art3dUrl } from '../../play/art'
import { Art3D, KzButton } from '../../play/ui'
import { getFamily } from '../../shared/family'
import { record, shared, useShared } from '../../shared/store'
import { worldMeta } from '../../shared/worlds'
import { KiliSays } from '../../shell/Kili'
import { WorldFrame } from '../../shell/WorldFrame'
import { KEYS, useSaved } from '../kit/storage'
import { BARS, drum, DRUMS, mallet, SONGS } from './sound'

const M = worldMeta('studio')
const COLOURS = ['#1F2433', '#E53935', '#FB8C00', '#FDD835', '#43A047', '#00ACC1', '#1E88E5', '#8E24AA', '#D81B60', '#8D6E63', '#FFFFFF']
const SIZES = [6, 14, 28]
const STAMPS = ['⭐', '🌸', '🦋', '🐘', '🌞', '🌈', '🐟', '🪁', '🦚', '❤️']
const MAX_SAVED = 12

interface Drawing {
  at: number
  src: string
}
interface StudioSave {
  songs: Record<string, number>
}
const EMPTY: StudioSave = { songs: {} }

/** Each child's drawings live under their own key on this device. */
export function drawingsKey(): string {
  const p = shared.get().profile
  return `kz-drawings:${getFamily().active ?? `p${p?.createdAt ?? 0}`}`
}
function loadDrawings(): Drawing[] {
  try {
    return JSON.parse(localStorage.getItem(drawingsKey()) ?? '[]') as Drawing[]
  } catch {
    return []
  }
}

const imgCache = new Map<string, HTMLImageElement>()
function stampImage(e: string): HTMLImageElement | null {
  const url = art3dUrl(e)
  if (!url) return null
  let img = imgCache.get(url)
  if (!img) {
    img = new Image()
    img.src = url
    imgCache.set(url, img)
  }
  return img
}

function Draw() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [colour, setColour] = useState(COLOURS[1])
  const [size, setSize] = useState(SIZES[1])
  const [tool, setTool] = useState<'brush' | 'eraser' | 'stamp'>('brush')
  const [stamp, setStamp] = useState(STAMPS[0])
  const [saved, setSaved] = useState<Drawing[]>(loadDrawings)
  const [msg, setMsg] = useState('')
  const history = useRef<ImageData[]>([])
  const last = useRef<{ x: number; y: number } | null>(null)
  const dims = useRef({ w: 0, h: 0, dpr: 1 })

  useEffect(() => STAMPS.forEach(stampImage), [])

  // size the canvas once to its box (keeps the picture on later resizes by redrawing it)
  useEffect(() => {
    const c = canvas.current!
    const b = box.current!
    const fit = () => {
      const w = b.clientWidth
      const h = Math.max(260, Math.min(w * 0.7, window.innerHeight - 330))
      if (Math.abs(w - dims.current.w) < 2 && Math.abs(h - dims.current.h) < 2) return
      const old = dims.current.w ? c.toDataURL() : null
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      dims.current = { w, h, dpr }
      c.width = w * dpr
      c.height = h * dpr
      c.style.height = `${h}px`
      const x = c.getContext('2d')!
      x.setTransform(dpr, 0, 0, dpr, 0, 0)
      x.fillStyle = '#fff'
      x.fillRect(0, 0, w, h)
      if (old) {
        const im = new Image()
        im.onload = () => x.drawImage(im, 0, 0, w, h)
        im.src = old
      }
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(b)
    return () => ro.disconnect()
  }, [])

  const ctx = () => canvas.current!.getContext('2d')!
  const snapshot = () => {
    const c = canvas.current!
    history.current.push(ctx().getImageData(0, 0, c.width, c.height))
    if (history.current.length > 20) history.current.shift()
  }
  const at = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const stroke = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const x = ctx()
    x.strokeStyle = tool === 'eraser' ? '#fff' : colour
    x.lineWidth = tool === 'eraser' ? size * 2 : size
    x.lineCap = 'round'
    x.lineJoin = 'round'
    x.beginPath()
    x.moveTo(a.x, a.y)
    x.lineTo(b.x, b.y)
    x.stroke()
  }
  const putStamp = (p: { x: number; y: number }) => {
    const x = ctx()
    const s = size * 4 + 24
    const img = stampImage(stamp)
    if (img?.complete && img.naturalWidth) x.drawImage(img, p.x - s / 2, p.y - s / 2, s, s)
    else {
      x.font = `${s}px "BT Emoji", "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`
      x.textAlign = 'center'
      x.textBaseline = 'middle'
      x.fillText(stamp, p.x, p.y)
    }
    cue('select')
  }

  const clear = () => {
    snapshot()
    const { w, h } = dims.current
    ctx().fillStyle = '#fff'
    ctx().fillRect(0, 0, w, h)
  }
  const undo = () => {
    const prev = history.current.pop()
    if (prev) ctx().putImageData(prev, 0, 0)
  }
  const save = () => {
    const c = canvas.current!
    const scale = Math.min(1, 640 / c.width)
    const t = document.createElement('canvas')
    t.width = Math.round(c.width * scale)
    t.height = Math.round(c.height * scale)
    t.getContext('2d')!.drawImage(c, 0, 0, t.width, t.height)
    const next = [{ at: Date.now(), src: t.toDataURL('image/jpeg', 0.72) }, ...saved].slice(0, MAX_SAVED)
    try {
      localStorage.setItem(drawingsKey(), JSON.stringify(next))
      setSaved(next)
      setMsg('Saved to your pictures!')
      cue('success')
      burst(false)
      record('studio', { id: 'draw', title: 'Drew a picture', stars: 3, xp: 15 })
    } catch {
      setMsg('No room to save. Delete an old picture first.')
    }
    setTimeout(() => setMsg(''), 3000)
  }
  const remove = (at: number) => {
    const next = saved.filter((d) => d.at !== at)
    localStorage.setItem(drawingsKey(), JSON.stringify(next))
    setSaved(next)
  }

  const swatch = 'grid size-16 shrink-0 place-items-center rounded-full border-4 transition'
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pt-4 pb-10">
      <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Colour">
        {COLOURS.map((c) => (
          <button key={c} type="button" role="radio" aria-checked={tool !== 'eraser' && colour === c} aria-label={`Colour ${c === '#FFFFFF' ? 'white' : c}`} className={swatch} style={{ background: c, borderColor: tool !== 'eraser' && colour === c ? M.accent : '#e2e3e8', boxShadow: tool !== 'eraser' && colour === c ? `0 0 0 3px #fff inset` : undefined }} onClick={() => { setColour(c); if (tool === 'eraser') setTool('brush') }} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-2" role="radiogroup" aria-label="Tool">
          {([['brush', <Brush key="b" aria-hidden />, 'Brush'], ['eraser', <Eraser key="e" aria-hidden />, 'Eraser']] as const).map(([id, icon, label]) => (
            <button key={id} type="button" role="radio" aria-checked={tool === id} aria-label={label} onClick={() => setTool(id)} className={`${swatch} ${tool === id ? 'text-white' : 'bg-white'}`} style={{ borderColor: tool === id ? M.accent : '#e2e3e8', background: tool === id ? M.accent : undefined }}>
              {icon}
            </button>
          ))}
        </div>
        <div className="flex gap-2" role="radiogroup" aria-label="Brush size">
          {SIZES.map((s) => (
            <button key={s} type="button" role="radio" aria-checked={size === s} aria-label={`Size ${s}`} onClick={() => setSize(s)} className={`${swatch} bg-white`} style={{ borderColor: size === s ? M.accent : '#e2e3e8' }}>
              <span className="rounded-full" style={{ width: s, height: s, background: tool === 'eraser' ? '#999' : colour === '#FFFFFF' ? '#ccc' : colour }} />
            </button>
          ))}
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <KzButton tone="secondary" size="md" icon={<Undo2 aria-hidden />} onClick={undo} label="Undo" />
          <KzButton tone="secondary" size="md" icon={<Trash2 aria-hidden />} onClick={clear} label="Start again" />
          <KzButton size="md" icon={<Save aria-hidden />} onClick={save}>Save</KzButton>
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1" role="radiogroup" aria-label="Stamps">
        {STAMPS.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={tool === 'stamp' && stamp === s} aria-label={`Stamp ${s}`} onClick={() => { setStamp(s); setTool('stamp') }} className={`${swatch} bg-white`} style={{ borderColor: tool === 'stamp' && stamp === s ? M.accent : '#e2e3e8' }}>
            <Art3D emoji={s} size={40} />
          </button>
        ))}
      </div>
      <div ref={box} className="w-full" data-board>
        <canvas
          ref={canvas}
          className="block w-full touch-none rounded-3xl bg-white shadow-card"
          style={{ cursor: tool === 'stamp' ? 'copy' : 'crosshair', boxShadow: `inset 0 0 0 3px ${M.soft}` }}
          role="img"
          aria-label="Drawing canvas"
          onPointerDown={(e) => {
            snapshot()
            const p = at(e)
            if (tool === 'stamp') return putStamp(p)
            e.currentTarget.setPointerCapture(e.pointerId)
            last.current = p
            stroke(p, { x: p.x + 0.1, y: p.y + 0.1 })
          }}
          onPointerMove={(e) => {
            if (!last.current) return
            const p = at(e)
            stroke(last.current, p)
            last.current = p
          }}
          onPointerUp={() => (last.current = null)}
          onPointerCancel={() => (last.current = null)}
        />
      </div>
      {msg && <p className="text-center text-lg font-black" style={{ color: M.accent }} role="status">{msg}</p>}
      {saved.length > 0 && (
        <section aria-labelledby="st-saved">
          <h2 id="st-saved" className="mb-2 text-xl font-black">My pictures</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {saved.map((d) => (
              <li key={d.at} className="relative">
                <img src={d.src} alt={`Picture from ${new Date(d.at).toLocaleDateString('en-IN')}`} className="w-full rounded-2xl border border-line bg-white" />
                <button type="button" onClick={() => remove(d.at)} className="absolute top-1 right-1 grid size-16 place-items-center rounded-full bg-white/90 text-danger shadow" aria-label="Delete this picture">
                  <Trash2 size={20} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function SoundOff() {
  const { settings } = useShared()
  if (settings.sound) return null
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-accent-soft p-4 font-bold">
      Sound is off in Settings, so the instruments are quiet.
      <KzButton size="md" icon={<Volume2 aria-hidden />} onClick={() => shared.updateSettings({ sound: true })}>Turn sound on</KzButton>
    </div>
  )
}

function Music() {
  const { settings } = useShared()
  const [song, setSong] = useState<string | null>(null)
  const [step, setStep] = useState(0)
  const [save, update] = useSaved<StudioSave>(KEYS.studio, EMPTY)
  const [lit, setLit] = useState<number | null>(null)
  const s = SONGS.find((x) => x.id === song)
  const want = s ? s.notes[step] : null

  const hit = (i: number) => {
    if (settings.sound) mallet(BARS[i].freq)
    setLit(i)
    setTimeout(() => setLit((v) => (v === i ? null : v)), 180)
    if (!s) return
    if (i !== want) return
    if (step + 1 >= s.notes.length) {
      setSong(null)
      setStep(0)
      burst(true)
      update((v) => ({ songs: { ...v.songs, [s.id]: (v.songs[s.id] ?? 0) + 1 } }))
      record('studio', { id: `song:${s.id}`, title: `Played ${s.title}`, stars: 3, xp: 15 })
    } else setStep(step + 1)
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 pt-4 pb-10">
      <SoundOff />
      <KiliSays tone="soft" text={s ? `Play ${s.title}: tap the bar that lights up!` : 'Tap the bars to play notes, or pick a song and follow the lights.'} />
      <div className="flex flex-wrap gap-2">
        {SONGS.map((x) => (
          <KzButton key={x.id} size="md" tone={song === x.id ? 'primary' : 'secondary'} className="max-w-full !whitespace-normal" onClick={() => { setSong(song === x.id ? null : x.id); setStep(0) }}>
            {x.title}{save.songs[x.id] ? ' ✓' : ''}
          </KzButton>
        ))}
      </div>
      {s && <p className="text-lg font-black" aria-live="polite">Note {step + 1} of {s.notes.length}</p>}
      <div className="kz-xylo rounded-3xl bg-[#6D4C41] shadow-card" role="group" aria-label="Xylophone">
        {BARS.map((b, i) => (
          <button
            key={b.note}
            type="button"
            data-no-announce
            onPointerDown={(e) => { e.preventDefault(); hit(i) }}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && hit(i)}
            aria-label={`Note ${b.note}`}
            className="kz-xbar rounded-xl text-xl font-black text-white transition-transform"
            style={{
              ['--h' as string]: `${100 - i * 6}%`,
              ['--w' as string]: `${100 - i * 5}%`,
              background: b.colour,
              transform: lit === i ? 'scale(0.96)' : undefined,
              boxShadow: want === i ? '0 0 0 6px #fff, 0 0 24px 8px #fff' : 'inset 0 -6px 0 rgb(0 0 0 / 0.2)',
            }}
          >
            {b.note}
          </button>
        ))}
      </div>
      <h2 className="text-xl font-black">Drum pad</h2>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6" role="group" aria-label="Drum pad">
        {DRUMS.map((d) => (
          <button
            key={d.id}
            type="button"
            data-no-announce
            onPointerDown={(e) => { e.preventDefault(); if (settings.sound) drum(d.id) }}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && settings.sound && drum(d.id)}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-3xl text-lg font-black text-white shadow-card active:scale-95"
            style={{ background: d.colour }}
            aria-label={d.label}
          >
            <Art3D emoji={d.emoji} size={44} />
            {d.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function StudioWorld() {
  return (
    <WorldFrame
      world="studio"
      tabs={[
        { to: '/studio', label: 'Draw', end: true },
        { to: '/studio/music', label: 'Music' },
      ]}
    >
      <Routes>
        <Route index element={<Draw />} />
        <Route path="music" element={<Music />} />
      </Routes>
    </WorldFrame>
  )
}
