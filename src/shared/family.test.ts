import { describe, expect, it } from 'vitest'
import { mergeAll } from './cloudMerge'
import { emptyFamily, freshSaves, matchChildren, planFamilySync, profileOf, switchPlan, withChild, type Child, type Family } from './family'
import { emptyState, STORAGE_KEY } from './store'

const kid = (id: string, name: string): Child => ({ id, name, ageBand: '7-9', avatar: 'teal', createdAt: 1 })
const saves = (name: string, xp: number, extra: Record<string, string> = {}) => {
  const s = emptyState()
  s.profile = { name, ageBand: '7-9', avatar: 'teal', createdAt: 1 }
  s.worlds.brain = { ...s.worlds.brain, xp, plays: xp ? 1 : 0 }
  return { [STORAGE_KEY]: JSON.stringify(s), ...extra }
}
const merge = (l: Record<string, string>, c: Record<string, string>) => mergeAll(l, c).merged

describe('family: several children', () => {
  it('switching stashes the playing child and loads the other one', () => {
    let f: Family = withChild(withChild(emptyFamily(), kid('a', 'Asha')), kid('b', 'Bala'))
    f = { ...f, active: 'a' }
    const asha = saves('Asha', 50, { 'braingym:v1': 'ASHA' })
    const p1 = switchPlan(f, asha, 'b')
    expect(p1.family.active).toBe('b')
    expect(p1.family.stash.a).toEqual(asha)
    expect(profileOf(p1.live)?.name).toBe('Bala') // a new child starts with only a profile
    expect(p1.live['braingym:v1']).toBeUndefined()
    const p2 = switchPlan(p1.family, { ...p1.live, 'braingym:v1': 'BALA' }, 'a')
    expect(p2.live).toEqual(asha)
    expect(p2.family.stash.b['braingym:v1']).toBe('BALA')
    expect(p2.family.stash.a).toBeUndefined()
  })

  it('a new child gets a profile and nothing else', () => {
    const s = JSON.parse(freshSaves(kid('x', 'Meera'))[STORAGE_KEY])
    expect(s.profile.name).toBe('Meera')
    expect(s.imported).toContain('__first-run') // no first-run import of another child's old app saves
  })

  it('matches children by id, then by name', () => {
    const m = matchChildren([kid('l1', 'Asha'), kid('same', 'Ravi'), kid('l3', 'New')], [kid('c1', ' asha '), kid('same', 'Ravi K')])
    expect(m.get('l1')).toBe('c1')
    expect(m.get('same')).toBe('same')
    expect(m.has('l3')).toBe(false)
  })
})

describe('family account sync', () => {
  it('a device that played before signing in joins the account child with the same name, keeping the higher progress', () => {
    const f: Family = { ...withChild(emptyFamily(), kid('local', 'Asha')), active: 'local' }
    const live = saves('Asha', 200)
    const plan = planFamilySync(f, live, { children: { c1: { profile: kid('c1', 'Asha'), data: saves('Asha', 40) }, c2: { profile: kid('c2', 'Bala'), data: saves('Bala', 10) } } }, merge)
    expect(plan.family.active).toBe('c1')
    expect(plan.family.children.map((c) => c.id).sort()).toEqual(['c1', 'c2'])
    expect(JSON.parse(plan.children.c1.data[STORAGE_KEY]).worlds.brain.xp).toBe(200)
    expect(plan.family.stash.c2).toEqual(saves('Bala', 10))
    expect(Object.keys(plan.children).sort()).toEqual(['c1', 'c2'])
  })

  it('a new device with no child lists the account children and waits for a choice', () => {
    const plan = planFamilySync(emptyFamily(), {}, { children: { c1: { profile: kid('c1', 'Asha'), data: saves('Asha', 40) } } }, merge)
    expect(plan.family.active).toBeNull()
    expect(plan.family.children).toHaveLength(1)
    expect(plan.changed).toBe(false)
  })

  it('reads an account from before family accounts as one child', () => {
    const plan = planFamilySync(emptyFamily(), {}, { data: saves('Asha', 90) }, merge)
    expect(plan.family.children[0]).toMatchObject({ id: 'main', name: 'Asha' })
    expect(plan.children.main.data).toEqual(saves('Asha', 90))
  })

  it('an empty account gets this device’s children', () => {
    const f: Family = { ...withChild(withChild(emptyFamily(), kid('a', 'Asha')), kid('b', 'Bala')), active: 'a', stash: { b: saves('Bala', 5) } }
    const plan = planFamilySync(f, saves('Asha', 1), {}, merge)
    expect(Object.keys(plan.children).sort()).toEqual(['a', 'b'])
    expect(plan.children.b.data).toEqual(saves('Bala', 5))
    expect(plan.changed).toBe(false)
  })
})
