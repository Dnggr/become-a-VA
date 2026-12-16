import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useAuth } from './auth'
import { isBetterRecord, newProgress, toRecord, type Progress, type TicketRecord } from './progressModel'
import type { ProgressStore } from './progressStore'
import type { TicketScore } from './scoring'

type ProgressApi = {
  progress: Progress | null // null only while signed out
  loaded: boolean // true once the saved progress has arrived
  recordTicket(ticketId: string, score: TicketScore): void
  setName(name: string): void
}

const Context = createContext<ProgressApi | null>(null)

const report = (what: string) => (e: unknown) => console.error(`Could not save ${what}`, e)

export function ProgressProvider({ store, children }: { store: ProgressStore; children: ReactNode }) {
  const { user } = useAuth()
  const [loaded, setLoaded] = useState<{
    uid: string
    progress: Progress
  } | null>(null)

  useEffect(() => {
    if (!user) return
    const stop = store.watch(user, (progress) => setLoaded({ uid: user.uid, progress }))
    store.ensure(user).catch(report('your profile'))
    return stop
  }, [store, user])

  // Until the first snapshot arrives, show an empty record instead of blocking the screen.
  const ready = Boolean(user && loaded?.uid === user.uid)
  const progress = user ? (ready ? loaded!.progress : newProgress(user)) : null

  // Attempts finished before the saved progress arrives wait here, so they are compared with the real best score.
  const pending = useRef<{ uid: string; ticketId: string; record: TicketRecord }[]>([])

  const save = useCallback(
    (uid: string, ticketId: string, record: TicketRecord, current: Progress) => {
      if (isBetterRecord(record, current.tickets[ticketId]))
        store.saveTicket(uid, ticketId, record).catch(report('your score'))
    },
    [store],
  )

  useEffect(() => {
    if (!ready || !user || !loaded) return
    const best = new Map<string, TicketRecord>() // keep only the best waiting attempt per ticket
    for (const p of pending.current)
      if (p.uid === user.uid && isBetterRecord(p.record, best.get(p.ticketId))) best.set(p.ticketId, p.record)
    pending.current = []
    for (const [ticketId, record] of best) save(user.uid, ticketId, record, loaded.progress)
  }, [ready, user, loaded, save])

  const recordTicket = useCallback(
    (ticketId: string, score: TicketScore) => {
      if (!user) return
      const record = toRecord(score)
      if (ready && loaded) save(user.uid, ticketId, record, loaded.progress)
      else pending.current.push({ uid: user.uid, ticketId, record })
    },
    [user, ready, loaded, save],
  )

  const setName = useCallback(
    (name: string) => {
      if (user) store.saveName(user.uid, name).catch(report('your name'))
    },
    [store, user],
  )

  const value = useMemo(
    () => ({ progress, loaded: ready, recordTicket, setName }),
    [progress, ready, recordTicket, setName],
  )
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useProgress(): ProgressApi {
  const value = useContext(Context)
  if (!value) throw new Error('useProgress must be used inside ProgressProvider')
  return value
}
