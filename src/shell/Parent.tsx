import { RotateCcw } from 'lucide-react'
import { Gate, isUnlocked } from './Gate'
import { lazy, Suspense, useEffect, useMemo, useState, type ComponentType } from 'react'
import { changePassword, deleteAccount, MIN_PASSWORD, signOut, startCloud, syncNow, useCloud } from '../shared/cloud'
import { useFamily } from '../shared/family'
import { AccountForms, Messages } from './AccountForms'
import { KzButton } from '../play/ui'
import { NavLink, Route, Routes } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { dailyCounts, shared, streak, totals, useShared, WORLD_IDS, type WorldId } from '../shared/store'
import { worldMeta, WORLDS } from '../shared/worlds'
import { Card, Eyebrow, Loading, PageTitle, WorldIcon } from './ui'

// Each world's own detailed dashboard, reused from the original apps (loaded only when opened).
const PANELS: { id: WorldId; label: string; load: () => Promise<{ default: ComponentType }> }[] = [
  { id: 'words', label: 'Words', load: () => import('../worlds/words/ParentPanel') },
  { id: 'puzzles', label: 'Puzzles', load: () => import('../worlds/puzzles/ParentPanel') },
  { id: 'brain', label: 'Brain Gym', load: () => import('../worlds/brain/ParentPanel') },
  { id: 'maps', label: 'Maps', load: () => import('../worlds/maps/ParentPanel') },
]
const LAZY = Object.fromEntries(PANELS.map((p) => [p.id, lazy(p.load)])) as Record<string, ComponentType>

