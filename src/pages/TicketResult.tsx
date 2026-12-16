import type { Ref } from 'react'
import { Link } from 'react-router'
import type { TicketRecord } from '../lib/progressModel'
import type { TicketScore } from '../lib/scoring'
import type { Ticket } from '../types'

const status = (s: { passed: boolean }) => (s.passed ? 'PASSED' : 'NOT PASSED')

export function TicketResult({
  ticket,
  score,
  best,
  chosen,
  onRetry,
  headingRef,
}: {
  ticket: Ticket
  score: TicketScore
  best: TicketRecord | undefined
  chosen: { cause: string | null; fix: string | null }
  onRetry: () => void
  headingRef?: Ref<HTMLHeadingElement>
}) {
  const label = (list: { id: string; label: string }[], id: string) => list.find((x) => x.id === id)?.label
  const wrongFix = chosen.fix !== ticket.correctFix ? ticket.fixes.find((f) => f.id === chosen.fix) : undefined
  const rows: [string, number, number][] = [
    ['Key questions and checks', score.investigation, 20],
    ['Cause', score.cause, 25],
    ['Fix', score.fix, 20],
    ['Priority and escalation', score.priorityEscalation, 15],
    ['Reply and note (self-scored)', score.writing, 20],
  ]

  return (
    <section aria-labelledby="result-heading" className="max-w-3xl">
      <h1 id="result-heading" ref={headingRef} tabIndex={-1} className="text-3xl">
        Ticket #{ticket.id.replace(/^t/, '')} result
      </h1>
      <p className="mt-3 text-5xl font-bold">{`${score.total} / 100`}</p>
      <p className={`mt-1 text-xl font-bold ${score.passed ? 'text-pair-green' : 'text-warn'}`}>{status(score)}</p>
      <p className="text-sm text-muted">You need 75 with no critical mistake to pass.</p>

      {score.criticals.length > 0 && (
        <div className="mt-4 border-l-4 border-warn bg-surface p-3">
          <h2 className="font-bold text-warn">Critical mistake</h2>
          <ul className="list-disc pl-5">
            {score.criticals.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}

      <table className="mt-5 w-full text-left">
        <tbody>
          {rows.map(([name, got, max]) => (
            <tr key={name} className="border-b border-line">
              <th className="py-1 font-normal">{name}</th>
              <td className="py-1 text-right">{`${got} / ${max}`}</td>
            </tr>
          ))}
          <tr className="border-b border-line">
            <th className="py-1 font-normal">Questions or checks that did not help</th>
            <td className="py-1 text-right">{`−${score.penalty}`}</td>
          </tr>
        </tbody>
      </table>

      {chosen.cause !== ticket.correctCause && (
        <p className="mt-4">
          <strong>Correct cause:</strong> {label(ticket.causes, ticket.correctCause)}
        </p>
      )}
      {wrongFix && (
        <p className="mt-2">
          <strong>Why not “{wrongFix.label}”:</strong> {wrongFix.why}
        </p>
      )}
      {chosen.fix !== ticket.correctFix && (
        <p className="mt-2">
          <strong>Correct fix:</strong> {label(ticket.fixes, ticket.correctFix)}
        </p>
      )}

      {score.missedKey.length > 0 && (
        <>
          <h2 className="mt-5 text-xl">Questions and checks you missed</h2>
          <ul className="list-disc pl-5">
            {score.missedKey.map((a) => (
              <li key={a.id}>{a.label}</li>
            ))}
          </ul>
        </>
      )}
      {score.uselessTaken.length > 0 && (
        <>
          <h2 className="mt-5 text-xl">Didn't help (−2 each, up to −10)</h2>
          <ul className="list-disc pl-5">
            {score.uselessTaken.map((a) => (
              <li key={a.id}>{a.label}</li>
            ))}
          </ul>
        </>
      )}

      <h2 id="walkthrough-heading" className="mt-6 text-xl">
        How a pro solves it
      </h2>
      <ol aria-labelledby="walkthrough-heading" className="mt-2 list-decimal space-y-1 pl-5">
        {ticket.walkthrough.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      {best && <p className="mt-5 text-muted">{`Best so far: ${best.best} (${status(best)})`}</p>}
      <div className="mt-5 flex flex-wrap gap-3">
        <button className="btn" onClick={onRetry}>
          Try again
        </button>
        <Link to="/tickets" className="btn btn-quiet">
          Back to tickets
        </Link>
      </div>
    </section>
  )
}
