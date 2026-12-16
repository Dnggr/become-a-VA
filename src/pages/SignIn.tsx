import { useAuth } from '../lib/auth'
import { isInAppBrowser } from '../lib/inAppBrowser'

export function SignIn() {
  const { signIn, error, busy } = useAuth()
  const inApp = isInAppBrowser()
  return (
    <section className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-4xl">Shift Ready</h1>
      <p className="mt-3 text-muted">
        Practice remote IT and chat support by doing the work: talk to customers, run checks, fix the problem and write
        it up.
      </p>
      {inApp && (
        <p role="alert" className="mt-6 rounded-lg border-2 border-warn p-3">
          Google sign-in does not work inside Messenger, Facebook and other apps. Open this page in Chrome or Safari:
          tap the menu (⋮ or …) and choose <strong>Open in browser</strong>.
        </p>
      )}
      <button className="btn mt-6" onClick={signIn} disabled={busy}>
        Sign in with Google
      </button>
      {error && (
        <p role="alert" className="mt-3 text-warn">
          {error}
        </p>
      )}
      <p className="mt-6 text-sm text-muted">
        Your name, email and scores are visible to the app admin. Interview recordings never leave your device.
      </p>
    </section>
  )
}
