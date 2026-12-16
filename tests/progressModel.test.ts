import { describe, expect, it } from 'vitest'
import { cleanProgress, displayName, isBetterRecord, newProgress, toRecord } from '../src/lib/progressModel'
import type { TicketScore } from '../src/lib/scoring'

const fallback = { name: 'Ana', email: 'ana.reyes@gmail.com' }

describe('displayName', () => {
  it('falls back to the part of the email before @', () => {
    expect(displayName('', 'ana.reyes@gmail.com')).toBe('ana.reyes')
    expect(displayName(null, 'ana.reyes@gmail.com')).toBe('ana.reyes')
    expect(displayName('   ', 'ana.reyes@gmail.com')).toBe('ana.reyes')
  })
  it('trims and caps at 80 characters', () => {
    expect(displayName('  Ana  ', 'a@b.c')).toBe('Ana')
    expect(displayName('x'.repeat(100), 'a@b.c')).toHaveLength(80)
  })
})

describe('cleanProgress', () => {
  it.each([undefined, null, 'x', [], 42])('returns a new progress for %j', (raw) => {
    expect(cleanProgress(raw, fallback)).toEqual(newProgress(fallback))
  })

  it('keeps valid tickets and drops bad ones', () => {
    const p = cleanProgress(
      { tickets: { t1: { best: 80, passed: true, critical: false }, t2: { best: 'x' }, t3: null } },
      fallback,
    )
    expect(p.tickets).toEqual({ t1: { best: 80, passed: true, critical: false } })
  })

  it('drops non-finite or out-of-range scores', () => {
    const bad = (best: number) => ({ best, passed: false, critical: false })
    const p = cleanProgress({ tickets: { a: bad(NaN), b: bad(-5), c: bad(101), d: bad(Infinity), e: bad(0) } }, fallback)
    expect(Object.keys(p.tickets)).toEqual(['e'])
  })

  it('bad name falls back; good name is kept', () => {
    expect(cleanProgress({ name: 7 }, fallback).name).toBe('Ana')
    expect(cleanProgress({ name: 'Ana Reyes' }, fallback).name).toBe('Ana Reyes')
  })

  it('keeps the email from the signed-in account, not the document', () => {
    expect(cleanProgress({ email: 'x@y.z' }, fallback).email).toBe('ana.reyes@gmail.com')
  })

  it('cleans the other sections', () => {
    const p = cleanProgress(
      {
        lessons: { l1: { best: 4, passed: true }, l2: 'no' },
        shift: { best: 90, passed: true, critical: false },
        interview: { q1: true, q2: 'yes' },
        portfolio: ['t4', 5, 't1'],
      },
      fallback,
    )
    expect(p.lessons).toEqual({ l1: { best: 4, passed: true } })
    expect(p.shift).toEqual({ best: 90, passed: true, critical: false })
    expect(p.interview).toEqual({ q1: true })
    expect(p.portfolio).toEqual(['t4', 't1'])
    expect(cleanProgress({ shift: 'bad' }, fallback).shift).toBeNull()
  })
})

describe('toRecord', () => {
  it('records a critical 90 as a failed critical attempt', () => {
    const score = { total: 90, passed: false, criticals: ['Restarted the router'] } as TicketScore
    expect(toRecord(score)).toEqual({ best: 90, passed: false, critical: true })
  })
})

describe('isBetterRecord', () => {
  const r = (best: number, passed: boolean) => ({ best, passed, critical: false })
  it('anything beats undefined', () => expect(isBetterRecord(r(0, false), undefined)).toBe(true))
  it('a pass beats a higher fail', () => {
    expect(isBetterRecord(r(76, true), r(90, false))).toBe(true)
    expect(isBetterRecord(r(90, false), r(76, true))).toBe(false)
  })
  it('higher wins within the same status; equal is not better', () => {
    expect(isBetterRecord(r(90, true), r(80, true))).toBe(true)
    expect(isBetterRecord(r(80, true), r(80, true))).toBe(false)
  })
})
