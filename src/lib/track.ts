import type { Progress } from './progressModel'
import type { Ticket } from '../types'

// The first ticket, in track order, that has not been passed yet.
export function nextTicket(tickets: Ticket[], progress: Progress): Ticket | undefined {
  return tickets.find((t) => !progress.tickets[t.id]?.passed)
}
