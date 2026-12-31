/**
 * Optional family account for grown-ups, to keep children's progress on every device. Never needed to play.
 *
 * Same backend as Kolam Auth (kolam-design-system/auth): Firebase project gopinath-apps. Firestore
 * users/{uid}/apps/kidzzone = { children: { childId: { profile, data: { localStorageKey: value } } }, profile,
 * updatedAt }, protected by firestore.rules (each user reads and writes only their own document). Older accounts
 * kept one child's saves in `data`; they are read as one child and rewritten in the new shape.
 *
 * - Email and password (create, sign in, reset by email) work everywhere, inside the phone apps too (Firebase's
 *   JavaScript auth over HTTPS).
 * - "Continue with Google" works on the web and in the Android app (its shell signs in natively, because Google blocks
 *   sign-in inside app web views). The iPhone app hides it.
 * - An address not yet authorised in Firebase gets "Sign-in isn't set up for this address yet" instead of an error.
 * Only progress keys are synced (cloudMerge.ts SYNC_KEYS) plus the list of children. Sign-out keeps everything here.
 */
import { useSyncExternalStore } from 'react'
import { isSynced, mergeAll } from './cloudMerge'
import { FAMILY_KEY, getFamily, liveSaves, planFamilySync, write as writeFamily, type CloudChild, type CloudDoc } from './family'
import { nativeMode } from './native'

// Public web config of the shared gopinath-apps project (same as kolam-design-system/auth/firebase-config.js).
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAAfa2HyBS5G2Jduael4xCK-Dx2QNncWms',
  authDomain: 'gopinath-apps.firebaseapp.com',
  projectId: 'gopinath-apps',
  storageBucket: 'gopinath-apps.firebasestorage.app',
  messagingSenderId: '649205795156',
  appId: '1:649205795156:web:4c862128a89af5e98ae0c1',
}
const SDK = 'https://www.gstatic.com/firebasejs/11.0.2/'
const APP = 'kidzzone'
const FLAG = 'kidzzone:cloud' // "a grown-up signed in on this device" (so the session is restored on start)

export interface CloudUser {
  uid: string
  name: string
  email: string
  photo: string
  /** 'password' or 'google.com' */
  provider: string
}
export interface CloudState {
  status: 'off' | 'loading' | 'signed-out' | 'signing-in' | 'syncing' | 'signed-in'
  user: CloudUser | null
  lastSynced: number | null
  error: string | null
  /** a short success message (reset email sent, password changed) */
  notice: string | null
}

type Any = any // eslint-disable-line @typescript-eslint/no-explicit-any
let fb: { a: Any; fs: Any } | null = null
let auth: Any = null
let db: Any = null
let started: Promise<void> | null = null
let pushTimer: ReturnType<typeof setTimeout> | null = null
/** child ids the account already has (pushes update only these and the playing child) */
let cloudIds = new Set<string>()
/** tests replace the Firebase SDK loader */
let loader: () => Promise<[Any, Any, Any]> = () => Promise.all(['firebase-app.js', 'firebase-auth.js', 'firebase-firestore.js'].map((f) => import(/* @vite-ignore */ SDK + f))) as Promise<[Any, Any, Any]>

const initial: CloudState = { status: 'off', user: null, lastSynced: null, error: null, notice: null }
let state: CloudState = initial
const subs = new Set<() => void>()
const set = (p: Partial<CloudState>) => {
  state = { ...state, ...p }
  subs.forEach((f) => f())
}
export const cloud = { get: () => state, subscribe: (f: () => void) => (subs.add(f), () => subs.delete(f)) }
export const useCloud = () => useSyncExternalStore(cloud.subscribe, cloud.get, cloud.get)

/** The Android app's own Google sign-in (android-wrappers/shared/signin); missing in older apps. */
const GOOGLE_CLIENT_ID = '649205795156-up7svm7qan80v0ddbi079205287oj6dc.apps.googleusercontent.com'
const shellAuth = (): Any => (nativeMode() === 'android' && (window as Any).Capacitor?.Plugins?.BaniantreeSignIn) || null
const nativeAuth = (): Any => (window as Any).Capacitor?.isNativePlatform?.() && (window as Any).Capacitor?.Plugins?.FirebaseAuthentication