function Overview() {
  const s = useShared()
  const rows = useMemo(() => dailyCounts(s, 14), [s])
  const t = totals(s)
  const activeDays = new Set(s.log.map((a) => a.day)).size
  return (
    <>
      <div className="mb-6 grid gap-3 sm:grid-cols-4">
        {[
          ['Finished activities', t.plays],
          ['Stars', t.stars],
          ['Days played', activeDays],
          ['Current streak', streak(s)],
        ].map(([k, v]) => (
          <Card key={k} className="p-4">
            <Eyebrow>{k}</Eyebrow>
            <p className="mt-1 text-3xl font-black">{v}</p>
          </Card>
        ))}
      </div>
      <Card className="mb-6 p-4 sm:p-5">
        <h2 className="font-black">Activities per day, last 14 days</h2>
        <p className="text-sm text-ink-soft">One bar per day, split by world.</p>
        <div className="mt-4 h-64" role="img" aria-label={`Bar chart of finished activities per day for the last 14 days. Total ${rows.reduce((n, r) => n + WORLD_IDS.reduce((m, w) => m + r[w], 0), 0)}.`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#E2E3E8" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#586074' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#586074' }} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: 'rgba(31,36,51,.04)' }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {WORLDS.map((w, i) => (
                <Bar key={w.id} dataKey={w.id} name={w.name} stackId="a" fill={w.accent} radius={i === WORLDS.length - 1 ? [4, 4, 0, 0] : 0} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card className="mb-6 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <caption className="sr-only">Progress in each world</caption>
          <thead className="text-ink-soft">
            <tr className="border-b border-line">
              <th scope="col" className="px-4 py-3 font-bold">World</th>
              <th scope="col" className="px-4 py-3 font-bold">Where they are</th>
              <th scope="col" className="px-4 py-3 text-right font-bold">Finished</th>
              <th scope="col" className="px-4 py-3 text-right font-bold">Stars</th>
              <th scope="col" className="px-4 py-3 text-right font-bold">XP</th>
              <th scope="col" className="px-4 py-3 font-bold">Last played</th>
            </tr>
          </thead>
          <tbody>
            {WORLDS.map((m) => {
              const w = s.worlds[m.id]
              return (
                <tr key={m.id} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-3"><span className="flex items-center gap-2 font-black"><WorldIcon world={m.id} size={14} tile />{m.name}</span></th>
                  <td className="px-4 py-3">{w.levelLabel || '–'}</td>
                  <td className="px-4 py-3 text-right font-mono">{w.plays}</td>
                  <td className="px-4 py-3 text-right font-mono">{w.stars}</td>
                  <td className="px-4 py-3 text-right font-mono">{w.xp}</td>
                  <td className="px-4 py-3">{w.lastAt ? new Date(w.lastAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '–'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
      <p className="text-sm text-ink-soft">What each world teaches: {WORLDS.map((w) => `${w.name}: ${w.skill.toLowerCase()}`).join('; ')}.</p>
    </>
  )
}

function Reset() {
  const [confirm, setConfirm] = useState<WorldId | 'all' | null>(null)
  const [done, setDone] = useState('')
  const doReset = (what: WorldId | 'all') => {
    const keys: Record<WorldId, string[]> = {
      words: ['wordwonders:v1'],
      garden: ['word-garden-v2'],
      money: ['money-master:stars', 'money-master:level'],
      puzzles: ['puzzle-quest/v1'],
      brain: ['braingym:v1', 'kz-brainweek:v1'],
      maps: ['imx-progress-v1'],
      phonics: ['kz-phonics:v1'],
      maths: ['kz-maths:v1'],
      stories: ['kz-stories:v1'],
      studio: ['kz-studio:v1'], // saved drawings stay; they can be deleted one by one in the Studio
      culture: ['kz-culture:v1'],
      feelings: ['kz-feelings:v1'],
    }
    const worlds = what === 'all' ? WORLD_IDS : [what]
    for (const w of worlds) {
      for (const k of keys[w]) localStorage.removeItem(k)
      shared.resetWorld(w)
    }
    if (what === 'all') shared.resetAll()
    setConfirm(null)
    setDone(what === 'all' ? 'All progress was cleared. The profile and settings stay.' : `${worldMeta(what).name} progress was cleared.`)
  }
  return (
    <Card className="divide-y divide-line">
      {[...WORLDS.map((w) => ({ id: w.id as WorldId | 'all', name: w.name })), { id: 'all' as const, name: 'Every world' }].map((r) => (
        <div key={r.id} className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className="font-bold">{r.name}</span>
          {confirm === r.id ? (
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-sm">Clear {r.id === 'all' ? 'everything' : 'this world'}? This can’t be undone.</span>
              <button className="min-h-16 rounded-xl bg-danger px-4 font-bold text-white" onClick={() => doReset(r.id)}>Clear</button>
              <button className="min-h-16 rounded-xl border border-line px-4 font-bold" onClick={() => setConfirm(null)}>Cancel</button>
            </span>
          ) : (
            <button className="inline-flex min-h-16 items-center gap-2 rounded-xl border border-line px-4 font-bold hover:border-danger hover:text-danger" onClick={() => setConfirm(r.id)}>
              <RotateCcw size={16} aria-hidden /> Reset
            </button>
          )}
        </div>
      ))}
      {done && <p className="px-4 py-3 text-sm font-bold text-success" role="status">{done}</p>}
    </Card>
  )
}

function Account() {
  const c = useCloud()
  const fam = useFamily()
  useEffect(() => {
    void startCloud()
  }, [])
  const busy = c.status === 'loading' || c.status === 'signing-in' || c.status === 'syncing'
  const when = c.lastSynced ? new Date(c.lastSynced).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : 'Not yet'
  return (
    <div className="mb-6 grid gap-[var(--kz-gap)] lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="flex flex-col gap-[var(--kz-gap)]">
        {c.user ? (
          <>
            <Card className="space-y-4 p-5 sm:p-6">
              <h2 className="text-2xl font-black">Family account</h2>
              <div className="flex items-center gap-4">
                {c.user.photo ? (
                  <img src={c.user.photo} alt="" referrerPolicy="no-referrer" className="size-16 rounded-full object-cover" />
                ) : (
                  <span className="grid size-16 place-items-center rounded-full bg-brand-soft text-2xl font-black text-brand" aria-hidden>{(c.user.name || c.user.email || '?')[0].toUpperCase()}</span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-lg font-black">{c.user.name || c.user.email}</p>
                  <p className="truncate text-ink-soft">{c.user.provider === 'google.com' ? 'Signed in with Google' : c.user.email}</p>
                </div>
              </div>
              <p className="text-ink-soft">{fam.children.length === 1 ? '1 child' : `${fam.children.length} children`}: {fam.children.map((x) => x.name).join(', ')}</p>
              <p className="text-ink-soft" role="status">{c.status === 'syncing' ? 'Saving to your account…' : `Last saved to your account: ${when}`}</p>
              <div className="flex flex-wrap gap-3">
                <KzButton tone="primary" size="md" onClick={() => void syncNow()} disabled={busy}>Save now</KzButton>
                <KzButton tone="secondary" size="md" onClick={() => void signOut()}>Sign out</KzButton>
              </div>
              <p className="text-sm text-ink-soft">Signing out keeps all progress on this device.</p>
              <Messages />
            </Card>
            {c.user.provider !== 'google.com' && <ChangePassword />}
            <DeleteAccount google={c.user.provider === 'google.com'} />
          </>
        ) : (
          <AccountForms initial="signin" />
        )}
      </div>
      <Card className="space-y-3 self-start p-5 sm:p-6">
        <h2 className="text-xl font-black">Privacy</h2>
        <ul className="list-disc space-y-2 pl-5 text-ink-soft">
          <li>The family account is for grown-ups only, and it is optional. Children never type an email.</li>
          <li>Only names, ages and progress are saved: each child’s first name and age band, stars, levels and settings. No photos, no recordings, no location.</li>
          <li>No ads and no tracking. Your email (or Google name and picture) is shown only here.</li>
          <li>Saved in Google Firebase under your account; only you can read it. Delete it here at any time.</li>
        </ul>
      </Card>
    </div>
  )
}

function ChangePassword() {
  const [cur, setCur] = useState('')
  const [next, setNext] = useState('')
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-xl font-black">Change password</h2>
      <form
        className="mt-4 flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault()
          if (await changePassword(cur, next)) {
            setCur('')
            setNext('')
          }
        }}
      >
        <div>
          <label htmlFor="pw-cur" className="block font-bold">Current password</label>
          <input id="pw-cur" type="password" required autoComplete="current-password" className="k-input mt-2 w-full" value={cur} onChange={(e) => setCur(e.target.value)} />
        </div>
        <div>
          <label htmlFor="pw-new" className="block font-bold">New password</label>
          <input id="pw-new" type="password" required minLength={MIN_PASSWORD} autoComplete="new-password" className="k-input mt-2 w-full" value={next} onChange={(e) => setNext(e.target.value)} aria-describedby="pw-new-hint" />
          <p id="pw-new-hint" className="mt-2 text-sm text-ink-soft">At least {MIN_PASSWORD} characters.</p>
        </div>
        <KzButton type="submit" tone="secondary" size="md" className="self-start">Change password</KzButton>
      </form>
    </Card>
  )
}

function DeleteAccount({ google }: { google: boolean }) {
  const [open, setOpen] = useState(false)
  const [pw, setPw] = useState('')
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-xl font-black">Delete the account</h2>
      <p className="mt-1 text-ink-soft">Deletes the sign-in and every child’s progress saved in it. Progress on this device stays.</p>
      {!open ? (
        <button type="button" className="mt-3 inline-flex min-h-16 items-center font-bold text-danger underline-offset-4 hover:underline" onClick={() => setOpen(true)}>
          Delete my account…
        </button>
      ) : (
        <form
          className="mt-4 flex flex-col gap-4 rounded-2xl border-2 border-danger/40 p-4"
          onSubmit={(e) => {
            e.preventDefault()
            void deleteAccount(pw)
          }}
        >
          <p className="font-bold">This cannot be undone.{google ? ' Google will ask you to confirm it is you.' : ' Type your password to confirm.'}</p>
          {!google && (
            <div>
              <label htmlFor="del-pw" className="block font-bold">Password</label>
              <input id="del-pw" type="password" required autoComplete="current-password" className="k-input mt-2 w-full" value={pw} onChange={(e) => setPw(e.target.value)} />
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="inline-flex min-h-16 items-center rounded-xl bg-danger px-6 font-black text-white hover:brightness-110">Delete account</button>
            <KzButton tone="secondary" size="md" onClick={() => setOpen(false)}>Cancel</KzButton>
          </div>
        </form>
      )}
    </Card>
  )
}

function About() {
  return (
    <Card className="mb-6 space-y-4 p-5 sm:p-6">
      <h2 className="text-2xl font-black">About KidZone</h2>
      <p className="text-ink-soft">Six learning worlds in one app for children aged 4 to 12. Progress stays on this device unless a grown-up signs in to a family account.</p>
      <h3 className="text-lg font-black">Pictures and data</h3>
      <ul className="list-disc space-y-2 pl-5 text-ink-soft">
        <li>3D pictures: Fluent Emoji © Microsoft, MIT licence (github.com/microsoft/fluentui-emoji).</li>
        <li>Money: Reserve Bank of India specimen notes and coins from Wikimedia Commons (GODL-India, CC0).</li>
        <li>Maps: Government of India Local Government Directory boundaries via datameet (CC0); Natural Earth (public domain); country facts from mledoze/countries (ODbL); photos from Wikimedia Commons, credited under each photo.</li>
        <li>Speech uses the device’s own voices.</li>
      </ul>
      <p className="text-sm text-ink-soft">Designed and built by Gopinath Thandapani.</p>
    </Card>
  )
}

export default function ParentArea() {
  const [open, setOpen] = useState(isUnlocked)
  if (!open) return <Gate onPass={() => setOpen(true)} />
  const tabs = [{ to: '/parent', label: 'Overview', end: true }, ...PANELS.map((p) => ({ to: `/parent/${p.id}`, label: p.label, end: false })), { to: '/parent/reset', label: 'Reset', end: false }, { to: '/parent/account', label: 'Account', end: false }, { to: '/parent/about', label: 'About', end: false }]
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10">
      <PageTitle eyebrow="Grown-ups" title="How it is going" lead="A summary across all six worlds, then each world’s own dashboard." />
      <nav aria-label="Grown-ups sections" className="mb-6 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `-mb-px flex min-h-16 shrink-0 items-center border-b-2 px-3 font-bold ${isActive ? 'border-brand text-brand' : 'border-transparent text-ink-soft hover:text-ink'}`}>
            {t.label}
          </NavLink>
        ))}
      </nav>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route index element={<Overview />} />
          {PANELS.map((p) => {
            const C = LAZY[p.id]
            return <Route key={p.id} path={p.id} element={<div className={`w-${p.id}`}><C /></div>} />
          })}
          <Route path="reset" element={<Reset />} />
          <Route path="account" element={<Account />} />
          <Route path="about" element={<About />} />
        </Routes>
      </Suspense>
    </div>
  )
}
