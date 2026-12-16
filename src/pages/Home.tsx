import { Link } from 'react-router'
import { tickets } from '../content/tickets'
import { useProgress } from '../lib/progress'
import { nextTicket } from '../lib/track'

export function Home() {
  const { progress } = useProgress()
  if (!progress) return null
  const passed = tickets.filter((t) => progress.tickets[t.id]?.passed).length
  const next = nextTicket(tickets, progress)

  return (
    <section className="max-w-2xl">
      <h1 className="text-4xl">Shift Ready</h1>
      <p className="mt-3 text-muted">
        Practice remote IT and chat support by doing the work: talk to customers, run checks, fix the problem and write it
        up.
      </p>
      <div className="mt-6 rounded-lg border border-line bg-surface p-4">
        <p className="font-bold">{`Tickets passed: ${passed} of ${tickets.length}`}</p>
        {next ? (
          <>
            <p className="mt-1 text-sm text-muted">
              Next: Ticket #{next.id.replace(/^t/, '')}, {next.title}
            </p>
            <Link to={`/tickets/${next.id}`} className="btn mt-3">
              Continue
            </Link>
          </>
        ) : (
          <p className="mt-1">{`All ${tickets.length} tickets passed.`}</p>
        )}
        <p className="mt-3 text-sm">
          <Link to="/tickets" className="underline">
            See all tickets
          </Link>
        </p>
      </div>
    </section>
  )
}
