import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { App } from '../src/App'

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return userEvent.setup()
}

type User = ReturnType<typeof userEvent.setup>

async function investigate(user: User) {
  for (const name of [
    'Is it only your PC, or are other people affected too?',
    'When did it start?',
    'Are you on a network cable or on Wi-Fi?',
  ])
    await user.click(screen.getByRole('button', { name }))
  await user.type(screen.getByLabelText('Command'), 'ipconfig{Enter}')
}

async function resolve(user: User, reply = 'Hi Mark, here is the fix.', note = 'Problem: no IP.') {
  await user.selectOptions(screen.getByLabelText('Priority'), 'P3')
  await user.selectOptions(screen.getByLabelText('Cause'), 'no-dhcp')
  await user.selectOptions(screen.getByLabelText('Fix'), 'release-renew')
  await user.selectOptions(screen.getByLabelText('Escalate?'), 'no')
  if (reply) await user.type(screen.getByLabelText('Reply to customer'), reply)
  if (note) await user.type(screen.getByLabelText('Internal ticket note'), note)
}

async function finish(user: User, tickAll: boolean) {
  await user.click(screen.getByRole('button', { name: 'Submit' }))
  if (tickAll) for (const box of screen.getAllByRole('checkbox')) await user.click(box)
  await user.click(screen.getByRole('button', { name: 'See my score' }))
}

describe('ticket workspace', () => {
  it('perfect play of Ticket 4 scores 100', async () => {
    const user = renderAt('/tickets/t4')
    await investigate(user)
    await resolve(user)
    await finish(user, true)
    expect(screen.getByText('100 / 100')).toBeInTheDocument()
    expect(screen.getByText('PASSED')).toBeInTheDocument()
  })

  it('submit is disabled until choices are made and texts are non-blank', async () => {
    const user = renderAt('/tickets/t4')
    const submit = screen.getByRole('button', { name: 'Submit' })
    expect(submit).toBeDisabled()
    await resolve(user, '   ', 'Problem: no IP.')
    expect(submit).toBeDisabled()
    await user.type(screen.getByLabelText('Reply to customer'), 'Hi')
    expect(submit).toBeEnabled()
  })

  it('typing ipconfig reveals the 169.254 fact in Facts found', async () => {
    const user = renderAt('/tickets/t4')
    const facts = screen.getByRole('region', { name: 'Facts found' })
    expect(within(facts).queryByText(/169\.254/)).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('Command'), 'ipconfig{Enter}')
    expect(within(facts).getByText(/169\.254/)).toBeInTheDocument()
  })

  it('try again clears the session but keeps the best score', async () => {
    const user = renderAt('/tickets/t4')
    await investigate(user)
    await resolve(user)
    await finish(user, true)
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    const chat = screen.getByRole('log', { name: 'Chat' })
    expect(within(chat).queryByText('When did it start?')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Reply to customer')).toHaveValue('')

    await resolve(user)
    await finish(user, false)
    expect(screen.getByText(/Best so far: 100/)).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Home' }))
    expect(screen.getByText(/Best score: 100/)).toBeInTheDocument()
  })

  it('each new stage scrolls to the top and moves focus to its heading', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const user = renderAt('/tickets/t4')
    await investigate(user)
    await resolve(user)
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(screen.getByRole('heading', { level: 1, name: /Score your writing/ })).toHaveFocus()
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
    scrollTo.mockClear()
    await user.click(screen.getByRole('button', { name: 'See my score' }))
    expect(screen.getByRole('heading', { level: 1, name: /result/ })).toHaveFocus()
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
    scrollTo.mockClear()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(scrollTo).toHaveBeenCalledWith(0, 0)
    scrollTo.mockRestore()
  })

  it('the terminal is described as Mark running commands, not a remote session', () => {
    renderAt('/tickets/t4')
    expect(screen.getByRole('heading', { name: "Mark's Command Prompt: you ask, Mark types" })).toBeInTheDocument()
    expect(screen.queryByText(/remote session/)).not.toBeInTheDocument()
  })

  it('unknown ticket shows Ticket not found with a Go home link', () => {
    renderAt('/tickets/nope')
    expect(screen.getByText('Ticket not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go home' })).toBeInTheDocument()
  })
})
