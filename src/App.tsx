import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { useAuth } from './lib/auth'
import { Home } from './pages/Home'
import { Inbox } from './pages/Inbox'
import { NotFound } from './pages/NotFound'
import { Settings } from './pages/Settings'
import { SignIn } from './pages/SignIn'
import { TicketWorkspace } from './pages/TicketWorkspace'

export function App() {
  const { status } = useAuth()
  if (status === 'loading') return <p className="p-6 text-muted">Loading…</p>
  if (status === 'signed-out') return <SignIn />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="tickets" element={<Inbox />} />
        <Route path="tickets/:id" element={<TicketWorkspace />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
