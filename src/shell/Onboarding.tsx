import { ArrowRight, Users } from 'lucide-react'
import { useState } from 'react'
import { signOut, useCloud } from '../shared/cloud'
import { addChildLater, registerPlayingChild, switchChild, useFamily } from '../shared/family'
import { legacyName } from '../shared/import'
import { say } from '../shared/speech'
import { shared } from '../shared/store'
import { AGE_BANDS, WORLDS } from '../shared/worlds'
import { AccountForms, LinkButton, type AccountMode } from './AccountForms'
import { Gate } from './Gate'
import { Logo } from './Layout'
import { ProfileForm } from './ProfileForm'
import { Avatar, WorldIcon } from './ui'

type Step = { at: 'start' } | { at: 'gate'; then: AccountMode } | { at: 'account'; mode: AccountMode }

/**
 * The start screen. "Play on this device" (no account, no email) is the default and easiest path. A grown-up can
 * instead create or sign in to a family account (after a grown-up check), then add one or more children.
 */
export function Onboarding() {
  const cloud = useCloud()
  const fam = useFamily()
  const [step, setStep] = useState<Step>({ at: 'start' })
  const signedIn = !!cloud.user
  const waiting = fam.children.length > 0 && !fam.active // children known (from the account), nobody chosen yet

  const playHere = (p: { name: string; ageBand: (typeof AGE_BANDS)[number]['id']; avatar: string }) => {
    shared.setProfile(p)
    registerPlayingChild(p)
    void say(`Welcome to KidZone, ${p.name}!`)
  }

  let right
  if (signedIn || waiting) right = <Family />
  else if (step.at === 'gate')
    right = (
      <div>
        <Gate title="For grown-ups" lead="For parents and teachers. We save only names, ages and progress." onPass={() => setStep({ at: 'account', mode: step.then })} />
        <div className="mt-2 text-center"><LinkButton onClick={() => setStep({ at: 'start' })}>Back</LinkButton></div>
      </div>
    )
  else if (step.at === 'account') right = <AccountForms initial={step.mode} onBack={() => setStep({ at: 'start' })} />
  else
    right = (
      <div className="flex flex-col gap-4">
        <ProfileForm title="Who is playing?" lead="Play on this device. No account, no email." initialName={legacyName()} onSubmit={playHere} />
        <section aria-labelledby="fam-h" className="kz-card rounded-2xl border border-line bg-white p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-soft text-brand"><Users size={22} aria-hidden /></span>
            <div className="min-w-0">
              <h2 id="fam-h" className="text-xl font-black">Several children or devices?</h2>
              <p className="mt-1 text-ink-soft">A grown-up can make a family account to keep each child’s progress on every device.</p>
            </div>
          </div>
          <button type="button" onClick={() => setStep({ at: 'gate', then: 'create' })} className="mt-4 inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-xl border-2 border-brand px-6 text-lg font-black text-brand hover:bg-brand-soft">
            Create a family account <ArrowRight size={20} aria-hidden />
          </button>
          <div className="mt-1 text-center"><LinkButton onClick={() => setStep({ at: 'gate', then: 'signin' })}>Already have an account? Sign in</LinkButton></div>
        </section>
      </div>
    )

  return (
    <main id="main" className="min-h-dvh bg-white">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-10 px-4 py-6 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-14">
        <section className="min-w-0">
          <Logo />
          <p className="eyebrow mt-10">Twelve worlds, one place</p>
          <h1 className="mt-2 text-4xl leading-[1.1] font-black tracking-tight wrap-anywhere sm:text-5xl max-sm:[html[lang=ta]_&]:text-[1.45rem]">Where shall we play today?</h1>
          <p className="mt-4 max-w-xl text-lg text-ink-soft">
            Words, phonics, reading, maths, stories, puzzles, brain games, art and music, maps of India, real rupee money, festivals and feelings. One profile, one set of stars, and Kili the parrot to guide you.
          </p>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {WORLDS.map((w) => (
              <li key={w.id} className="flex min-w-0 items-center gap-2.5 rounded-xl border border-line px-3 py-2.5">
                <WorldIcon world={w.id} size={16} tile />
                <span className="min-w-0 text-sm font-bold wrap-anywhere">{w.name}</span>
              </li>
            ))}
          </ul>
        </section>
        {/* phones: once a grown-up starts the account steps, they come first */}
        <div className={`min-w-0 self-start wrap-anywhere ${step.at !== 'start' || signedIn || waiting ? 'order-first lg:order-none' : ''}`}>{right}</div>
      </div>
    </main>
  )
}

/** Signed in: choose which child is playing, or add children (first name, age band and badge only). */
function Family() {
  const cloud = useCloud()
  const fam = useFamily()
  const busy = cloud.status === 'syncing' || cloud.status === 'loading'
  return (
    <div className="flex flex-col gap-4">
      {fam.children.length > 0 && (
        <section aria-labelledby="pick-h" className="kz-card rounded-2xl border border-line bg-white p-5 shadow-card sm:p-7">
          <h2 id="pick-h" className="text-2xl font-black">Who is playing?</h2>
          <ul className="mt-4 flex flex-col gap-2">
            {fam.children.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => switchChild(c.id)} className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-line px-3 py-2 text-left hover:border-ink/30">
                  <Avatar name={c.name} colour={c.avatar} size={48} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-lg font-black">{c.name}</span>
                    <span className="block text-sm text-ink-soft">{AGE_BANDS.find((b) => b.id === c.ageBand)?.label}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-brand">Play <ArrowRight size={18} aria-hidden /></span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {busy && !fam.children.length ? (
        <p className="rounded-2xl border border-line p-5 text-ink-soft" role="status">Getting your family ready…</p>
      ) : (
        <ProfileForm
          idPrefix="add"
          title={fam.children.length ? 'Add another child' : 'Add your first child'}
          lead="First name or nickname, age and a badge colour. No email or photo."
          submitLabel="Add child"
          onSubmit={(p) => addChildLater(p)}
        />
      )}
      {cloud.user && (
        <p className="text-sm text-ink-soft">
          Signed in as {cloud.user.email || cloud.user.name}.{' '}
          <button type="button" className="font-bold text-brand underline-offset-4 hover:underline" onClick={() => void signOut()}>Sign out</button>
        </p>
      )}
    </div>
  )
}
