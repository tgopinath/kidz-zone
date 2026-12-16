import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { VIDEOS } from './videos.generated'

const pub = path.resolve(__dirname, '../../../public')

describe('KidZone videos', () => {
  it('has rendered clips', () => {
    expect(VIDEOS.length).toBeGreaterThanOrEqual(5)
  })
  it.each(VIDEOS.map((v) => [v.id, v]))('%s: video and poster are in public/, small, with words', (_, v) => {
    const file = path.join(pub, v.src)
    expect(fs.existsSync(file)).toBe(true)
    expect(fs.statSync(file).size).toBeLessThan(1.5 * 1024 * 1024)
    expect(fs.existsSync(path.join(pub, v.poster))).toBe(true)
    expect(v.words.length).toBeGreaterThan(0)
    expect(v.seconds).toBeGreaterThan(10)
  })
  it('ids are unique', () => {
    expect(new Set(VIDEOS.map((v) => v.id)).size).toBe(VIDEOS.length)
  })
})
