import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { NOTE_CHECKLIST, PRIORITY_GUIDE, PRIORITY_NOTE, REPLY_CHECKLIST } from '../content/checklists'
import { getTicket } from '../content/tickets'
import { ReviewLabel } from '../components/ReviewLabel'
import { Terminal } from '../components/Terminal'
import { useProgress } from '../lib/progress'
import { isBetterRecord, toRecord, type TicketRecord } from '../lib/progressModel'
import { scoreTicket, type TicketScore } from '../lib/scoring'
import { runCommand, startSession, takeAction, type Session } from '../lib/session'
import type { Priority, Ticket } from '../types'
import { NotFound } from './NotFound'
import { TicketResult } from './TicketResult'

type Tab = 'chat' | 'facts' | 'resolve'
type Stage = 'work' | 'self-score' | 'result'
type Choices = { priority: Priority | null; cause: string | null; fix: string | null; escalate: boolean | null }

const NO_CHOICES: Choices = { priority: null, cause: null, fix: null, escalate: null }
const panel = (active: boolean) => (active ? '' : 'hidden md:block')

export function TicketWorkspace() {
  const { id = '' } = useParams()
  const ticket = getTicket(id)
  const [attempt, setAttempt] = useState(0)
  if (!ticket) return <NotFound message="Ticket not found" />
  // A new key per attempt gives "Try again" a completely fresh screen.
  const retry = () => {
    setAttempt((n) => n + 1)
    window.scrollTo(0, 0)
  }
  return <TicketAttemptView key={`${ticket.id}-${attempt}`} ticket={ticket} onRetry={retry} />
}

