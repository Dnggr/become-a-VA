// The student's saved progress, and safe parsing of whatever comes back from storage.
import type { TicketScore } from './scoring'

export type TicketRecord = { best: number; passed: boolean; critical: boolean }
export type LessonRecord = { best: number; passed: boolean }

export type Progress = {
  name: string
  email: string
  lessons: Record<string, LessonRecord>
  tickets: Record<string, TicketRecord>
  shift: TicketRecord | null
  interview: Record<string, true>
  portfolio: string[]
}

const MAX_NAME = 80

export function displayName(name: string | null | undefined, email: string): string {
  const trimmed = (name ?? '').trim().slice(0, MAX_NAME)
  return trimmed || email.split('@')[0].slice(0, MAX_NAME) || 'Student'
}

export function newProgress(user: { name: string; email: string }): Progress {
  return {
    name: displayName(user.name, user.email),
    email: user.email,
    lessons: {},
    tickets: {},
    shift: null,
    interview: {},
    portfolio: [],
  }
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isScore = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100

function ticketRecord(v: unknown): TicketRecord | null {
  if (!isObject(v) || !isScore(v.best) || typeof v.passed !== 'boolean' || typeof v.critical !== 'boolean') return null
  return { best: v.best as number, passed: v.passed, critical: v.critical }
}

function lessonRecord(v: unknown): LessonRecord | null {
  if (!isObject(v) || !isScore(v.best) || typeof v.passed !== 'boolean') return null
  return { best: v.best as number, passed: v.passed }
}

function cleanMap<T>(v: unknown, clean: (item: unknown) => T | null): Record<string, T> {
  if (!isObject(v)) return {}
  const out: Record<string, T> = {}
  for (const [key, item] of Object.entries(v)) {
    const ok = clean(item)
    if (ok !== null) out[key] = ok
  }
  return out
}

// Anything may be in storage: a hand-edited value or something an older version wrote.
// Keep only what has the right shape, and never throw.
export function cleanProgress(raw: unknown, fallback: { name: string; email: string }): Progress {
  const base = newProgress(fallback)
  if (!isObject(raw)) return base
  return {
    name: typeof raw.name === 'string' && raw.name.trim() ? displayName(raw.name, fallback.email) : base.name,
    email: fallback.email,
    lessons: cleanMap(raw.lessons, lessonRecord),
    tickets: cleanMap(raw.tickets, ticketRecord),
    shift: ticketRecord(raw.shift),
    interview: cleanMap(raw.interview, (v) => (v === true ? (true as const) : null)),
    portfolio: Array.isArray(raw.portfolio) ? raw.portfolio.filter((id): id is string => typeof id === 'string') : [],
  }
}

export function toRecord(score: TicketScore): TicketRecord {
  return { best: score.total, passed: score.passed, critical: score.criticals.length > 0 }
}

// A pass always beats a fail; within the same status the higher score wins.
export function isBetterRecord(next: TicketRecord, current: TicketRecord | undefined): boolean {
  if (!current) return true
  if (next.passed !== current.passed) return next.passed
  return next.best > current.best
}