/** Google sign-in works in browsers and in an Android shell with native sign-in; not inside the app web views. */
export function googleAvailable(): boolean {
  const mode = nativeMode()
  if (mode === 'ios') return false
  if (mode === 'android') return !!(shellAuth() || nativeAuth())
  return true
}

/** Friendly words for Firebase errors (exported for tests). */
export function friendly(err: { code?: string; message?: string } | null | undefined): string {
  const c = err?.code ?? ''
  if (c === 'auth/unauthorized-domain') return `Sign-in isn't set up for this address yet (${location.hostname}). Everything still works without it.`
  if (c === 'auth/popup-blocked') return 'The sign-in window was blocked. Allow pop-ups for this site and try again.'
  if (c === 'auth/network-request-failed' || c === 'unavailable') return 'No internet connection. Connect and try again. Playing still works.'
  if (c === 'auth/operation-not-allowed') return "This way of signing in isn't switched on for KidZone yet. Play on this device for now."
  if (c === 'auth/email-already-in-use') return 'There is already an account with this email. Sign in instead, or reset the password.'
  if (c === 'auth/weak-password') return 'Choose a longer password: at least 8 characters.'
  if (c === 'auth/invalid-email') return 'That email address does not look right. Check it and try again.'
  if (c === 'auth/missing-password') return 'Type the password.'
  if (c === 'auth/invalid-credential' || c === 'auth/wrong-password' || c === 'auth/user-not-found' || c === 'auth/invalid-login-credentials') return 'That email and password do not match. Try again or reset the password.'
  if (c === 'auth/too-many-requests') return 'Too many tries. Wait a few minutes, then try again.'
  if (c === 'auth/requires-recent-login') return 'For safety, sign in again first.'
  if (c === 'auth/user-disabled') return 'This account has been switched off.'
  return `Couldn't do that right now${c ? ` (${c})` : ''}. Please try again.`
}

const origSet = Storage.prototype.setItem
const origRemove = Storage.prototype.removeItem

const docRef = () => fb!.fs.doc(db, 'users', state.user!.uid, 'apps', APP)

/** Save the playing child (and any child the account does not have yet) to the account. */
async function pushNow() {
  if (!fb || !state.user) return
  const f = getFamily()
  const upd: Record<string, unknown> = { updatedAt: fb.fs.serverTimestamp() }
  for (const c of f.children) {
    if (c.id === f.active) upd[`children.${c.id}`] = { profile: c, data: liveSaves() } satisfies CloudChild
    else if (!cloudIds.has(c.id)) upd[`children.${c.id}`] = { profile: c, data: f.stash[c.id] ?? {} } satisfies CloudChild
  }
  await fb.fs.updateDoc(docRef(), upd)
  for (const c of f.children) cloudIds.add(c.id)
  set({ lastSynced: Date.now() })
}

function schedulePush() {
  if (!state.user) return
  if (pushTimer) clearTimeout(pushTimer)
  pushTimer = setTimeout(() => void pushNow().catch(() => {}), 1500)
}

let watching = false
function watchStorage() {
  if (watching) return
  watching = true
  const relevant = (k: string) => isSynced(k) || k === FAMILY_KEY
  Storage.prototype.setItem = function (k: string, v: string) {
    origSet.call(this, k, v)
    if (this === localStorage && relevant(String(k))) schedulePush()
  }
  Storage.prototype.removeItem = function (k: string) {
    origRemove.call(this, k)
    if (this === localStorage && relevant(String(k))) schedulePush()
  }
  addEventListener('pagehide', () => {
    if (pushTimer) {
      clearTimeout(pushTimer)
      void pushNow()
    }
  })
}

/** Pull the account's children, merge them with this device (keeping the higher progress), save both. */
async function pullAndMerge(): Promise<boolean> {
  set({ status: 'syncing' })
  const snap = await fb!.fs.getDoc(docRef())
  const doc: CloudDoc = snap.exists() ? snap.data() : {}
  const f = getFamily()
  const plan = planFamilySync(f, f.active ? liveSaves() : {}, doc, (l, c) => mergeAll(l, c).merged)
  writeFamily(plan.family)
  if (plan.changed) {
    for (const k of Object.keys(liveSaves())) if (!(k in plan.live)) origRemove.call(localStorage, k)
    for (const [k, v] of Object.entries(plan.live)) if (localStorage.getItem(k) !== v) origSet.call(localStorage, k, v)
  }
  await fb!.fs.setDoc(docRef(), { children: plan.children, profile: { memberSince: doc.profile?.memberSince ?? new Date().toISOString() }, updatedAt: fb!.fs.serverTimestamp() })
  cloudIds = new Set(Object.keys(plan.children))
  set({ status: 'signed-in', lastSynced: Date.now() })
  return plan.changed
}

