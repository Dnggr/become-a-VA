import { describe, expect, it } from 'vitest'
import { getTicket, tickets } from '../src/content/tickets'
import { run } from '../src/components/terminalSim'
import { scoreTicket, type TicketAttempt } from '../src/lib/scoring'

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
  ['t3', 'P1', true, true, ['reset-and-send', 'ignore']],
  ['t5', 'P3', false, false, []],
  ['t6', 'P3', false, false, ['delete-files', 'reinstall-windows']],
  ['t7', 'P1', true, true, ['just-delete', 'antivirus-only', 'reply-sender']],
  ['t8', 'P2', false, false, []],
  ['t9', 'P1', true, false, ['close-duplicates']],
  ['t10', 'P2', false, false, ['reinstall-vpn']],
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

describe('track', () => {
  it('tickets are t1…t10 in order', () => {
    expect(tickets.map((t) => t.id)).toEqual(['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 't9', 't10'])
  })

  it('t5 has a terminal where ping 8.8.8.8 works and nslookup fails', () => {
    const pc = getTicket('t5')!.terminal!
    expect(run(pc, 'ping 8.8.8.8').join('\n')).toContain('Received = 4')
    expect(run(pc, 'nslookup example.com').join('\n')).toContain('timed out')
  })

  it('t9: promising an exact repair time is a wrong fix, not a critical one', () => {
    const promise = getTicket('t9')!.fixes.find((f) => f.id === 'promise-time')
    expect(promise).toBeDefined()
    expect(promise!.critical).toBeFalsy()
  })
})

describe.each(tickets.map((t) => [t.id, t] as const))('ticket %s scoring', (_, t) => {
  const perfect: TicketAttempt = {
    taken: t.actions.filter((a) => a.value === 'key').map((a) => a.id),
    priority: t.priority,
    cause: t.correctCause,
    fix: t.correctFix,
    escalate: t.escalate,
    replyChecks: Array(5).fill(true),
    noteChecks: Array(5).fill(true),
  }

  it('a perfect play scores 100 and passes', () => {
    const s = scoreTicket(t, perfect)
    expect(s.total).toBe(100)
    expect(s.passed).toBe(true)
  })

  it('every critical fix fails the ticket', () => {
    for (const f of t.fixes.filter((x) => x.critical))
      expect(scoreTicket(t, { ...perfect, fix: f.id }).passed, f.id).toBe(false)
  })
})

describe('README scenarios the review found missing', () => {
  const key = (id: string, action: string) => getTicket(id)!.actions.find((a) => a.id === action)
  it('t7 asks whether she approved a sign-in prompt or shared a code', () => {
    expect(key('t7', 'mfa-prompt')?.value).toBe('key')
  })
  it('t10 is the angry third contact: read the old tickets, apologize and take ownership', () => {
    const t = getTicket('t10')!
    expect(t.message).toMatch(/three times/i)
    expect(key('t10', 'old-tickets')?.value).toBe('key')
    expect(t.sampleReply).toMatch(/sorry/i)
    expect(t.sampleNote).toMatch(/follow up tomorrow/i)
  })
  it('t8: a mailbox full enough to bounce mail cannot send either (Exchange Online limits)', () => {
    expect(getTicket('t8')!.message).not.toMatch(/can still send/i)
    expect(key('t8', 'send-or-receive')?.reveals).toMatch(/can't send|cannot send|won't send/i)
  })
})
