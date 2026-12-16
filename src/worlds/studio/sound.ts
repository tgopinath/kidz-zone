/** Studio instruments, synthesised with Web Audio (no sound files): a xylophone and a drum pad. */
let ctx: AudioContext | null = null
let noiseBuf: AudioBuffer | null = null

export function audio(): AudioContext | null {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx ??= new AC()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function noise(a: AudioContext) {
  if (noiseBuf) return noiseBuf
  noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate)
  const d = noiseBuf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return noiseBuf
}

function env(a: AudioContext, peak: number, dur: number, at = a.currentTime) {
  const g = a.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(peak, at + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  g.connect(a.destination)
  return g
}

/** C major, one octave and the top C. */
export const BARS = [
  { note: 'C', freq: 523.25, colour: '#E53935' },
  { note: 'D', freq: 587.33, colour: '#FB8C00' },
  { note: 'E', freq: 659.25, colour: '#FDD835' },
  { note: 'F', freq: 698.46, colour: '#43A047' },
  { note: 'G', freq: 783.99, colour: '#00ACC1' },
  { note: 'A', freq: 880.0, colour: '#1E88E5' },
  { note: 'B', freq: 987.77, colour: '#5E35B1' },
  { note: 'C²', freq: 1046.5, colour: '#D81B60' },
]

export function mallet(freq: number) {
  const a = audio()
  if (!a) return
  const t = a.currentTime
  for (const [mult, vol, dur] of [[1, 0.35, 1.2], [3.98, 0.08, 0.35], [9.2, 0.03, 0.12]] as const) {
    const o = a.createOscillator()
    o.type = 'sine'
    o.frequency.setValueAtTime(freq * mult, t)
    o.connect(env(a, vol, dur, t))
    o.start(t)
    o.stop(t + dur + 0.05)
  }
}

export type Drum = 'big' | 'snare' | 'hihat' | 'clap' | 'tabla' | 'bell'

export const DRUMS: { id: Drum; label: string; colour: string; emoji: string }[] = [
  { id: 'big', label: 'Big drum', colour: '#C62828', emoji: '🥁' },
  { id: 'snare', label: 'Snare', colour: '#EF6C00', emoji: '⚡' },
  { id: 'hihat', label: 'Cymbal', colour: '#F9A825', emoji: '✨' },
  { id: 'clap', label: 'Clap', colour: '#2E7D32', emoji: '👏' },
  { id: 'tabla', label: 'Tabla', colour: '#1565C0', emoji: '🎵' },
  { id: 'bell', label: 'Bell', colour: '#6A1B9A', emoji: '🔔' },
]

export function drum(id: Drum) {
  const a = audio()
  if (!a) return
  const t = a.currentTime
  const osc = (type: OscillatorType, f0: number, f1: number, vol: number, dur: number) => {
    const o = a.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(f0, t)
    o.frequency.exponentialRampToValueAtTime(f1, t + dur)
    o.connect(env(a, vol, dur, t))
    o.start(t)
    o.stop(t + dur + 0.05)
  }
  const hiss = (vol: number, dur: number, hp: number, at = t) => {
    const s = a.createBufferSource()
    s.buffer = noise(a)
    const f = a.createBiquadFilter()
    f.type = 'highpass'
    f.frequency.value = hp
    s.connect(f).connect(env(a, vol, dur, at))
    s.start(at)
    s.stop(at + dur + 0.05)
  }
  switch (id) {
    case 'big':
      osc('sine', 150, 45, 0.9, 0.45)
      break
    case 'snare':
      osc('triangle', 220, 120, 0.3, 0.15)
      hiss(0.35, 0.18, 1500)
      break
    case 'hihat':
      hiss(0.25, 0.08, 7000)
      break
    case 'clap':
      for (const d of [0, 0.012, 0.024]) hiss(0.35, 0.09, 1200, t + d)
      break
    case 'tabla':
      osc('sine', 330, 260, 0.5, 0.5)
      osc('sine', 660, 520, 0.12, 0.25)
      break
    case 'bell':
      osc('sine', 1318, 1310, 0.25, 1.4)
      osc('sine', 2637, 2630, 0.06, 0.8)
      break
  }
}

/** Follow-the-lights songs (public-domain tunes), as indexes into BARS. */
export const SONGS: { id: string; title: string; notes: number[] }[] = [
  { id: 'twinkle', title: 'Twinkle, Twinkle, Little Star', notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
  { id: 'row-boat', title: 'Row, Row, Row Your Boat', notes: [0, 0, 0, 1, 2, 2, 1, 2, 3, 4] },
  { id: 'scale', title: 'Up and down the scale', notes: [0, 1, 2, 3, 4, 5, 6, 7, 7, 6, 5, 4, 3, 2, 1, 0] },
]
