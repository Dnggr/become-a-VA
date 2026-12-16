import { describe, expect, it } from 'vitest'
import { PASS_MARK, isBetter, scoreTicket, type TicketAttempt, type TicketScore } from '../src/lib/scoring'
import type { Action, Ticket } from '../src/types'

const act = (id: string, value: Action['value'], extra: Partial<Action> = {}): Action => ({
  id,
  label: id,
  kind: 'ask',
  reveals: `${id} reply`,
  fact: value === 'key' ? `${id} fact` : undefined,
  value,
  ...extra,
})

const ticket: Ticket = {
  id: 'fx',
  title: 'Fixture',
  level: 'easy',
  customer: { name: 'Test', mood: 'calm', device: 'PC' },
  message: 'Help',
  actions: [
    act('k1', 'key'),
    act('k2', 'key'),
    act('n1', 'neutral'),
    ...['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7'].map((id) => act(id, 'useless')),
    act('bad', 'useless', { critical: true }),
  ],
  causes: [
    { id: 'c-ok', label: 'Right cause' },
    { id: 'c-no', label: 'Wrong cause' },
  ],
  correctCause: 'c-ok',
  fixes: [
    { id: 'f-ok', label: 'Right fix', why: 'It works.' },
    { id: 'f-no', label: 'Wrong fix', why: 'Does nothing.' },
    { id: 'f-crit', label: 'Dangerous fix', why: 'Never reset without verifying identity.', critical: true },
  ],
  correctFix: 'f-ok',
  priority: 'P3',
  escalate: false,
  sampleReply: 'reply',
  sampleNote: 'note',
  review: 'draft',
  sources: [],
}

const all = (n: boolean) => Array(5).fill(n) as boolean[]
const perfect: TicketAttempt = {
  taken: ['k1', 'k2'],
  priority: 'P3',
  cause: 'c-ok',
  fix: 'f-ok',
  escalate: false,
  replyChecks: all(true),
  noteChecks: all(true),
}

describe('scoreTicket', () => {
  it('perfect attempt scores 100 and passes', () => {
    const s = scoreTicket(ticket, perfect)
    expect(s.total).toBe(100)
    expect(s.passed).toBe(true)
    expect(s.criticals).toEqual([])
    expect(s.missedKey).toEqual([])
  })

  it('critical action fails even at high score', () => {
    const s = scoreTicket(ticket, { ...perfect, taken: ['k1', 'k2', 'bad'] })
    expect(s.criticals).toHaveLength(1)
    expect(s.total).toBeGreaterThanOrEqual(PASS_MARK)
    expect(s.passed).toBe(false)
  })

  it('critical fix fails and reports its why', () => {
    const s = scoreTicket(ticket, { ...perfect, fix: 'f-crit' })
    expect(s.criticals[0]).toBe('Never reset without verifying identity.')
    expect(s.passed).toBe(false)
  })

  it('wrong escalation is critical only when escalateCritical', () => {
    const wrong = { ...perfect, escalate: true }
    expect(scoreTicket(ticket, wrong).criticals).toEqual([])
    expect(scoreTicket(ticket, wrong).priorityEscalation).toBe(10)
    expect(scoreTicket({ ...ticket, escalateCritical: true }, wrong).criticals).toHaveLength(1)
  })

  it('useless penalty caps at 10', () => {
    const s = scoreTicket(ticket, { ...perfect, taken: ['k1', 'k2', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6'] })
    expect(s.penalty).toBe(10)
    expect(s.uselessTaken).toHaveLength(6)
    expect(s.total).toBe(90)
  })

  it('neutral actions cost nothing', () => {
    expect(scoreTicket(ticket, { ...perfect, taken: ['k1', 'k2', 'n1'] }).total).toBe(100)
  })

  it('half the key actions gives 10 investigation points', () => {
    const s = scoreTicket(ticket, { ...perfect, taken: ['k1'] })
    expect(s.investigation).toBe(10)
    expect(s.missedKey.map((a) => a.id)).toEqual(['k2'])
  })

  it('unanswered choices score 0 for those parts', () => {
    const s = scoreTicket(ticket, { ...perfect, priority: null, cause: null, fix: null, escalate: null })
    expect([s.cause, s.fix, s.priorityEscalation]).toEqual([0, 0, 0])
    expect(s.total).toBe(40)
  })

  it('total never below 0', () => {
    const s = scoreTicket(ticket, {
      taken: ['u1', 'u2', 'u3', 'u4', 'u5'],
      priority: null,
      cause: null,
      fix: null,
      escalate: null,
      replyChecks: all(false),
      noteChecks: all(false),
    })
    expect(s.total).toBe(0)
  })

  it('75 passes, just under fails', () => {
    // Points move in steps of 2 here, so 73 is the closest score under the mark.
    const base = { ...perfect, cause: 'c-no' }
    expect(scoreTicket(ticket, base).total).toBe(PASS_MARK)
    expect(scoreTicket(ticket, base).passed).toBe(true)
    const under = scoreTicket(ticket, { ...base, replyChecks: [true, true, true, true, false] })
    expect(under.total).toBe(73)
    expect(under.passed).toBe(false)
  })
})

describe('isBetter', () => {
  const score = (total: number, passed: boolean) => ({ total, passed }) as TicketScore

  it('anything beats undefined', () => {
    expect(isBetter(score(0, false), undefined)).toBe(true)
  })
  it('a pass beats a higher-scoring fail', () => {
    expect(isBetter(score(80, true), score(90, false))).toBe(true)
    expect(isBetter(score(90, false), score(80, true))).toBe(false)
  })
  it('higher total wins within the same status', () => {
    expect(isBetter(score(90, true), score(80, true))).toBe(true)
    expect(isBetter(score(80, true), score(80, true))).toBe(false)
  })
})
