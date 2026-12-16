import type { Ticket } from '../types'
import { t1 } from './tickets/t1'
import { t2 } from './tickets/t2'
import { t3 } from './tickets/t3'
import { t4 } from './tickets/t4'

// Track order. One file per ticket in ./tickets/.
export const tickets: Ticket[] = [t1, t2, t3, t4]

export function getTicket(id: string): Ticket | undefined {
  return tickets.find((t) => t.id === id)
}
