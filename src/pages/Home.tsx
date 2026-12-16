import { Link } from 'react-router'
import { useBestScores } from '../lib/bestScores'

export function Home() {
  const t4 = useBestScores().best.t4
  return (
    <section className="max-w-2xl">
      <h1 className="text-4xl">Shift Ready</h1>
      <p className="mt-3 text-muted">
        Practice remote IT and chat support by doing the work: talk to customers, run checks, fix the problem and write it
        up.
      </p>
      <div className="mt-6 rounded-lg border border-line bg-surface p-4">
        <h2 className="text-xl">Ticket #4: Connected but no internet</h2>
        <p className="text-sm text-muted">
          {t4 ? `Best score: ${t4.total} (${t4.passed ? 'PASSED' : 'NOT PASSED'})` : 'Not started'}
        </p>
        <Link to="/tickets/t4" className="btn mt-3">
          {t4 ? 'Play again' : 'Start Ticket 4'}
        </Link>
      </div>
      <p className="mt-4 text-sm text-muted">Progress is kept only until you close this page for now.</p>
    </section>
  )
}
