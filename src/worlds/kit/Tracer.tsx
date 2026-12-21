/**
 * Trace a letter with a finger (or mouse): the letter is drawn big and pale, the child paints over it. After each
 * stroke the app checks how much of the letter is covered; at half or more it cheers, gives 1–3 stars and moves on
 * to the next letter by itself. Works for English and Tamil letters.
 */
import { Eraser } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { burst, cue } from '../../play/feedback'
import { exposeAnswer } from '../../play/testMode'
import { KzButton, RoundCheer } from '../../play/ui'

export const TRACE_PASS = 0.5

/** Share of guide points that are covered (pure, unit-tested). Masks are 0/1 per sample point. */
export function coverage(guide: ArrayLike<number>, drawn: ArrayLike<number>): number {
  let total = 0
  let hit = 0
  for (let i = 0; i < guide.length; i++) {
    if (!guide[i]) continue
    total++
    if (drawn[i]) hit++
  }
  return total ? hit / total : 0
}

export const traceStars = (c: number) => (c >= 0.8 ? 3 : c >= 0.65 ? 2 : c >= TRACE_PASS ? 1 : 0)

const STEP = 6

export function Tracer({ glyph, font, colour, onDone }: { glyph: string; font: string; colour: string; onDone: (stars: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null)
  const guideRef = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState(320)
  const [phase, setPhase] = useState<'play' | 'celebrate'>('play')
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const mask = useRef<Uint8Array>(new Uint8Array())
  const done = useRef(false)

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const fit = () => setSize(Math.max(220, Math.min(520, el.clientWidth, window.innerHeight - 330)))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // draw the pale letter and remember which sample points are inside it
  useEffect(() => {
    done.current = false
    setPhase('play')
    const g = guideRef.current
    const d = drawRef.current
    if (!g || !d) return
    const dpr = window.devicePixelRatio || 1
    for (const c of [g, d]) {
      c.width = size * dpr
      c.height = size * dpr
      c.style.width = `${size}px`
      c.style.height = `${size}px`
      c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const paint = () => {
      const gx = g.getContext('2d')!
      gx.clearRect(0, 0, size, size)
      gx.fillStyle = '#E4E1D8'
      gx.textAlign = 'center'
      gx.textBaseline = 'middle'
      gx.font = `900 ${Math.round(size * 0.72)}px "BT Emoji", ${font}`
      gx.fillText(glyph, size / 2, size * 0.54)
      const img = gx.getImageData(0, 0, size * dpr, size * dpr).data
      const n = Math.floor(size / STEP)
      const m = new Uint8Array(n * n)
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const px = Math.floor((x * STEP + STEP / 2) * dpr)
          const py = Math.floor((y * STEP + STEP / 2) * dpr)
          m[y * n + x] = img[(py * size * dpr + px) * 4 + 3] > 100 ? 1 : 0
        }
      mask.current = m
      d.getContext('2d')!.clearRect(0, 0, size, size)
    }
    paint()
    void document.fonts?.ready.then(paint)
  }, [glyph, font, size])

  const check = useCallback(() => {
    if (done.current) return
    const d = drawRef.current
    if (!d) return
    const dpr = window.devicePixelRatio || 1
    const img = d.getContext('2d')!.getImageData(0, 0, size * dpr, size * dpr).data
    const n = Math.floor(size / STEP)
    const drawn = new Uint8Array(n * n)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const px = Math.floor((x * STEP + STEP / 2) * dpr)
        const py = Math.floor((y * STEP + STEP / 2) * dpr)
        drawn[y * n + x] = img[(py * size * dpr + px) * 4 + 3] > 30 ? 1 : 0
      }
    const c = coverage(mask.current, drawn)
    const stars = traceStars(c)
    if (stars > 0) {
      done.current = true
      setPhase('celebrate')
      cue('success')
      burst(false)
      setTimeout(() => onDone(stars), 1500)
    }
  }, [size, onDone])

  // test mode: paint the whole letter
  useEffect(
    () =>
      exposeAnswer(() => {
        const d = drawRef.current
        if (!d) return
        const x = d.getContext('2d')!
        x.fillStyle = colour
        x.textAlign = 'center'
        x.textBaseline = 'middle'
        x.font = `900 ${Math.round(size * 0.72)}px "BT Emoji", ${font}`
        x.fillText(glyph, size / 2, size * 0.54)
        check()
      }),
    [glyph, font, size, colour, check],
  )

  const pos = (e: React.PointerEvent) => {
    const r = drawRef.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const line = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const x = drawRef.current!.getContext('2d')!
    x.strokeStyle = colour
    x.lineWidth = size * 0.1
    x.lineCap = 'round'
    x.lineJoin = 'round'
    x.beginPath()
    x.moveTo(a.x, a.y)
    x.lineTo(b.x, b.y)
    x.stroke()
  }

  return (
    <div ref={wrap} className="flex w-full flex-col items-center gap-4">
      <RoundCheer phase={phase} round={glyph.charCodeAt(0)} />
      <div className="relative rounded-[2rem] bg-white shadow-card" style={{ width: size, height: size, boxShadow: `inset 0 0 0 4px ${colour}33` }} data-board>
        <canvas ref={guideRef} className="absolute inset-0" aria-hidden />
        <canvas
          ref={drawRef}
          className="absolute inset-0 touch-none"
          role="img"
          aria-label={`Trace the letter ${glyph} with your finger`}
          onPointerDown={(e) => {
            if (done.current) return
            e.currentTarget.setPointerCapture(e.pointerId)
            drawing.current = true
            const p = pos(e)
            last.current = p
            line(p, { x: p.x + 0.1, y: p.y + 0.1 })
          }}
          onPointerMove={(e) => {
            if (!drawing.current || !last.current) return
            const p = pos(e)
            line(last.current, p)
            last.current = p
          }}
          onPointerUp={() => {
            drawing.current = false
            last.current = null
            check()
          }}
          onPointerCancel={() => {
            drawing.current = false
            last.current = null
          }}
        />
      </div>
      <KzButton
        tone="secondary"
        size="md"
        icon={<Eraser aria-hidden />}
        onClick={() => {
          const d = drawRef.current
          if (d && !done.current) d.getContext('2d')!.clearRect(0, 0, size, size)
        }}
      >
        Clear
      </KzButton>
    </div>
  )
}
