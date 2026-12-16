/**
 * Small saves for the newer worlds (Phonics, Maths, Stories, Studio, Festivals, Feel Good, the weekly brain
 * challenge). Each is one JSON value under its own localStorage key; the keys are listed in SYNC_KEYS
 * (src/shared/cloudMerge.ts) so a family account keeps them and switching player stashes them.
 */
import { useCallback, useSyncExternalStore } from 'react'

const subs = new Map<string, Set<() => void>>()
const cache = new Map<string, { raw: string | null; value: unknown }>()

export function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    const hit = cache.get(key)
    if (hit && hit.raw === raw) return hit.value as T
    const value = raw ? ({ ...fallback, ...(JSON.parse(raw) as object) } as T) : fallback
    cache.set(key, { raw, value })
    return value
  } catch {
    return fallback
  }
}

export function writeJSON<T>(key: string, value: T) {
  try {
    const raw = JSON.stringify(value)
    localStorage.setItem(key, raw)
    cache.set(key, { raw, value })
  } catch {
    cache.set(key, { raw: null, value })
  }
  subs.get(key)?.forEach((f) => f())
}

/** React: a saved object and an updater (functional updates; merges onto the saved value). */
export function useSaved<T extends object>(key: string, fallback: T): [T, (fn: (v: T) => T) => void] {
  const subscribe = useCallback(
    (f: () => void) => {
      let set = subs.get(key)
      if (!set) subs.set(key, (set = new Set()))
      set.add(f)
      return () => set!.delete(f)
    },
    [key],
  )
  // the fallback object is stable per call site in practice; reads are cached by raw string
  const get = () => readJSON(key, fallback)
  const value = useSyncExternalStore(subscribe, get, get)
  const update = useCallback((fn: (v: T) => T) => writeJSON(key, fn(readJSON(key, fallback))), [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return [value, update]
}

export const KEYS = {
  phonics: 'kz-phonics:v1',
  maths: 'kz-maths:v1',
  stories: 'kz-stories:v1',
  studio: 'kz-studio:v1',
  culture: 'kz-culture:v1',
  feelings: 'kz-feelings:v1',
  brainWeek: 'kz-brainweek:v1',
} as const
