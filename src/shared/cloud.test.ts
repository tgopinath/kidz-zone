// @vitest-environment jsdom
/* Account flows against a fake Firebase (no network): create, sign in, wrong password, reset, change password,
 * delete, and that progress lands in users/{uid}/apps/kidzzone. */
import { beforeEach, describe, expect, it } from 'vitest'
import { changePassword, cloud, createAccount, deleteAccount, friendly, sendReset, signInWithEmail, signOut, _testReset } from './cloud'
import { addChildLater, FAMILY_KEY, getFamily, _resetFamilyCache } from './family'

type Any = any // eslint-disable-line @typescript-eslint/no-explicit-any
const tick = () => new Promise((r) => setTimeout(r, 0))

function fakeFirebase() {
  const users = new Map<string, { uid: string; email: string; pw: string }>()
  const docs = new Map<string, Any>()
  const auth: Any = { currentUser: null }
  let listener: ((u: Any) => void) | null = null
  const emit = () => listener?.(auth.currentUser)
  const asUser = (u: { uid: string; email: string }) => ({ uid: u.uid, email: u.email, displayName: null, photoURL: null, providerData: [{ providerId: 'password' }] })
  const err = (code: string) => Object.assign(new Error(code), { code })
  const a = {
    getAuth: () => auth,
    onAuthStateChanged: (_: Any, cb: (u: Any) => void) => {
      listener = cb
      setTimeout(emit, 0)
    },
    createUserWithEmailAndPassword: async (_: Any, email: string, pw: string) => {
      if (users.has(email)) throw err('auth/email-already-in-use')
      const u = { uid: `u${users.size + 1}`, email, pw }
      users.set(email, u)
      auth.currentUser = asUser(u)
      setTimeout(emit, 0)
    },
    signInWithEmailAndPassword: async (_: Any, email: string, pw: string) => {
      const u = users.get(email)
      if (!u || u.pw !== pw) throw err('auth/invalid-credential')
      auth.currentUser = asUser(u)
      setTimeout(emit, 0)
    },
    sendPasswordResetEmail: async (_: Any, email: string) => {
      resets.push(email)
    },
    signOut: async () => {
      auth.currentUser = null
      emit()
    },
    EmailAuthProvider: { credential: (email: string, pw: string) => ({ email, pw }) },
    reauthenticateWithCredential: async (_u: Any, cred: { email: string; pw: string }) => {
      if (users.get(cred.email)?.pw !== cred.pw) throw err('auth/invalid-credential')
    },
    updatePassword: async (u: Any, pw: string) => {
      users.get(u.email)!.pw = pw
    },
    deleteUser: async (u: Any) => {
      users.delete(u.email)
      auth.currentUser = null
      emit()
    },
    GoogleAuthProvider: class {},
  }
  const resets: string[] = []
  const setPath = (obj: Any, path: string, v: Any) => {
    const parts = path.split('.')
    let o = obj
    for (const p of parts.slice(0, -1)) o = o[p] ??= {}
    o[parts.at(-1)!] = v
  }
  const fs = {
    getFirestore: () => ({}),
    doc: (_: Any, ...path: string[]) => path.join('/'),
    getDoc: async (p: string) => ({ exists: () => docs.has(p), data: () => structuredClone(docs.get(p)) }),
    setDoc: async (p: string, d: Any) => void docs.set(p, structuredClone(d)),
    updateDoc: async (p: string, upd: Any) => {
      if (!docs.has(p)) throw err('not-found')
      const d = docs.get(p)
      for (const [k, v] of Object.entries(upd)) setPath(d, k, structuredClone(v))
    },
    deleteDoc: async (p: string) => void docs.delete(p),
    serverTimestamp: () => 'now',
  }
  const app = { initializeApp: () => ({}) }
  return { sdk: () => Promise.resolve([app, a, fs] as [Any, Any, Any]), users, docs, resets }
}

let fake: ReturnType<typeof fakeFirebase>
beforeEach(() => {
  localStorage.clear()
  _resetFamilyCache()
  fake = fakeFirebase()
  _testReset(fake.sdk)
})

describe('family account', () => {
  it('creates an account, then the grown-up adds children who are saved in users/{uid}/apps/kidzzone', async () => {
    expect(await createAccount('parent@example.com', 'long-enough-1')).toBe(true)
    await tick()
    await tick()
    expect(cloud.get().user?.email).toBe('parent@example.com')
    expect(fake.docs.has('users/u1/apps/kidzzone')).toBe(true)
    addChildLater({ name: 'Asha', ageBand: '4-6', avatar: 'teal' })
    addChildLater({ name: 'Bala', ageBand: '10-12', avatar: 'plum' })
    expect(getFamily().children.map((c) => c.name)).toEqual(['Asha', 'Bala'])
    expect(localStorage.getItem(FAMILY_KEY)).toContain('Bala')
    await new Promise((r) => setTimeout(r, 1700)) // the debounced save
    const saved = fake.docs.get('users/u1/apps/kidzzone')
    expect(Object.values(saved.children).map((c: Any) => c.profile.name).sort()).toEqual(['Asha', 'Bala'])
    expect(JSON.stringify(saved)).not.toContain('example.com') // only names, ages and progress
  })

  it('friendly errors: email in use, weak password, wrong password', async () => {
    await createAccount('p@example.com', 'long-enough-1')
    await tick()
    await signOut()
    expect(await createAccount('p@example.com', 'another-pass-2')).toBe(false)
    expect(cloud.get().error).toMatch(/already an account/)
    expect(await createAccount('q@example.com', 'short')).toBe(false)
    expect(cloud.get().error).toMatch(/at least 8 characters/)
    expect(await signInWithEmail('p@example.com', 'nope-nope-nope')).toBe(false)
    expect(cloud.get().error).toMatch(/do not match/)
    expect(await signInWithEmail('p@example.com', 'long-enough-1')).toBe(true)
  })

  it('sends a reset email and says so without revealing whether the account exists', async () => {
    expect(await sendReset(' who@example.com ')).toBe(true)
    expect(fake.resets).toEqual(['who@example.com'])
    expect(cloud.get().notice).toMatch(/If there is an account/)
  })

  it('changes the password after checking the current one', async () => {
    await createAccount('p@example.com', 'long-enough-1')
    await tick()
    expect(await changePassword('wrong-one-123', 'brand-new-pass')).toBe(false)
    expect(await changePassword('long-enough-1', 'brand-new-pass')).toBe(true)
    expect(fake.users.get('p@example.com')!.pw).toBe('brand-new-pass')
  })

  it('deletes the saved data and the sign-in, and keeps this device’s progress', async () => {
    await createAccount('p@example.com', 'long-enough-1')
    await tick()
    await tick()
    addChildLater({ name: 'Asha', ageBand: '7-9', avatar: 'teal' })
    expect(await deleteAccount('long-enough-1')).toBe(true)
    expect(fake.docs.has('users/u1/apps/kidzzone')).toBe(false)
    expect(fake.users.size).toBe(0)
    expect(cloud.get().user).toBeNull()
    expect(getFamily().children).toHaveLength(1)
  })

  it('maps the address and offline errors to plain words', () => {
    expect(friendly({ code: 'auth/unauthorized-domain' })).toMatch(/isn't set up for this address yet/)
    expect(friendly({ code: 'auth/network-request-failed' })).toMatch(/No internet/)
  })
})
