import { Link, NavLink, Outlet } from 'react-router'
import { useProgress } from '../lib/progress'

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'font-bold underline' : 'hover:underline')

export function Layout() {
  const { progress } = useProgress()
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-line py-3">
        <Link to="/" className="font-bold">
          Shift Ready
        </Link>
        <nav aria-label="Main" className="flex gap-4 text-sm">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/tickets" className={navClass}>
            Tickets
          </NavLink>
          <NavLink to="/settings" className={navClass}>
            Settings
          </NavLink>
        </nav>
        {progress && <p className="ml-auto text-sm text-muted">Signed in as {progress.name}</p>}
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
