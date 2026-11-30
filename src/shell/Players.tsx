import { ArrowRight, Check } from 'lucide-react'
import { useState } from 'react'
import { useCloud } from '../shared/cloud'
import { addChild, switchChild, useFamily } from '../shared/family'
import { AGE_BANDS } from '../shared/worlds'
import { ProfileForm } from './ProfileForm'
import { Avatar, Card, PageTitle } from './ui'

/** The profile switcher: every child on this device (and in the family account), and adding another one. */
export function PlayersScreen() {
  const fam = useFamily()
  const cloud = useCloud()
  const [adding, setAdding] = useState(false)
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6 sm:pt-10">
      <PageTitle
        eyebrow="Players"
        title="Who is playing?"
        lead={cloud.user ? 'Every child in your family account. Each has their own stars, levels and settings.' : 'Each child has their own stars, levels and settings on this device.'}
      />
      <Card className="mb-6 divide-y divide-line">
        {fam.children.map((c) => {
          const on = c.id === fam.active
          return (
            <button
              key={c.id}
              type="button"
              disabled={on}
              onClick={() => switchChild(c.id)}
              aria-current={on ? 'true' : undefined}
              className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left enabled:hover:bg-black/[0.02]"
            >
              <Avatar name={c.name} colour={c.avatar} size={48} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-lg font-black">{c.name}</span>
                <span className="block text-sm text-ink-soft">{AGE_BANDS.find((b) => b.id === c.ageBand)?.label}</span>
              </span>
              {on ? (
                <span className="inline-flex items-center gap-1 font-bold text-success"><Check size={18} aria-hidden /> Playing now</span>
              ) : (
                <span className="inline-flex items-center gap-1 font-bold text-brand">Switch <ArrowRight size={18} aria-hidden /></span>
              )}
            </button>
          )
        })}
      </Card>
      {adding ? (
        <ProfileForm idPrefix="player" title="Add a player" lead="First name or nickname, age and a badge colour." submitLabel="Add and start playing" onSubmit={(p) => addChild(p)} />
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="inline-flex min-h-16 items-center gap-2 rounded-xl border-2 border-brand px-6 text-lg font-black text-brand hover:bg-brand-soft">
          Add a player
        </button>
      )}
    </div>
  )
}