function TicketAttemptView({ ticket, onRetry }: { ticket: Ticket; onRetry: () => void }) {
  const { progress, recordTicket } = useProgress()
  const [session, setSession] = useState<Session>(() => startSession(ticket))
  const [tab, setTab] = useState<Tab>('chat')
  const [stage, setStage] = useState<Stage>('work')
  const [choices, setChoices] = useState<Choices>(NO_CHOICES)
  const [reply, setReply] = useState('')
  const [note, setNote] = useState('')
  const [replyChecks, setReplyChecks] = useState(REPLY_CHECKLIST.map(() => false))
  const [noteChecks, setNoteChecks] = useState(NOTE_CHECKLIST.map(() => false))
  const [score, setScore] = useState<TicketScore | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)

  // Each new stage replaces the screen: start at the top and move focus to its heading.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    window.scrollTo(0, 0)
    heading.current?.focus()
  }, [stage])

  const ready =
    choices.priority !== null &&
    choices.cause !== null &&
    choices.fix !== null &&
    choices.escalate !== null &&
    reply.trim() !== '' &&
    note.trim() !== ''

  const seeScore = () => {
    const result = scoreTicket(ticket, { taken: session.taken, ...choices, replyChecks, noteChecks })
    recordTicket(ticket.id, result)
    setScore(result)
    setStage('result')
  }

  if (stage === 'result' && score)
    return (
      <TicketResult
        ticket={ticket}
        score={score}
        best={bestOf(progress?.tickets[ticket.id], score)}
        chosen={choices}
        onRetry={onRetry}
        headingRef={heading}
      />
    )

  if (stage === 'self-score')
    return (
      <section aria-labelledby="self-heading" className="max-w-4xl">
        <h1 id="self-heading" ref={heading} tabIndex={-1} className="text-3xl">
          Score your writing <span className="text-base font-normal text-muted">(Self-scored)</span>
        </h1>
        <p className="mt-2 text-muted">Compare your writing with the sample. Tick only what yours really does.</p>
        <WritingCheck
          title="Reply to customer"
          yours={reply}
          sample={ticket.sampleReply}
          items={REPLY_CHECKLIST}
          checks={replyChecks}
          onChange={setReplyChecks}
        />
        <WritingCheck
          title="Internal ticket note"
          yours={note}
          sample={ticket.sampleNote}
          items={NOTE_CHECKLIST}
          checks={noteChecks}
          onChange={setNoteChecks}
        />
        <button className="btn mt-6" onClick={seeScore}>
          See my score
        </button>
      </section>
    )

  const asks = ticket.actions.filter((a) => a.kind === 'ask')
  const checks = ticket.actions.filter((a) => a.kind === 'check' && !a.command)
  const taken = (actionId: string) => session.taken.includes(actionId)

  return (
    <div>
      <header className="rounded-lg border border-line bg-surface p-4">
        <p className="text-sm text-muted">Practice work · {ticket.level}</p>
        <h1 className="text-2xl">
          Ticket #{ticket.id.replace(/^t/, '')}: {ticket.title}
        </h1>
        <p className="mt-1 text-sm">
          Customer: {ticket.customer.name} ({ticket.customer.mood}) · Device: {ticket.customer.device} · Status: Open
        </p>
        <div className="mt-2">
          <ReviewLabel review={ticket.review} sources={ticket.sources} />
        </div>
      </header>

      <nav aria-label="Ticket sections" className="mt-4 grid grid-cols-3 gap-2 md:hidden">
        {(['chat', 'facts', 'resolve'] as Tab[]).map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={`rounded-md border-2 px-2 py-2 font-bold capitalize ${tab === t ? 'border-ink bg-ink text-on-ink' : 'border-edge bg-surface'}`}
          >
            {t}
          </button>
        ))}
      </nav>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section aria-labelledby="chat-heading" className={`${panel(tab === 'chat')} min-w-0 rounded-lg border border-line bg-surface p-4`}>
          <h2 id="chat-heading" className="text-xl">
            Chat
          </h2>
          <div role="log" aria-label="Chat" className="mt-2 max-h-80 space-y-2 overflow-y-auto">
            {session.chat.map((line, i) => (
              <p key={i} className={line.from === 'you' ? 'ml-6 rounded-md bg-panel p-2' : 'mr-6 rounded-md border border-line p-2'}>
                <strong>{line.from === 'you' ? 'You' : ticket.customer.name}:</strong> {line.text}
              </p>
            ))}
          </div>
          <h3 className="mt-4 font-bold">Ask</h3>
          <ActionButtons actions={asks} taken={taken} onTake={(a) => setSession((s) => takeAction(ticket, s, a))} />
        </section>

        <section aria-label="Investigation" className={`${panel(tab === 'facts')} min-w-0 rounded-lg border border-line bg-surface p-4`}>
          <section aria-labelledby="facts-heading">
            <h2 id="facts-heading" className="text-xl">
              Facts found
            </h2>
            {session.facts.length === 0 ? (
              <p className="text-muted">Nothing yet. Ask questions and run checks.</p>
            ) : (
              <ul className="mt-1 list-disc pl-5">
                {session.facts.map((f, i) => (
                  // Facts are only ever appended, so the index is a stable key.
                  <li key={i}>{f}</li>
                ))}
              </ul>
            )}
          </section>
          {checks.length > 0 && (
            <>
              <h3 className="mt-4 font-bold">Check</h3>
              <ActionButtons actions={checks} taken={taken} onTake={(a) => setSession((s) => takeAction(ticket, s, a))} />
            </>
          )}
          {ticket.terminal && (
            <>
              <h3 className="mt-4 font-bold">{ticket.customer.name}'s Command Prompt: you ask, {ticket.customer.name} types</h3>
              <div className="mt-2">
                <Terminal scenario={ticket.terminal} onRun={(input) => setSession((s) => runCommand(ticket, s, input))} />
              </div>
            </>
          )}
        </section>

        <section aria-labelledby="resolve-heading" className={`${panel(tab === 'resolve')} min-w-0 rounded-lg border border-line bg-surface p-4 md:col-span-2`}>
          <h2 id="resolve-heading" className="text-xl">
            Resolve
          </h2>
          <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              label="Priority"
              value={choices.priority}
              options={PRIORITY_GUIDE.map((p) => ({ id: p.id, label: `${p.id} ${p.name}` }))}
              onChange={(v) => setChoices({ ...choices, priority: v as Priority | null })}
            />
            <Select label="Cause" value={choices.cause} options={ticket.causes} onChange={(v) => setChoices({ ...choices, cause: v })} />
            <Select label="Fix" value={choices.fix} options={ticket.fixes} onChange={(v) => setChoices({ ...choices, fix: v })} />
            <Select
              label="Escalate?"
              value={choices.escalate === null ? null : choices.escalate ? 'yes' : 'no'}
              options={[
                { id: 'yes', label: 'Yes' },
                { id: 'no', label: 'No' },
              ]}
              onChange={(v) => setChoices({ ...choices, escalate: v === null ? null : v === 'yes' })}
            />
          </div>
          <details className="mt-2 text-sm text-muted">
            <summary className="cursor-pointer">Priority guide</summary>
            <ul className="mt-1 space-y-1">
              {PRIORITY_GUIDE.map((p) => (
                <li key={p.id}>
                  <strong>
                    {p.id} {p.name}:
                  </strong>{' '}
                  {p.meaning}. Example: {p.example}.
                </li>
              ))}
              <li>{PRIORITY_NOTE}</li>
            </ul>
          </details>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <TextBox label="Reply to customer" value={reply} onChange={setReply} />
            <TextBox label="Internal ticket note" value={note} onChange={setNote} />
          </div>
          <button className="btn mt-4" disabled={!ready} onClick={() => setStage('self-score')}>
            Submit
          </button>
          {!ready && <p className="mt-2 text-sm text-muted">Choose all four options and write both the reply and the note.</p>}
        </section>
      </div>
    </div>
  )
}

