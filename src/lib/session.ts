import type { Action, Ticket } from '../types'

export type ChatLine = { from: 'customer' | 'you'; text: string }
export type Session = { taken: string[]; chat: ChatLine[]; facts: string[] }

export function startSession(ticket: Ticket): Session {
  return { taken: [], chat: [{ from: 'customer', text: ticket.message }], facts: [] }
}

function apply(s: Session, action: Action): Session {
  const chat: ChatLine[] =
    action.kind === 'ask'
      ? [...s.chat, { from: 'you', text: action.label }, { from: 'customer', text: action.reveals }]
      : s.chat
  // A check's result has nowhere else to show, so it lands in facts even without a short fact.
  const fact = action.fact ?? (action.kind === 'check' ? action.reveals : undefined)
  return { taken: [...s.taken, action.id], chat, facts: fact ? [...s.facts, fact] : s.facts }
}

export function takeAction(ticket: Ticket, s: Session, actionId: string): Session {
  const action = ticket.actions.find((a) => a.id === actionId)
  if (!action || s.taken.includes(actionId)) return s
  return apply(s, action)
}

const firstWord = (text: string) => text.trim().toLowerCase().split(/\s+/)[0] ?? ''

// These change the PC (they are the fix), so they never count as the read-only check.
const FIX_ARGS = ['/release', '/renew', '/flushdns']

export function runCommand(ticket: Ticket, s: Session, input: string): Session {
  const typed = firstWord(input)
  if (!typed) return s
  const args = input.trim().toLowerCase().split(/\s+/).slice(1)
  if (args.some((a) => FIX_ARGS.includes(a))) return s
  const action = ticket.actions.find((a) => a.command && firstWord(a.command) === typed && !s.taken.includes(a.id))
  return action ? apply(s, action) : s
}
