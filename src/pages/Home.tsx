import { Link } from 'react-router'

export function Home() {
  return (
    <section className="max-w-2xl">
      <h1 className="text-4xl">Shift Ready</h1>
      <p className="mt-3 text-muted">
        Practice remote IT and chat support by doing the work: talk to customers, run checks, fix the problem and write it
        up.
      </p>
      <Link to="/tickets/t4" className="btn mt-6">
        Start Ticket 4
      </Link>
    </section>
  )
}
