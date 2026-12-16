import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { memoryStore } from '../src/lib/progressStore'
import { renderApp } from './renderApp'

const NOTICE = 'Your name, email and scores are visible to the app admin. Interview recordings never leave your device.'

describe('sign-in', () => {
  it('signed-out shows the sign-in screen with the visibility notice', () => {
    renderApp('/', { user: null })
    expect(screen.getByText(NOTICE)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in with Google' })).toBeEnabled()
    expect(screen.queryByRole('link', { name: 'Settings' })).not.toBeInTheDocument()
  })

  it('popup blocked shows the allow-pop-ups message', async () => {
    const { user } = renderApp('/', {
      user: null,
      api: { signIn: () => Promise.reject({ code: 'auth/popup-blocked' }) },
    })
    await user.click(screen.getByRole('button', { name: 'Sign in with Google' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.',
    )
    expect(screen.getByRole('button', { name: 'Sign in with Google' })).toBeEnabled()
  })

  it('closing the popup shows no message', async () => {
    const { user } = renderApp('/', {
      user: null,
      api: { signIn: () => Promise.reject({ code: 'auth/popup-closed-by-user' }) },
    })
    await user.click(screen.getByRole('button', { name: 'Sign in with Google' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Sign in with Google' })).toBeEnabled())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('other sign-in errors show a general message', async () => {
    const { user } = renderApp('/', { user: null, api: { signIn: () => Promise.reject({ code: 'auth/network-request-failed' }) } })
    await user.click(screen.getByRole('button', { name: 'Sign in with Google' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Sign-in did not work. Check your connection and try again.')
  })

  it("signing in shows Home with the user's name", async () => {
    const { user } = renderApp('/', { user: null })
    await user.click(screen.getByRole('button', { name: 'Sign in with Google' }))
    expect(await screen.findByText('Signed in as Ana')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Shift Ready' })).toBeInTheDocument()
  })
})

describe('settings', () => {
  it('blank name disables Save; input is capped at 80; saving updates the header', async () => {
    const { user } = renderApp('/settings')
    const name = await screen.findByLabelText('Your name')
    expect(name).toHaveAttribute('maxLength', '80')
    expect(screen.getByText('ana@gmail.com')).toBeInTheDocument()
    await user.clear(name)
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    await user.type(name, '   ')
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled()
    await user.clear(name)
    await user.type(name, '  Ana Reyes ')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText('Signed in as Ana Reyes')).toBeInTheDocument()
  })

  it('sign out returns to sign-in; signing back in shows the saved best score', async () => {
    const store = memoryStore()
    const { user } = renderApp('/tickets/t4', { store })
    for (const name of [
      'Is it only your PC, or are other people affected too?',
      'When did it start?',
      'Are you on a network cable or on Wi-Fi?',
    ])
      await user.click(screen.getByRole('button', { name }))
    await user.type(screen.getByRole('textbox', { name: 'Command' }), 'ipconfig{Enter}')
    await user.selectOptions(screen.getByLabelText('Priority'), 'P3')
    await user.selectOptions(screen.getByLabelText('Cause'), 'no-dhcp')
    await user.selectOptions(screen.getByLabelText('Fix'), 'release-renew')
    await user.selectOptions(screen.getByLabelText('Escalate?'), 'no')
    await user.type(screen.getByLabelText('Reply to customer'), 'Hi')
    await user.type(screen.getByLabelText('Internal ticket note'), 'Note')
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    for (const box of screen.getAllByRole('checkbox')) await user.click(box)
    await user.click(screen.getByRole('button', { name: 'See my score' }))
    expect(screen.getByText('100 / 100')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Settings' }))
    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(await screen.findByRole('button', { name: 'Sign in with Google' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Sign in with Google' }))
    // Signing in keeps you on the page you were on (Settings), so go Home.
    await user.click(await screen.findByRole('link', { name: 'Home' }))
    expect(await screen.findByText(/Best score: 100/)).toBeInTheDocument()
  })
})
