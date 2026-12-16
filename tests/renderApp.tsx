import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { App } from '../src/App'
import { AuthProvider, type AppUser, type AuthApi } from '../src/lib/auth'
import { ProgressProvider } from '../src/lib/progress'
import { memoryStore, type ProgressStore } from '../src/lib/progressStore'

export const ANA: AppUser = { uid: 'ana', name: 'Ana', email: 'ana@gmail.com' }

// A stand-in for Firebase Auth: signIn signs in as `signInAs`, signOut signs out.
export function fakeAuth(initial: AppUser | null, overrides: Partial<AuthApi> = {}, signInAs: AppUser = ANA): AuthApi {
  let current = initial
  const listeners = new Set<(u: AppUser | null) => void>()
  const set = (u: AppUser | null) => {
    current = u
    listeners.forEach((cb) => cb(u))
  }
  return {
    watch(cb) {
      listeners.add(cb)
      cb(current)
      return () => listeners.delete(cb)
    },
    signIn: async () => set(signInAs),
    signOut: async () => set(null),
    ...overrides,
  }
}

export function renderApp(
  path: string,
  opts: { user?: AppUser | null; store?: ProgressStore; api?: Partial<AuthApi> } = {},
) {
  const store = opts.store ?? memoryStore()
  const api = fakeAuth(opts.user === undefined ? ANA : opts.user, opts.api)
  render(
    <AuthProvider api={api}>
      <ProgressProvider store={store}>
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>
      </ProgressProvider>
    </AuthProvider>,
  )
  return { user: userEvent.setup(), store }
}