// The saved record may not include this attempt yet, so show whichever is better.
function bestOf(stored: TicketRecord | undefined, current: TicketScore): TicketRecord {
  const attempt = toRecord(current)
  return isBetterRecord(attempt, stored) ? attempt : stored!
}

function ActionButtons({
  actions,
  taken,
  onTake,
}: {
  actions: Ticket['actions']
  taken: (id: string) => boolean
  onTake: (id: string) => void
}) {
  return (
    <div className="mt-2 flex flex-col gap-2">
      {actions.map((a) => (
        <button
          key={a.id}
          disabled={taken(a.id)}
          onClick={() => onTake(a.id)}
          className="rounded-md border-2 border-edge bg-panel px-3 py-2 text-left enabled:hover:border-ink disabled:border-line disabled:opacity-50"
        >
          {a.label}
        </button>
      ))}
    </div>
  )
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string | null
  options: { id: string; label: string }[]
  onChange: (value: string | null) => void
}) {
  return (
    <label className="flex flex-col gap-1 text-sm font-bold">
      {label}
      <select
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value || null)}
        className="rounded-md border-2 border-edge bg-panel px-2 py-2 font-normal"
      >
        <option value="">Choose…</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function TextBox({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-bold">
      {label}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={6}
        className="rounded-md border-2 border-edge bg-panel p-2 font-normal"
      />
    </label>
  )
}

function WritingCheck({
  title,
  yours,
  sample,
  items,
  checks,
  onChange,
}: {
  title: string
  yours: string
  sample: string
  items: string[]
  checks: boolean[]
  onChange: (checks: boolean[]) => void
}) {
  return (
    <section aria-label={title} className="mt-6">
      <h2 className="text-xl">{title}</h2>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-bold text-muted">Yours</h3>
          <pre className="mt-1 rounded-md border border-line bg-surface p-3 font-sans whitespace-pre-wrap">{yours}</pre>
        </div>
        <div>
          <h3 className="text-sm font-bold text-muted">Sample</h3>
          <pre className="mt-1 rounded-md border border-line bg-surface p-3 font-sans whitespace-pre-wrap">{sample}</pre>
        </div>
      </div>
      <fieldset className="mt-3">
        <legend className="font-bold">Does yours do this? (2 points each)</legend>
        {items.map((item, i) => (
          <label key={item} className="mt-1 flex items-center gap-2">
            <input
              type="checkbox"
              checked={checks[i]}
              onChange={() => onChange(checks.map((c, j) => (j === i ? !c : c)))}
              className="size-5"
            />
            {item}
          </label>
        ))}
      </fieldset>
    </section>
  )
}
