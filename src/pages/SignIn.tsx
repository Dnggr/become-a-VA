import { useAuth } from '../lib/auth'

export function SignIn() {
  const { signIn, error, busy } = useAuth()
  return (
    <section className="mx-auto max-w-md py-10">
      <h1 className="text-4xl">Shift Ready</h1>
      <p className="mt-3 text-muted">
        Practice remote IT and chat support by doing the work: talk to customers, run checks, fix the problem and write
        it up.
      </p>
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
