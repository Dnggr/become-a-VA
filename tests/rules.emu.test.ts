import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest'

const ADMIN = 'ADMIN_UID_PLACEHOLDER'
let env: RulesTestEnvironment

const validDoc = (email: string, name = 'Ana') => ({
  name,
  email,
  createdAt: serverTimestamp(),
  lastActive: serverTimestamp(),
  lessons: {},
  tickets: {},
  shift: null,
  interview: {},
  portfolio: [],
})

const as = (uid: string, email = `${uid}@gmail.com`) => env.authenticatedContext(uid, { email }).firestore()

async function seed(uid: string) {
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), 'users', uid), validDoc(`${uid}@gmail.com`))
  })
}

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-shift-ready',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  })
})
beforeEach(() => env.clearFirestore())
afterAll(() => env.cleanup())

describe('users/{uid} rules', () => {
  it('student creates and reads own doc', async () => {
    const db = as('ana')
    await assertSucceeds(setDoc(doc(db, 'users', 'ana'), validDoc('ana@gmail.com')))
    await assertSucceeds(getDoc(doc(db, 'users', 'ana')))
  })

  it("student cannot read another student's doc", async () => {
    await seed('ben')
    await assertFails(getDoc(doc(as('ana'), 'users', 'ben')))
  })

  it('student cannot list users', async () => {
    await seed('ana')
    await assertFails(getDocs(collection(as('ana'), 'users')))
  })

  it('signed-out user cannot read', async () => {
    await seed('ana')
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'users', 'ana')))
  })

  it("create with someone else's email fails", async () => {
    await assertFails(setDoc(doc(as('ana'), 'users', 'ana'), validDoc('ben@gmail.com')))
  })

  it('creating a doc for another uid fails', async () => {
    await assertFails(setDoc(doc(as('ana'), 'users', 'ben'), validDoc('ana@gmail.com')))
  })

  it('update of email or createdAt fails', async () => {
    await seed('ana')
    const ref = doc(as('ana'), 'users', 'ana')
    await assertFails(updateDoc(ref, { email: 'other@gmail.com' }))
    await assertFails(updateDoc(ref, { createdAt: serverTimestamp() }))
  })

  it('update with an extra field fails', async () => {
    await seed('ana')
    await assertFails(updateDoc(doc(as('ana'), 'users', 'ana'), { admin: true }))
  })

  it('name longer than 80 or empty fails', async () => {
    await seed('ana')
    const ref = doc(as('ana'), 'users', 'ana')
    await assertFails(updateDoc(ref, { name: 'x'.repeat(81) }))
    await assertFails(updateDoc(ref, { name: '' }))
    await assertSucceeds(updateDoc(ref, { name: 'x'.repeat(80) }))
  })

  it('wrong field types fail', async () => {
    await seed('ana')
    const ref = doc(as('ana'), 'users', 'ana')
    await assertFails(updateDoc(ref, { tickets: 'lots' }))
    await assertFails(updateDoc(ref, { portfolio: {} }))
    await assertFails(updateDoc(ref, { shift: 5 }))
  })

  it('dot-path ticket update succeeds', async () => {
    await seed('ana')
    await assertSucceeds(
      updateDoc(doc(as('ana'), 'users', 'ana'), {
        'tickets.t4': { best: 100, passed: true, critical: false },
        lastActive: serverTimestamp(),
      }),
    )
  })

  it("admin can read and list, but cannot update another student's doc", async () => {
    await seed('ana')
    const db = as(ADMIN, 'admin@gmail.com')
    await assertSucceeds(getDoc(doc(db, 'users', 'ana')))
    await assertSucceeds(getDocs(collection(db, 'users')))
    await assertFails(updateDoc(doc(db, 'users', 'ana'), { name: 'Hacked' }))
  })

  it('nobody can delete', async () => {
    await seed('ana')
    await assertFails(deleteDoc(doc(as('ana'), 'users', 'ana')))
    await assertFails(deleteDoc(doc(as(ADMIN, 'admin@gmail.com'), 'users', 'ana')))
  })

  it('other collections are closed', async () => {
    await assertFails(setDoc(doc(as('ana'), 'notes', 'x'), { a: 1 }))
  })
})
