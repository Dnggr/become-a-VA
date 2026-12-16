import { Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { BestScoresProvider } from './lib/bestScores'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { TicketWorkspace } from './pages/TicketWorkspace'

export function App() {
  return (
    <BestScoresProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="tickets/:id" element={<TicketWorkspace />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BestScoresProvider>
  )
}
