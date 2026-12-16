import { describe, expect, it } from 'vitest'
import { newProgress, type Progress } from '../src/lib/progressModel'
import { memoryStore } from '../src/lib/progressStore'

const ana = { uid: 'ana', name: 'Ana', email: 'ana@gmail.com' }
const record = { best: 90, passed: true, critical: false }

describe('memoryStore', () => {
  it('ensure creates a new progress once', async () => {
    const store = memoryStore()
    await store.ensure(ana)
    await store.saveTicket('ana', 't1', record)
    await store.ensure(ana)
    const seen: Progress[] = []
    store.watch(ana, (p) => seen.push(p))
    expect(seen.at(-1)?.tickets.t1).toEqual(record)
  })

  it('watch emits the current progress, then again after saveTicket', async () => {
    const store = memoryStore()
    await store.ensure(ana)
    const seen: Progress[] = []
    store.watch(ana, (p) => seen.push(p))
    expect(seen).toEqual([newProgress(ana)])
    await store.saveTicket('ana', 't4', record)
    expect(seen.at(-1)?.tickets).toEqual({ t4: record })
  })

  it('saveName updates the name', async () => {
    const store = memoryStore()
    await store.ensure(ana)
    const seen: Progress[] = []
    store.watch(ana, (p) => seen.push(p))
    await store.saveName('ana', 'Ana Reyes')
    expect(seen.at(-1)?.name).toBe('Ana Reyes')
  })

  it('unsubscribe stops updates', async () => {
    const store = memoryStore()
    await store.ensure(ana)
    const seen: Progress[] = []
    const stop = store.watch(ana, (p) => seen.push(p))
    stop()
    await store.saveTicket('ana', 't4', record)
    expect(seen).toHaveLength(1)
  })

  it('seeded progress is returned as is', () => {
    const seeded = { ...newProgress(ana), tickets: { t1: record } }
    const store = memoryStore({ ana: seeded })
    const seen: Progress[] = []
    store.watch(ana, (p) => seen.push(p))
    expect(seen[0]).toEqual(seeded)
  })
})
