/* The shared language button (public/lang/lang.js) decides the language for the whole app: 13 languages, remembered in
   localStorage "bt.lang". Tamil and Hindi use the app's own text; for the others the app draws English and lang.js swaps
   it for its dictionary on screen. */
import { useSyncExternalStore } from 'react'

interface BTLang { set(code: string): Promise<unknown>; open(): void; readonly current: string; languages: [string, string][] }
const shared = () => (typeof window === 'undefined' ? undefined : (window as Window & { BTLang?: BTLang }).BTLang)
export type OwnLang = 'en' | 'ta' | 'hi'
const own = (code: string | null | undefined): OwnLang => (code === 'ta' || code === 'hi' ? code : 'en')

/** The app's own language for the current shared choice. */
export const appLang = (): OwnLang => own(shared()?.current)

/** Keep the app's own language in step with the shared one; `saved` (an older in-app choice) is carried over once. */
export function followLang(saved: string | undefined, apply: (lang: OwnLang) => void): () => void {
  const on = (e: Event) => apply(own((e as CustomEvent<string>).detail))
  window.addEventListener('bt:lang', on)
  let chosen: string | null = null
  try {
    chosen = localStorage.getItem('bt.lang')
  } catch {
    /* storage blocked */
  }
  if (chosen) apply(own(chosen))
  else if (own(saved) !== 'en') void shared()?.set(own(saved))
  else if (appLang() !== 'en') apply(appLang())
  return () => window.removeEventListener('bt:lang', on)
}

export const openLanguages = () => shared()?.open()
const subscribe = (f: () => void) => {
  window.addEventListener('bt:lang', f)
  return () => window.removeEventListener('bt:lang', f)
}
/** The current language's name in itself, for a settings button. */
export const useLanguageName = () =>
  useSyncExternalStore(subscribe, () => shared()?.languages.find(([c]) => c === shared()?.current)?.[1] ?? 'English', () => 'English')
/** True while the shared dictionary draws the language (every language except English, Tamil and Hindi). */
export const useDictionary = () =>
  useSyncExternalStore(subscribe, () => !['en', 'ta', 'hi'].includes(shared()?.current ?? 'en'), () => false)
