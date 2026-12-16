// Phase 1 only: best scores for this browser session. Phase 2 replaces this with Firestore progress.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { isBetter, type TicketScore } from './scoring'

type BestScores = { best: Record<string, TicketScore>; record: (id: string, score: TicketScore) => void }

const Context = createContext<BestScores | null>(null)

export function BestScoresProvider({ children }: { children: ReactNode }) {
  const [best, setBest] = useState<Record<string, TicketScore>>({})
  const record = useCallback((id: string, score: TicketScore) => {
    setBest((current) => (isBetter(score, current[id]) ? { ...current, [id]: score } : current))
  }, [])
  const value = useMemo(() => ({ best, record }), [best, record])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useBestScores(): BestScores {
  const value = useContext(Context)
  if (!value) throw new Error('useBestScores must be used inside BestScoresProvider')
  return value
}