async function load() {
  const [app, a, fs] = await loader()
  fb = { a, fs }
  const inst = app.initializeApp(FIREBASE_CONFIG, 'kidzzone')
  auth = a.getAuth(inst)
  db = fs.getFirestore(inst)
}

const userOf = (u: Any): CloudUser => ({ uid: u.uid, name: u.displayName ?? '', email: u.email ?? '', photo: u.photoURL ?? '', provider: u.providerData?.[0]?.providerId ?? 'password' })

/** Start the cloud layer (loads Firebase). Safe to call many times. */
export function startCloud(): Promise<void> {
  started ??= (async () => {
    set({ status: 'loading' })
    try {
      await load()
    } catch {
      started = null
      set({ status: 'signed-out', error: 'Could not reach the sign-in service. Check the internet connection. Playing still works.' })
      return
    }
    watchStorage()
    await new Promise<void>((resolve) => {
      let first = true
      fb!.a.onAuthStateChanged(auth, async (u: Any) => {
        if (!u) {
          set({ status: 'signed-out', user: null })
        } else {
          set({ user: userOf(u), error: null })
          try {
            origSet.call(localStorage, FLAG, '1')
            const changed = await pullAndMerge()
            if (changed) location.reload() // worlds read their saves when they open: reload to show the merged progress
          } catch (err) {
            set({ status: 'signed-in', error: 'Signed in, but saving to your account did not work. Check the internet connection.' })
            console.warn('KidZone cloud: could not sync', err)
          }
        }
        if (first) {
          first = false
          resolve()
        }
      })
    })
  })()
  return started
}

/**
 * After a reinstall, bring back the family account a grown-up signed into with Google on this phone. Only someone who
 * signed in here before: a child opening the app for the first time never sees a sign-in sheet.
 */
async function restoreGoogle() {
  try {
    const token = (await shellAuth()?.signIn({ clientId: GOOGLE_CLIENT_ID, auto: true, returningOnly: true }))?.idToken
    if (!token) return
    await startCloud()
    if (!auth?.currentUser) await fb!.a.signInWithCredential(auth, fb!.a.GoogleAuthProvider.credential(token))
  } catch (err) {
    console.warn('KidZone cloud: could not restore the account', err)
  }
}

/** Restore a grown-up's session on app start, if they signed in on this device before. */
export function resumeCloud() {
  try {
    if (localStorage.getItem(FLAG) === '1') void startCloud()
    else void restoreGoogle()
  } catch {
    /* storage blocked */
  }
}

/** Run an auth action with a busy state and friendly errors. Returns true when it worked. */
async function run(action: () => Promise<unknown>, quietCodes: string[] = []): Promise<boolean> {
  await startCloud()
  if (!fb) return false
  set({ status: 'signing-in', error: null, notice: null })
  try {
    await action()
    if (!state.user && !auth?.currentUser) set({ status: 'signed-out' })
    else if (state.status === 'signing-in') set({ status: 'signed-in' })
    return true
  } catch (err) {
    const code = (err as { code?: string })?.code ?? ''
    set({ status: state.user ? 'signed-in' : 'signed-out', error: quietCodes.includes(code) ? null : friendly(err as { code?: string }) })
    return false
  }
}

export function signInWithGoogle() {
  return run(
    async () => {
      const native = nativeAuth()
      if (shellAuth()) {
        const { idToken } = await shellAuth().signIn({ clientId: GOOGLE_CLIENT_ID })
        if (!idToken) throw { code: 'auth/popup-closed-by-user' }
        await fb!.a.signInWithCredential(auth, fb!.a.GoogleAuthProvider.credential(idToken))
      } else if (native) {
        const res = await native.signInWithGoogle()
        const cred = fb!.a.GoogleAuthProvider.credential(res.credential?.idToken, res.credential?.accessToken)
        await fb!.a.signInWithCredential(auth, cred)
      } else {
        const provider = new fb!.a.GoogleAuthProvider()
        provider.setCustomParameters({ prompt: 'select_account' })
        await fb!.a.signInWithPopup(auth, provider)
      }
    },
    ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'],
  )
}
/** kept for older callers */
export const signIn = signInWithGoogle

