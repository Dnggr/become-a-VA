import type { Action, Priority, Ticket } from '../types'

export const PASS_MARK = 75

export type TicketAttempt = {
  taken: string[]
  priority: Priority | null
  cause: string | null
  fix: string | null
  escalate: boolean | null
  replyChecks: boolean[]
  noteChecks: boolean[]
}

export type TicketScore = {
  investigation: number
  cause: number
  fix: number
  priorityEscalation: number
  writing: number
  penalty: number
  total: number
  passed: boolean
  criticals: string[]
  missedKey: Action[]
  uselessTaken: Action[]
}

const ticked = (checks: boolean[]) => checks.filter(Boolean).length

function criticalReasons(ticket: Ticket, attempt: TicketAttempt): string[] {
  const reasons = ticket.actions
    .filter((a) => a.critical && attempt.taken.includes(a.id))
    .map((a) => `You should not have done this: ${a.label}`)
  const fix = ticket.fixes.find((f) => f.id === attempt.fix)
  if (fix?.critical) reasons.push(fix.why)
  if (ticket.escalateCritical && attempt.escalate !== ticket.escalate)
    reasons.push(ticket.escalate ? 'This ticket had to be escalated.' : 'This ticket should not have been escalated.')
  return reasons
}

export function scoreTicket(ticket: Ticket, attempt: TicketAttempt): TicketScore {
  const key = ticket.actions.filter((a) => a.value === 'key')
  const keyTaken = key.filter((a) => attempt.taken.includes(a.id)).length
  const uselessTaken = ticket.actions.filter((a) => a.value === 'useless' && attempt.taken.includes(a.id))

  const investigation = key.length ? Math.round((20 * keyTaken) / key.length) : 20
  const cause = attempt.cause === ticket.correctCause ? 25 : 0
  const fix = attempt.fix === ticket.correctFix ? 20 : 0
  const priorityEscalation =
    (attempt.priority === ticket.priority ? 10 : 0) + (attempt.escalate === ticket.escalate ? 5 : 0)
  const writing = 2 * (ticked(attempt.replyChecks) + ticked(attempt.noteChecks))
  const penalty = Math.min(10, 2 * uselessTaken.length)
  const total = Math.max(0, investigation + cause + fix + priorityEscalation + writing - penalty)
  const criticals = criticalReasons(ticket, attempt)

  return {
    investigation,
    cause,
    fix,
    priorityEscalation,
    writing,
    penalty,
    total,
    passed: total >= PASS_MARK && criticals.length === 0,
    criticals,
    missedKey: key.filter((a) => !attempt.taken.includes(a.id)),
    uselessTaken,
  }
}

// A pass always beats a fail; within the same status the higher total wins.
export function isBetter(next: TicketScore, current: TicketScore | undefined): boolean {
  if (!current) return true
  if (next.passed !== current.passed) return next.passed
  return next.total > current.total
}
