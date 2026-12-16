import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type AppUser = { uid: string; name: string; email: string }

export type AuthApi = {
  watch(onChange: (user: AppUser | null) => void): () => void
  signIn(): Promise<void>
  signOut(): Promise<void>
}

type Status = 'loading' | 'signed-out' | 'signed-in'
type Auth = { status: Status; user: AppUser | null; error: string | null; busy: boolean; signIn(): void; signOut(): void }

const Context = createContext<Auth | null>(null)

const QUIET = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request']

function signInMessage(error: unknown): string | null {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : ''
  if (QUIET.includes(code)) return null
  if (code === 'auth/popup-blocked')
    return 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.'
  return 'Sign-in did not work. Check your connection and try again.'
}

export function AuthProvider({ api, children }: { api: AuthApi; children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(
    () =>
      api.watch((u) => {
        setUser(u)
        setStatus(u ? 'signed-in' : 'signed-out')
      }),
    [api],
  )

  const signIn = useCallback(() => {
    setError(null)
    setBusy(true)
    api
      .signIn()
      .catch((e: unknown) => setError(signInMessage(e)))
      .finally(() => setBusy(false))
  }, [api])

  const signOut = useCallback(() => {
    api.signOut().catch((e: unknown) => console.error('Sign-out failed', e))
  }, [api])

  const value = useMemo(() => ({ status, user, error, busy, signIn, signOut }), [status, user, error, busy, signIn, signOut])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useAuth(): Auth {
  const value = useContext(Context)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
