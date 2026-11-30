/**
 * Several children on one device (and in one family account). Every world keeps its save under its own
 * localStorage key, so only the child who is playing has their saves "live"; the others wait in a stash under
 * `kidzzone:family`. Switching child stashes the current saves, loads the other child's and reloads the page
 * (the worlds read their saves when they open).
 *
 * The pure functions (`withChild`, `switchPlan`, `matchChildren`) are unit-tested; the store below wraps them.
 */
import { useSyncExternalStore } from 'react'
import { isSynced } from './cloudMerge'
import { STORAGE_KEY, type AgeBand } from './store'

export const FAMILY_KEY = 'kidzzone:family'

export interface Child {
  id: string
  name: string
  ageBand: AgeBand
  avatar: string
  createdAt: number
}

export interface Family {
  v: 1
  /** the child whose saves are in localStorage now (null: nobody chosen yet on this device) */
  active: string | null
  children: Child[]
  /** saved progress of the children who are not playing right now: child id -> { localStorage key: value } */
  stash: Record<string, Record<string, string>>
}

export type Saves = Record<string, string>

export const emptyFamily = (): Family => ({ v: 1, active: null, children: [], stash: {} })
export const newChildId = () => `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/** A child's profile as the shared store keeps it (inside kidzzone:v1). */
export function profileOf(saves: Saves | undefined): Omit<Child, 'id'> | null {
  try {
    const p = saves?.[STORAGE_KEY] ? JSON.parse(saves[STORAGE_KEY]).profile : null
    return p?.name ? { name: p.name, ageBand: p.ageBand ?? '7-9', avatar: p.avatar ?? 'indigo', createdAt: p.createdAt ?? Date.now() } : null
  } catch {
    return null
  }
}

/** Saves for a brand-new child: just the shared profile (settings and progress start fresh). */
export function freshSaves(c: Child): Saves {
  return { [STORAGE_KEY]: JSON.stringify({ version: 1, profile: { name: c.name, ageBand: c.ageBand, avatar: c.avatar, createdAt: c.createdAt }, imported: ['__first-run'] }) }
}

/** Add or update a child in the list. */
export function withChild(f: Family, c: Child): Family {
  const i = f.children.findIndex((x) => x.id === c.id)
  const children = i < 0 ? [...f.children, c] : f.children.map((x, j) => (j === i ? c : x))
  return { ...f, children }
}

/**
 * Switch to another child. `live` are the saves in localStorage now. Returns the new family record and the saves
 * that should be in localStorage afterwards (every other synced key is removed).
 */
export function switchPlan(f: Family, live: Saves, to: string): { family: Family; live: Saves } {
  const target = f.children.find((c) => c.id === to)
  if (!target) return { family: f, live }
  const stash = { ...f.stash }
  if (f.active && f.active !== to) stash[f.active] = live
  const next = f.active === to ? live : (stash[to] ?? freshSaves(target))
  delete stash[to]
  return { family: { ...f, active: to, stash }, live: next }
}

/** Find the cloud child that is the same as a local child: same id, or else the same name. */
export function matchChildren(local: Child[], cloud: Child[]): Map<string, string> {
  const out = new Map<string, string>() // local id -> cloud id
  const used = new Set<string>()
  for (const c of local) {
    const m = cloud.find((x) => x.id === c.id) ?? cloud.find((x) => !used.has(x.id) && x.name.trim().toLowerCase() === c.name.trim().toLowerCase())
    if (m && !used.has(m.id)) {
      out.set(c.id, m.id)
      used.add(m.id)
    }
  }
  return out
}

/** Rename a child id everywhere in the family record (used when a local child matches a child in the account). */
export function renameChild(f: Family, from: string, to: string): Family {
  if (from === to) return f
  const stash = { ...f.stash }
  if (stash[from]) {
    stash[to] = stash[from]
    delete stash[from]
  }
  return { ...f, active: f.active === from ? to : f.active, children: f.children.map((c) => (c.id === from ? { ...c, id: to } : c)), stash }
}

/** A child as kept in the grown-up's account: users/{uid}/apps/kidzzone .children[id]. */
export interface CloudChild {
  profile: Child
  data: Saves
}
export interface CloudDoc {
  children?: Record<string, CloudChild>
  /** before family accounts the document held one child's saves here */
  data?: Saves
  profile?: { memberSince?: string }
}

/**
 * Combine this device's children with the account's (pure, unit-tested). Children are matched by id, or by name
 * for a device that played before signing in; each matched child's saves are merged with mergeAll (never losing
 * progress). Returns the new family record, what localStorage should hold for the playing child, whether that
 * changed, and the children to write back to the account.
 */
export function planFamilySync(
  f: Family,
  live: Saves,
  doc: CloudDoc,
  merge: (local: Saves, cloud: Saves) => Saves,
): { family: Family; live: Saves; changed: boolean; children: Record<string, CloudChild> } {
  const cloud: Record<string, CloudChild> = { ...(doc.children ?? {}) }
  if (!Object.keys(cloud).length && doc.data && Object.keys(doc.data).length) {
    const p = profileOf(doc.data)
    if (p) cloud.main = { profile: { id: 'main', ...p }, data: doc.data } // an account from before family accounts
  }
  let fam = f
  const ids = matchChildren(fam.children, Object.values(cloud).map((c) => c.profile))
  for (const [from, to] of ids) fam = renameChild(fam, from, to)

  const savesOf = (id: string) => (id === fam.active ? live : fam.stash[id])
  const out: Record<string, CloudChild> = {}
  const stash: Record<string, Saves> = {}
  let children = [...fam.children]
  let nextLive = live
  for (const c of fam.children) {
    const merged = merge(savesOf(c.id) ?? {}, cloud[c.id]?.data ?? {})
    out[c.id] = { profile: c, data: merged }
    if (c.id === fam.active) nextLive = merged
    else stash[c.id] = merged
  }
  for (const [id, cc] of Object.entries(cloud)) {
    if (out[id]) continue
    children = [...children, { ...cc.profile, id }]
    out[id] = { profile: { ...cc.profile, id }, data: cc.data ?? {} }
    stash[id] = cc.data ?? {}
  }
  const same = (a: Saves, b: Saves) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k])
  return { family: { ...fam, children, stash }, live: nextLive, changed: !same(nextLive, live), children: out }
}

/* ---------- store (localStorage) ---------- */

const subs = new Set<() => void>()
let cache: Family | null = null

function read(): Family {
  try {
    const raw = localStorage.getItem(FAMILY_KEY)
    if (raw) {
      const f = JSON.parse(raw) as Family
      if (f?.v === 1 && Array.isArray(f.children)) return { ...emptyFamily(), ...f, stash: f.stash ?? {} }
    }
  } catch {
    /* blocked or corrupt */
  }
  return emptyFamily()
}

/** The family record; a device that has a profile from before accounts gets it as its first child. */
export function getFamily(): Family {
  if (cache) return cache
  let f = read()
  if (!f.children.length && typeof localStorage !== 'undefined') {
    const p = profileOf({ [STORAGE_KEY]: localStorage.getItem(STORAGE_KEY) ?? '' })
    if (p) {
      const c = { id: newChildId(), ...p }
      f = { ...f, active: c.id, children: [c] }
      write(f)
    }
  }
  cache = f
  return f
}

export function write(f: Family) {
  cache = f
  try {
    localStorage.setItem(FAMILY_KEY, JSON.stringify(f))
  } catch {
    /* quota: keep it in memory */
  }
  subs.forEach((s) => s())
}

export const family = { get: getFamily, subscribe: (f: () => void) => (subs.add(f), () => subs.delete(f)) }
export const useFamily = () => useSyncExternalStore(family.subscribe, getFamily, getFamily)

/** The synced saves in localStorage right now (the active child's). */
export function liveSaves(): Saves {
  const out: Saves = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && isSynced(k)) out[k] = localStorage.getItem(k) ?? ''
  }
  return out
}

/** Replace the synced saves in localStorage with `next`. */
export function putLive(next: Saves) {
  for (const k of Object.keys(liveSaves())) if (!(k in next)) localStorage.removeItem(k)
  for (const [k, v] of Object.entries(next)) if (localStorage.getItem(k) !== v) localStorage.setItem(k, v)
}

/** Make `id` the child who is playing, then reload so every world reads that child's saves. */
export function switchChild(id: string, reload = true) {
  const f = getFamily()
  const plan = switchPlan(f, f.active ? liveSaves() : {}, id)
  write(plan.family)
  putLive(plan.live)
  if (reload) location.reload()
}

/** Add a child without switching to them (the grown-up adding several children after signing up). */
export function addChildLater(p: Omit<Child, 'id' | 'createdAt'>) {
  const c: Child = { id: newChildId(), createdAt: Date.now(), ...p }
  const f = withChild(getFamily(), c)
  write({ ...f, stash: { ...f.stash, [c.id]: freshSaves(c) } })
  return c
}

/** "Play on this device": the profile was just saved in the shared store; list it as this device's child. */
export function registerPlayingChild(p: Omit<Child, 'id' | 'createdAt'>) {
  const f = getFamily()
  if (f.active && f.children.some((c) => c.id === f.active)) return updateActiveChild(p)
  const c: Child = { id: newChildId(), createdAt: Date.now(), ...p }
  write({ ...withChild(f, c), active: c.id })
}

/** Add a child (from the profile form) and start playing as them. */
export function addChild(p: Omit<Child, 'id' | 'createdAt'>) {
  const c: Child = { id: newChildId(), createdAt: Date.now(), ...p }
  write(withChild(getFamily(), c))
  switchChild(c.id)
  return c
}

/** Keep the family list in step when the playing child edits their name, age or badge. */
export function updateActiveChild(p: Partial<Omit<Child, 'id'>>) {
  const f = getFamily()
  const c = f.children.find((x) => x.id === f.active)
  if (c) write(withChild(f, { ...c, ...p }))
}

/** test helper */
export const _resetFamilyCache = () => {
  cache = null
}