export const MIN_PASSWORD = 8
const tooShort = () => Promise.reject({ code: 'auth/weak-password' })

export function createAccount(email: string, password: string) {
  return run(() => (password.length < MIN_PASSWORD ? tooShort() : fb!.a.createUserWithEmailAndPassword(auth, email.trim(), password)))
}

export function signInWithEmail(email: string, password: string) {
  return run(() => fb!.a.signInWithEmailAndPassword(auth, email.trim(), password))
}

export async function sendReset(email: string) {
  const ok = await run(() => fb!.a.sendPasswordResetEmail(auth, email.trim()))
  if (ok) set({ notice: `If there is an account for ${email.trim()}, an email with a link to choose a new password is on its way.` })
  return ok
}

/** Confirm it is really the grown-up (Firebase asks for a recent sign-in before password changes and deletion). */
async function reauth(currentPassword: string) {
  const u = auth.currentUser
  if (!u) throw { code: 'auth/requires-recent-login' }
  if (state.user?.provider === 'google.com' && shellAuth()) {
    const { idToken } = await shellAuth().signIn({ clientId: GOOGLE_CLIENT_ID })
    if (!idToken) throw { code: 'auth/popup-closed-by-user' }
    await fb!.a.reauthenticateWithCredential(u, fb!.a.GoogleAuthProvider.credential(idToken))
  } else if (state.user?.provider === 'google.com') await fb!.a.reauthenticateWithPopup(u, new fb!.a.GoogleAuthProvider())
  else await fb!.a.reauthenticateWithCredential(u, fb!.a.EmailAuthProvider.credential(u.email, currentPassword))
}

export async function changePassword(currentPassword: string, next: string) {
  const ok = await run(async () => {
    if (next.length < MIN_PASSWORD) return tooShort()
    await reauth(currentPassword)
    await fb!.a.updatePassword(auth.currentUser, next)
  })
  if (ok) set({ notice: 'Password changed.' })
  return ok
}

/** Delete the account: the saved progress in Firestore, then the sign-in itself. This device keeps its progress. */
export async function deleteAccount(currentPassword: string) {
  const ok = await run(async () => {
    await reauth(currentPassword)
    await fb!.fs.deleteDoc(docRef())
    await fb!.a.deleteUser(auth.currentUser)
  })
  if (ok) {
    void shellAuth()?.signOut().catch(() => {})
    origRemove.call(localStorage, FLAG)
    cloudIds = new Set()
    set({ status: 'signed-out', user: null, lastSynced: null, notice: 'The account and everything saved in it were deleted. Progress on this device stays.' })
  }
  return ok
}

export async function syncNow() {
  if (!state.user) return
  try {
    await pullAndMerge()
  } catch {
    set({ status: 'signed-in', error: 'Could not save right now. Check the internet connection.' })
  }
}

/** Sign out. Everything stays on this device. */
export async function signOut() {
  if (!fb) return
  await pushNow().catch(() => {})
  await shellAuth()?.signOut().catch(() => {})
  await fb.a.signOut(auth)
  origRemove.call(localStorage, FLAG)
  cloudIds = new Set()
  set({ status: 'signed-out', user: null, lastSynced: null, notice: null })
}

/** Remove the copy in the grown-up's account (this device keeps its progress), then sign out. */
export async function deleteCloudCopy() {
  if (!fb || !state.user) return
  await fb.fs.deleteDoc(docRef())
  await fb.a.signOut(auth)
  origRemove.call(localStorage, FLAG)
  cloudIds = new Set()
  set({ status: 'signed-out', user: null, lastSynced: null })
}

export const clearMessages = () => set({ error: null, notice: null })

/** test helpers: swap the Firebase SDK for a fake and start from scratch */
export function _testReset(fake: () => Promise<[Any, Any, Any]>) {
  loader = fake
  fb = null
  auth = null
  db = null
  started = null
  cloudIds = new Set()
  state = initial
}
