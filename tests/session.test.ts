import { describe, expect, it } from 'vitest'
import { runCommand, startSession, takeAction } from '../src/lib/session'
import type { Ticket } from '../src/types'

const ticket = {
  id: 'fx',
  message: 'It says connected but nothing loads.',
  actions: [
    { id: 'only', label: 'Is it only your PC?', kind: 'ask', reveals: 'Yes, only mine.', fact: 'Only his PC', value: 'key' },
    { id: 'ipc', label: 'Run ipconfig', kind: 'check', reveals: 'IP is 169.254.71.12', fact: 'IP is 169.254.x.x', value: 'key', command: 'ipconfig' },
    { id: 'look', label: 'Look at the router', kind: 'check', reveals: 'Router lights are normal.', value: 'neutral' },
  ],
} as unknown as Ticket

describe('session', () => {
  it('start shows the customer message', () => {
    expect(startSession(ticket)).toEqual({
      taken: [],
      chat: [{ from: 'customer', text: 'It says connected but nothing loads.' }],
      facts: [],
    })
  })

  it('asking adds question and reply to chat and the fact to facts', () => {
    const s = takeAction(ticket, startSession(ticket), 'only')
    expect(s.taken).toEqual(['only'])
    expect(s.chat.slice(1)).toEqual([
      { from: 'you', text: 'Is it only your PC?' },
      { from: 'customer', text: 'Yes, only mine.' },
    ])
    expect(s.facts).toEqual(['Only his PC'])
  })

  it('a check without a fact adds its result to facts and nothing to chat', () => {
    const s = takeAction(ticket, startSession(ticket), 'look')
    expect(s.chat).toHaveLength(1)
    expect(s.facts).toEqual(['Router lights are normal.'])
  })

  it('taking the same action twice changes nothing', () => {
    const once = takeAction(ticket, startSession(ticket), 'only')
    expect(takeAction(ticket, once, 'only')).toEqual(once)
  })

  it('unknown action id changes nothing', () => {
    const s = startSession(ticket)
    expect(takeAction(ticket, s, 'nope')).toEqual(s)
  })

  it.each(['IPCONFIG', '  ipconfig  ', 'ipconfig /all', 'ipconfig   /all'])('runCommand matches %j', (input) => {
    const s = runCommand(ticket, startSession(ticket), input)
    expect(s.taken).toEqual(['ipc'])
    expect(s.facts).toEqual(['IP is 169.254.x.x'])
  })

  it.each(['ipconfig /renew', 'ipconfig /release', 'ipconfig /flushdns'])('%j is a fix, not the ipconfig check', (input) => {
    expect(runCommand(ticket, startSession(ticket), input).taken).toEqual([])
  })

  it('running the command twice counts once', () => {
    const once = runCommand(ticket, startSession(ticket), 'ipconfig')
    expect(runCommand(ticket, once, 'ipconfig')).toEqual(once)
  })

  it('runCommand with empty input or unrelated command changes nothing', () => {
    const s = startSession(ticket)
    expect(runCommand(ticket, s, '   ')).toEqual(s)
    expect(runCommand(ticket, s, 'ping 8.8.8.8')).toEqual(s)
    expect(runCommand(ticket, s, 'ipconfigx')).toEqual(s)
  })

  it('startSession again after actions gives a clean session', () => {
    takeAction(ticket, startSession(ticket), 'only')
    expect(startSession(ticket).taken).toEqual([])
  })
})
