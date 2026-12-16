import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useAuth } from './auth'
import { isBetterRecord, newProgress, toRecord, type Progress } from './progressModel'
import type { ProgressStore } from './progressStore'
import type { TicketScore } from './scoring'

type ProgressApi = {
  progress: Progress | null // null only while signed out
  recordTicket(ticketId: string, score: TicketScore): void
  setName(name: string): void
}

const Context = createContext<ProgressApi | null>(null)

const report = (what: string) => (e: unknown) => console.error(`Could not save ${what}`, e)

export function ProgressProvider({ store, children }: { store: ProgressStore; children: ReactNode }) {
  const { user } = useAuth()
  const [loaded, setLoaded] = useState<{ uid: string; progress: Progress } | null>(null)

  useEffect(() => {
    if (!user) return
    const stop = store.watch(user, (progress) => setLoaded({ uid: user.uid, progress }))
    store.ensure(user).catch(report('your profile'))
    return stop
  }, [store, user])

  // Until the first snapshot arrives, show an empty record instead of blocking the screen.
  const progress = user ? (loaded?.uid === user.uid ? loaded.progress : newProgress(user)) : null

  const recordTicket = useCallback(
    (ticketId: string, score: TicketScore) => {
      if (!user || !progress) return
      const record = toRecord(score)
      if (isBetterRecord(record, progress.tickets[ticketId]))
        store.saveTicket(user.uid, ticketId, record).catch(report('your score'))
    },
    [store, user, progress],
  )

  const setName = useCallback(
    (name: string) => {
      if (user) store.saveName(user.uid, name).catch(report('your name'))
    },
    [store, user],
  )

  const value = useMemo(() => ({ progress, recordTicket, setName }), [progress, recordTicket, setName])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useProgress(): ProgressApi {
  const value = useContext(Context)
  if (!value) throw new Error('useProgress must be used inside ProgressProvider')
  return value
}
