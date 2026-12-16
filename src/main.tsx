import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import './index.css'
import { AuthProvider } from './lib/auth'
import { firebaseAuthApi, firestoreStore, initFirebase } from './lib/firebase'
import { ProgressProvider } from './lib/progress'

const root = createRoot(document.getElementById('root')!)
const configured = import.meta.env.VITE_USE_EMULATORS === 'true' || Boolean(import.meta.env.VITE_FIREBASE_API_KEY)

if (!configured) {
  root.render(
    <p style={{ padding: 24 }}>
      Firebase is not set up yet. Copy .env.example to .env.local and fill it in, or set VITE_USE_EMULATORS=true and run
      npm run emulators.
    </p>,
  )
} else {
  const { auth, db } = initFirebase()
  const authApi = firebaseAuthApi(auth)
  const store = firestoreStore(db)
  root.render(
    <StrictMode>
      <AuthProvider api={authApi}>
        <ProgressProvider store={store}>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ProgressProvider>
      </AuthProvider>
    </StrictMode>,
  )
}
