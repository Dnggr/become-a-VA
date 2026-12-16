import type { AppUser } from './auth'
import { newProgress, type Progress, type TicketRecord } from './progressModel'

// Where progress lives. Firestore in the app (firebase.ts); memory in tests.
export interface ProgressStore {
  ensure(user: AppUser): Promise<void> // create the student's record if missing
  watch(user: AppUser, onChange: (progress: Progress) => void): () => void
  saveTicket(uid: string, ticketId: string, record: TicketRecord): Promise<void>
  saveName(uid: string, name: string): Promise<void>
}

export function memoryStore(seed: Record<string, Progress> = {}): ProgressStore {
  const data = new Map(Object.entries(seed))
  const listeners = new Map<string, Set<(p: Progress) => void>>()

  const emit = (uid: string) => {
    const progress = data.get(uid)
    if (progress) listeners.get(uid)?.forEach((cb) => cb(progress))
  }
  const change = (uid: string, update: (p: Progress) => Progress) => {
    const current = data.get(uid)
    if (!current) return
    data.set(uid, update(current))
    emit(uid)
  }

  return {
    async ensure(user) {
      if (!data.has(user.uid)) data.set(user.uid, newProgress(user))
      emit(user.uid)
    },
    watch(user, onChange) {
      const set = listeners.get(user.uid) ?? new Set()
      listeners.set(user.uid, set)
      set.add(onChange)
      const current = data.get(user.uid)
      if (current) onChange(current)
      return () => set.delete(onChange)
    },
    async saveTicket(uid, ticketId, record) {
      change(uid, (p) => ({ ...p, tickets: { ...p.tickets, [ticketId]: record } }))
    },
    async saveName(uid, name) {
      change(uid, (p) => ({ ...p, name }))
    },
  }
}
