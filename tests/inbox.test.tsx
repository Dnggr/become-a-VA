import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { tickets } from '../src/content/tickets'
import { newProgress } from '../src/lib/progressModel'
import { memoryStore } from '../src/lib/progressStore'
import { nextTicket } from '../src/lib/track'
import type { Ticket } from '../src/types'
import { ANA, renderApp } from './renderApp'

const fx = (id: string) => ({ id }) as Ticket
const list = [fx('t1'), fx('t2'), fx('t3')]
const rec = (passed: boolean) => ({ best: passed ? 90 : 40, passed, critical: false })
const progressWith = (t: Record<string, ReturnType<typeof rec>>) => ({ ...newProgress(ANA), tickets: t })

describe('nextTicket', () => {
  it('starts with the first ticket', () => expect(nextTicket(list, progressWith({}))?.id).toBe('t1'))
  it('skips passed tickets in order', () => expect(nextTicket(list, progressWith({ t1: rec(true) }))?.id).toBe('t2'))
  it('returns to a failed ticket first', () =>
    expect(nextTicket(list, progressWith({ t1: rec(false), t2: rec(true) }))?.id).toBe('t1'))
  it('is undefined when all are passed', () =>
    expect(nextTicket(list, progressWith({ t1: rec(true), t2: rec(true), t3: rec(true) }))).toBeUndefined())
})

describe('inbox', () => {
  it('lists every ticket in order with its status and best score, and never shows priority', async () => {
    const first = tickets[0]
    const store = memoryStore({ ana: progressWith({ [first.id]: rec(true) }) })
    renderApp('/tickets', { store })
    const rows = await screen.findAllByRole('listitem')
    expect(rows).toHaveLength(tickets.length)
    expect(rows[0]).toHaveTextContent(first.title)
    expect(rows[0]).toHaveTextContent('Passed')
    expect(rows[0]).toHaveTextContent('Best 90')
    if (rows[1]) expect(rows[1]).toHaveTextContent('New')
    expect(within(screen.getByRole('main')).queryByText(/\bP[1-4]\b/)).not.toBeInTheDocument()
    expect(within(rows[0]).getByRole('link')).toHaveAttribute('href', `/tickets/${first.id}`)
  })

  it('shows Not passed for a failed attempt', async () => {
    const store = memoryStore({ ana: progressWith({ [tickets[0].id]: rec(false) }) })
    renderApp('/tickets', { store })
    expect((await screen.findAllByRole('listitem'))[0]).toHaveTextContent('Not passed')
  })
})

describe('home', () => {
  it('Continue goes to the next unpassed ticket and shows the count', async () => {
    const store = memoryStore({ ana: progressWith({ [tickets[0].id]: rec(true) }) })
    renderApp('/', { store })
    expect(await screen.findByText(`Tickets passed: 1 of ${tickets.length}`)).toBeInTheDocument()
    const next = nextTicket(tickets, progressWith({ [tickets[0].id]: rec(true) }))
    if (next) expect(screen.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', `/tickets/${next.id}`)
  })

  it('says all tickets are passed when they are', async () => {
    const all = Object.fromEntries(tickets.map((t) => [t.id, rec(true)]))
    renderApp('/', { store: memoryStore({ ana: progressWith(all) }) })
    expect(await screen.findByText(`All ${tickets.length} tickets passed.`)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Continue' })).not.toBeInTheDocument()
  })

  it('nav has a Tickets link to the inbox', () => {
    renderApp('/')
    expect(screen.getByRole('link', { name: 'Tickets' })).toHaveAttribute('href', '/tickets')
  })
})
