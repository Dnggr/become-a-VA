import type { Ticket } from '../types'
import { t1 } from './tickets/t1'
import { t2 } from './tickets/t2'
import { t3 } from './tickets/t3'
import { t4 } from './tickets/t4'
import { t5 } from './tickets/t5'
import { t6 } from './tickets/t6'
import { t7 } from './tickets/t7'

// Track order. One file per ticket in ./tickets/.
export const tickets: Ticket[] = [t1, t2, t3, t4, t5, t6, t7]

export function getTicket(id: string): Ticket | undefined {
  return tickets.find((t) => t.id === id)
}
