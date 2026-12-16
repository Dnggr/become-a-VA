import { Link, Outlet } from 'react-router'

export function Layout() {
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4">
      <header className="border-b border-line py-3">
        <Link to="/" className="font-bold">
          Shift Ready
        </Link>
      </header>
      <main className="flex-1 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-line py-3 text-sm text-muted">
        Practice only. Finishing does not guarantee a job.
      </footer>
    </div>
  )
}
