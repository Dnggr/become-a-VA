import { Link } from 'react-router'
import { tickets } from '../content/tickets'
import { useProgress } from '../lib/progress'
import type { TicketRecord } from '../lib/progressModel'

const statusText = (r: TicketRecord | undefined) => (!r ? 'New' : r.passed ? 'Passed' : 'Not passed')
const statusClass = (r: TicketRecord | undefined) => (!r ? 'text-muted' : r.passed ? 'text-pair-green' : 'text-warn')

export function Inbox() {
  const { progress } = useProgress()
  return (
    <section>
      <h1 className="text-3xl">Ticket inbox</h1>
      <p className="mt-1 text-sm text-muted">Practice work. Pick any ticket; you need 75 with no critical mistake to pass.</p>
      <ol className="mt-4 space-y-2">
        {tickets.map((t) => {
          const record = progress?.tickets[t.id]
          return (
            <li key={t.id}>
              <Link
                to={`/tickets/${t.id}`}
                className="flex flex-wrap items-baseline gap-x-4 gap-y-1 rounded-lg border-2 border-edge bg-surface p-3 hover:border-ink"
              >
                <span className="font-bold">
                  Ticket #{t.id.replace(/^t/, '')}: {t.title}
                </span>
                <span className="text-sm text-muted">
                  {t.customer.name} · {t.level}
                </span>
                <span className={`ml-auto text-sm font-bold ${statusClass(record)}`}>
                  {statusText(record)}
                  {record && <span className="font-normal text-muted">{` · Best ${record.best}`}</span>}
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
