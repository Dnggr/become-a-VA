import { describe, expect, it } from 'vitest'
import { getTicket, tickets } from '../src/content/tickets'

const ids = (list: { id: string }[]) => list.map((x) => x.id)
const unique = (list: string[]) => new Set(list).size === list.length

describe.each(tickets.map((t) => [t.id, t] as const))('ticket %s', (_, ticket) => {
  it('correctCause and correctFix exist in choices', () => {
    expect(ids(ticket.causes)).toContain(ticket.correctCause)
    expect(ids(ticket.fixes)).toContain(ticket.correctFix)
  })

  it('action, cause and fix ids are unique within a ticket', () => {
    expect(unique(ids(ticket.actions))).toBe(true)
    expect(unique(ids(ticket.causes))).toBe(true)
    expect(unique(ids(ticket.fixes))).toBe(true)
  })

  it('has a "How a pro solves it" walkthrough of at least 3 steps', () => {
    expect(ticket.walkthrough.length).toBeGreaterThanOrEqual(3)
  })

  it('every key action has a fact', () => {
    for (const a of ticket.actions.filter((a) => a.value === 'key')) expect(a.fact, a.id).toBeTruthy()
  })

  it('every command action has a terminal scenario on its ticket', () => {
    if (ticket.actions.some((a) => a.command)) expect(ticket.terminal).toBeDefined()
  })

  it('sourced or expert items list at least one source with an https url', () => {
    if (ticket.review === 'draft') return
    expect(ticket.sources.length).toBeGreaterThan(0)
    for (const s of ticket.sources) expect(s.url).toMatch(/^https:\/\//)
  })
})

describe('getTicket', () => {
  it('returns Ticket 4 by id and undefined for unknown ids', () => {
    expect(getTicket('t4')?.title).toBe('Connected but no internet')
    expect(getTicket('nope')).toBeUndefined()
  })
})

describe('Ticket 4 harmful fixes', () => {
  it('restarting the office router and copying a coworker IP are critical mistakes', () => {
    const t4 = getTicket('t4')!
    const critical = t4.fixes.filter((f) => f.critical).map((f) => f.id)
    expect(critical).toEqual(expect.arrayContaining(['restart-router', 'copy-static-ip']))
    expect(t4.fixes.find((f) => f.id === t4.correctFix)?.critical).toBeFalsy()
  })

  it('renewing in the terminal gives a working address', () => {
    expect(getTicket('t4')!.terminal?.afterRenew?.gateway).toBeTruthy()
  })
})

// Pinned in the Phase 2 plan: priority, escalation, and which fixes are critical mistakes.
type Row = [id: string, priority: string, escalate: boolean, escalateCritical: boolean, criticalFixes: string[]]
const PINNED: Row[] = [
  ['t1', 'P3', false, false, []],
  ['t2', 'P3', false, false, []],
  ['t3', 'P1', true, true, ['reset-and-send']],
  ['t5', 'P3', false, false, []],
  ['t6', 'P3', false, false, ['delete-files']],
  ['t7', 'P1', true, true, ['just-delete']],
]

describe.each(PINNED)('ticket %s rules', (id, priority, escalate, escalateCritical, criticalFixes) => {
  it('has the pinned priority, escalation and critical fixes', () => {
    const t = getTicket(id)
    expect(t, id).toBeDefined()
    expect(t!.priority).toBe(priority)
    expect(t!.escalate).toBe(escalate)
    expect(Boolean(t!.escalateCritical)).toBe(escalateCritical)
    const critical = t!.fixes.filter((f) => f.critical).map((f) => f.id)
    expect(critical).toEqual(expect.arrayContaining(criticalFixes))
    expect(t!.fixes.find((f) => f.id === t!.correctFix)?.critical).toBeFalsy()
  })

  it('has enough choices to make the student think', () => {
    const t = getTicket(id)!
    expect(t.actions.filter((a) => a.value === 'neutral').length).toBeGreaterThanOrEqual(2)
    expect(t.actions.filter((a) => a.value === 'useless').length).toBeGreaterThanOrEqual(2)
    expect(t.causes.length).toBeGreaterThanOrEqual(4)
    expect(t.fixes.length).toBeGreaterThanOrEqual(4)
    expect(t.walkthrough.length).toBeGreaterThanOrEqual(4)
  })
})

describe('ticket t5 terminal', () => {
  it('has a DNS terminal whose renew keeps the same settings', () => {
    const t = getTicket('t5')!
    expect(t.terminal?.dnsWorks).toBe(false)
    const { afterRenew, ...pc } = t.terminal!
    expect(afterRenew).toEqual(pc)
  })
})
