import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, getDoc } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { firestoreStore } from '../src/lib/firebase'
import type { Progress } from '../src/lib/progressModel'

const ana = { uid: 'ana', name: 'Ana', email: 'ana@gmail.com' }
let env: RulesTestEnvironment
const anaDb = () => env.authenticatedContext('ana', { email: 'ana@gmail.com' }).firestore()

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-shift-ready',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  })
})
beforeEach(() => env.clearFirestore())
afterAll(() => env.cleanup())

describe('firestoreStore (rules on)', () => {
  it('ensure creates a doc that passes the rules', async () => {
    const db = anaDb()
    await firestoreStore(db).ensure(ana)
    const snap = await getDoc(doc(db, 'users', 'ana'))
    expect(snap.data()).toMatchObject({ name: 'Ana', email: 'ana@gmail.com', tickets: {}, shift: null, portfolio: [] })
  })

  it('ensure twice keeps createdAt', async () => {
    const db = anaDb()
    const store = firestoreStore(db)
    await store.ensure(ana)
    const first = (await getDoc(doc(db, 'users', 'ana'))).get('createdAt')
    await store.ensure(ana)
    expect((await getDoc(doc(db, 'users', 'ana'))).get('createdAt')).toEqual(first)
  })

  it('saveTicket writes only tickets.<id> and keeps other tickets', async () => {
    const db = anaDb()
    const store = firestoreStore(db)
    await store.ensure(ana)
    await store.saveTicket('ana', 't1', { best: 80, passed: true, critical: false })
    await store.saveTicket('ana', 't4', { best: 100, passed: true, critical: false })
    expect((await getDoc(doc(db, 'users', 'ana'))).get('tickets')).toEqual({
      t1: { best: 80, passed: true, critical: false },
      t4: { best: 100, passed: true, critical: false },
    })
  })

  it('saveName updates the name within the rules', async () => {
    const db = anaDb()
    const store = firestoreStore(db)
    await store.ensure(ana)
    await store.saveName('ana', 'Ana Reyes')
    expect((await getDoc(doc(db, 'users', 'ana'))).get('name')).toBe('Ana Reyes')
  })

  it('watch delivers cleaned progress', async () => {
    const db = anaDb()
    const store = firestoreStore(db)
    await store.ensure(ana)
    await store.saveTicket('ana', 't4', { best: 100, passed: true, critical: false })
    const progress = await new Promise<Progress>((resolve) => {
      const stop = store.watch(ana, (p) => {
        if (p.tickets.t4) {
          stop()
          resolve(p)
        }
      })
    })
    expect(progress.tickets.t4).toEqual({ best: 100, passed: true, critical: false })
    expect(progress.email).toBe('ana@gmail.com')
  })
})
