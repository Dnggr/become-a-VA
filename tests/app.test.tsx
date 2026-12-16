import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp as renderWith } from './renderApp'

function renderAt(path: string) {
  return renderWith(path).user
}

describe('app shell', () => {
  it('renders the app name', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1, name: 'Shift Ready' })).toBeInTheDocument()
  })

  it('shows the honesty line', () => {
    renderAt('/')
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Practice only. Finishing does not guarantee a job.')
  })

  it('unknown route shows not found', () => {
    renderAt('/zzz')
    expect(screen.getByText('Page not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go home' })).toHaveAttribute('href', '/')
  })
})
