import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { App } from '../src/App'
import { AuthProvider } from '../src/lib/auth'
import { ProgressProvider, useProgress } from '../src/lib/progress'
import { newProgress, type Progress } from '../src/lib/progressModel'
import { memoryStore, type ProgressStore } from '../src/lib/progressStore'
import type { TicketScore } from '../src/lib/scoring'
import { ANA, fakeAuth } from './renderApp'

// A store whose first snapshot arrives only when release() is called, like Firestore on a slow phone.
function slowStore(seed: Record<string, Progress>) {
  const inner = memoryStore(seed)
  let held: (() => void)[] = []
  let open = false
  const store: ProgressStore = {
    ...inner,
    watch(user, cb) {
      if (open) return inner.watch(user, cb)
      let stop = () => {}
      held.push(() => (stop = inner.watch(user, cb)))
      return () => stop()
    },
  }
  const release = () =>
    act(() => {
      open = true
      held.forEach((f) => f())
      held = []
    })
  return { store, inner, release }
}

const saved = (store: ProgressStore) => {
  let p: Progress | undefined
  store.watch(ANA, (x) => (p = x))()
  return p!
}
const score = (total: number, passed: boolean) => ({ total, passed, criticals: [] }) as unknown as TicketScore

let api: ReturnType<typeof useProgress>
function Probe() {
  api = useProgress()
  return null
}
const renderProbe = (store: ProgressStore) =>
  render(
    <AuthProvider api={fakeAuth(ANA)}>
      <ProgressProvider store={store}>
        <Probe />
      </ProgressProvider>
    </AuthProvider>,
  )

const seeded = () => ({ ana: { ...newProgress(ANA), name: 'Ana Custom', tickets: { t1: { best: 100, passed: true, critical: false } } } })

describe('saving before the saved progress has loaded', () => {
  it('a worse attempt made before the first snapshot never overwrites a synced pass', async () => {
    const { store, release } = slowStore(seeded())
    renderProbe(store)
    act(() => api.recordTicket('t1', score(40, false)))
    release()
    await act(async () => {})
    expect(saved(store).tickets.t1).toEqual({ best: 100, passed: true, critical: false })
  })

  it('a better attempt made before the first snapshot is saved once it loads', async () => {
    const { store, release } = slowStore(seeded())
    renderProbe(store)
    act(() => api.recordTicket('t2', score(90, true)))
    release()
    await act(async () => {})
    expect(saved(store).tickets.t2).toEqual({ best: 90, passed: true, critical: false })
  })
})

it('two attempts before the first snapshot: the better one is kept', async () => {
  const { store, release } = slowStore(seeded())
  renderProbe(store)
  act(() => api.recordTicket('t2', score(90, true)))
  act(() => api.recordTicket('t2', score(80, true)))
  release()
  await act(async () => {})
  expect(saved(store).tickets.t2?.best).toBe(90)
})

describe('settings before the saved progress has loaded', () => {
  it('shows the saved name once loaded, not the Google name', async () => {
    const { store, release } = slowStore(seeded())
    render(
      <AuthProvider api={fakeAuth(ANA)}>
        <ProgressProvider store={store}>
          <MemoryRouter initialEntries={['/settings']}>
            <App />
          </MemoryRouter>
        </ProgressProvider>
      </AuthProvider>,
    )
    expect(screen.queryByLabelText('Your name')).not.toBeInTheDocument()
    release()
    expect(await screen.findByLabelText('Your name')).toHaveValue('Ana Custom')
  })
})
