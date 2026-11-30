import { ArrowRight, Check } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { AgeBand } from '../shared/store'
import { AGE_BANDS, AVATAR_COLOURS } from '../shared/worlds'
import { Avatar } from './ui'

export interface ProfileInput {
  name: string
  ageBand: AgeBand
  avatar: string
}

/** A child's profile: first name or nickname, age band and badge colour (no email, no photo). */
export function ProfileForm({
  title,
  lead,
  initialName = '',
  submitLabel = 'Start playing',
  onSubmit,
  footer,
  idPrefix = 'kz',
}: {
  title: string
  lead?: ReactNode
  initialName?: string
  submitLabel?: string
  onSubmit: (p: ProfileInput) => void
  footer?: ReactNode
  idPrefix?: string
}) {
  const [name, setName] = useState(initialName)
  const [age, setAge] = useState<AgeBand>('7-9')
  const [avatar, setAvatar] = useState(AVATAR_COLOURS[0].id)
  const ready = name.trim().length > 0

  return (
    <form
      className="kz-card self-start rounded-2xl border border-line bg-white p-5 shadow-card sm:p-7"
      onSubmit={(e) => {
        e.preventDefault()
        if (!ready) return
        onSubmit({ name: name.trim().slice(0, 20), ageBand: age, avatar })
        setName('')
      }}
    >
      <h2 className="text-2xl font-black">{title}</h2>
      {lead && <p className="mt-1 text-ink-soft">{lead}</p>}

      <label htmlFor={`${idPrefix}-name`} className="mt-6 block font-bold">
        First name or nickname
      </label>
      <input
        id={`${idPrefix}-name`}
        className="k-input mt-2 w-full"
        value={name}
        maxLength={20}
        autoComplete="off"
        spellCheck={false}
        placeholder="For example, Asha"
        onChange={(e) => setName(e.target.value)}
      />

      <fieldset className="mt-6">
        <legend className="font-bold">Age</legend>
        <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Age">
          {AGE_BANDS.map((b) => (
            <button
              key={b.id}
              type="button"
              role="radio"
              aria-checked={age === b.id}
              onClick={() => setAge(b.id)}
              className={`min-h-16 rounded-xl border px-2 font-bold transition ${age === b.id ? 'border-brand bg-brand-soft text-brand' : 'border-line hover:border-ink/30'}`}
            >
              {b.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-soft">Sets where each world starts. Every world still adapts as they play.</p>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="font-bold">Badge colour</legend>
        <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Badge colour">
          {AVATAR_COLOURS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={avatar === c.id}
              aria-label={c.name}
              onClick={() => setAvatar(c.id)}
              className={`relative grid size-12 place-items-center rounded-full ring-offset-2 transition ${avatar === c.id ? 'ring-2 ring-ink' : ''}`}
              style={{ background: c.bg }}
            >
              {avatar === c.id && <Check size={20} color={c.fg} aria-hidden />}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-7 flex items-center gap-3 rounded-xl bg-bg p-3">
        <Avatar name={name || 'K'} colour={avatar} size={48} />
        <div className="min-w-0">
          <p className="truncate font-black">{name.trim() || 'Your name'}</p>
          <p className="text-sm text-ink-soft">{AGE_BANDS.find((b) => b.id === age)!.label}</p>
        </div>
      </div>

      <button type="submit" disabled={!ready} className="mt-6 inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 text-lg font-black text-white transition hover:brightness-110 disabled:opacity-50">
        {submitLabel} <ArrowRight size={20} aria-hidden />
      </button>
      {footer}
    </form>
  )
}
