import { useEffect, useState } from 'react'
import { clearMessages, createAccount, googleAvailable, MIN_PASSWORD, sendReset, signInWithEmail, signInWithGoogle, startCloud, useCloud } from '../shared/cloud'

export type AccountMode = 'create' | 'signin' | 'reset'

export const GoogleMark = () => (
  <svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
)

export function Messages() {
  const c = useCloud()
  return (
    <>
      {c.error && <p className="rounded-2xl bg-[#fff4e5] p-3 font-bold text-[#8a5a00]" role="alert">{c.error}</p>}
      {c.notice && <p className="rounded-2xl bg-success-soft p-3 font-bold text-ink" role="status">{c.notice}</p>}
    </>
  )
}

/** Family account for grown-ups: create, sign in (email or Google) and reset the password by email. */
export function AccountForms({ initial = 'create', onBack }: { initial?: AccountMode; onBack?: () => void }) {
  const c = useCloud()
  const [mode, setMode] = useState<AccountMode>(initial)
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const busy = c.status === 'loading' || c.status === 'signing-in' || c.status === 'syncing'
  const google = googleAvailable()
  useEffect(() => {
    void startCloud()
    return () => clearMessages()
  }, [])
  const go = (m: AccountMode) => {
    clearMessages()
    setMode(m)
  }
  const title = mode === 'create' ? 'Create a family account' : mode === 'signin' ? 'Sign in to your family account' : 'Reset the password'
  const submit = mode === 'create' ? 'Create account' : mode === 'signin' ? 'Sign in' : 'Send reset email'
  return (
    <div className="kz-card rounded-2xl border border-line bg-white p-5 shadow-card sm:p-7">
      <p className="eyebrow">For parents and teachers</p>
      <h2 className="mt-1 text-2xl font-black">{title}</h2>
      <p className="mt-1 text-ink-soft">
        {mode === 'reset' ? 'We will email you a link to choose a new password.' : 'Keep every child’s progress on all your devices. We save only names, ages and progress.'}
      </p>

      {google && mode !== 'reset' && (
        <>
          <button type="button" onClick={() => void signInWithGoogle()} disabled={busy} className="mt-5 inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-2xl border-2 border-line bg-white px-4 text-lg font-black whitespace-nowrap hover:border-ink/30 disabled:opacity-60">
            <GoogleMark /> Continue with Google
          </button>
          <p className="my-4 flex items-center gap-3 text-sm font-bold text-ink-soft before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or with email</p>
        </>
      )}

      <form
        className={`flex flex-col gap-4 ${google && mode !== 'reset' ? '' : 'mt-5'}`}
        onSubmit={(e) => {
          e.preventDefault()
          if (mode === 'create') void createAccount(email, pw)
          else if (mode === 'signin') void signInWithEmail(email, pw)
          else void sendReset(email)
        }}
      >
        <div>
          <label htmlFor="acc-email" className="block font-bold">Email</label>
          <input id="acc-email" type="email" required className="k-input mt-2 w-full" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {mode !== 'reset' && (
          <div>
            <label htmlFor="acc-pw" className="block font-bold">Password</label>
            <div className="mt-2 flex gap-2">
              <input id="acc-pw" type={show ? 'text' : 'password'} required minLength={mode === 'create' ? MIN_PASSWORD : undefined} className="k-input w-full min-w-0" autoComplete={mode === 'create' ? 'new-password' : 'current-password'} value={pw} onChange={(e) => setPw(e.target.value)} aria-describedby={mode === 'create' ? 'acc-pw-hint' : undefined} />
              <button type="button" className="min-h-16 shrink-0 rounded-xl border border-line px-4 font-bold hover:border-ink/30" onClick={() => setShow((v) => !v)} aria-pressed={show}>
                {show ? 'Hide' : 'Show'}
              </button>
            </div>
            {mode === 'create' && <p id="acc-pw-hint" className="mt-2 text-sm text-ink-soft">At least {MIN_PASSWORD} characters.</p>}
          </div>
        )}
        <Messages />
        <button type="submit" disabled={busy} className="inline-flex min-h-16 w-full items-center justify-center rounded-xl bg-brand px-6 text-lg font-black text-white hover:brightness-110 disabled:opacity-60">
          {busy ? (c.status === 'syncing' ? 'Getting your family ready…' : 'Please wait…') : submit}
        </button>
      </form>

      <div className="mt-5 flex flex-col items-start gap-1 text-left">
        {mode === 'create' && <LinkButton onClick={() => go('signin')}>Already have an account? Sign in</LinkButton>}
        {mode === 'signin' && (
          <>
            <LinkButton onClick={() => go('reset')}>Forgot the password?</LinkButton>
            <LinkButton onClick={() => go('create')}>New here? Create a family account</LinkButton>
          </>
        )}
        {mode === 'reset' && <LinkButton onClick={() => go('signin')}>Back to sign in</LinkButton>}
        {onBack && <LinkButton onClick={onBack}>Play on this device instead</LinkButton>}
      </div>
      {!google && mode !== 'reset' && <p className="mt-3 text-sm text-ink-soft">Google sign-in is not in the phone app yet. Use email here, or Google on kidz-zone-mu.vercel.app in a browser.</p>}
    </div>
  )
}

export function LinkButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex min-h-16 items-center font-bold text-brand underline-offset-4 hover:underline">
      {children}
    </button>
  )
}
