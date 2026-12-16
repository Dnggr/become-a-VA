import { useState } from 'react'
import { useAuth } from '../lib/auth'
import { useProgress } from '../lib/progress'

export function Settings() {
  const { signOut } = useAuth()
  const { progress, loaded } = useProgress()
  return (
    <section className="max-w-md">
      <h1 className="text-3xl">Settings</h1>
      {/* Wait for the saved name, so the box never starts with the Google name and overwrites it. */}
      {loaded && progress ? (
        <NameForm initial={progress.name} />
      ) : (
        <p className="mt-4 text-muted">Loading your settings…</p>
      )}
      <p className="mt-6 text-sm text-muted">Signed in with</p>
      <p>{progress?.email}</p>
      <button className="btn btn-quiet mt-6" onClick={signOut}>
        Sign out
      </button>
    </section>
  )
}

function NameForm({ initial }: { initial: string }) {
  const { setName } = useProgress()
  const [name, setDraft] = useState(initial)
  const [saved, setSaved] = useState(false)
  const clean = name.trim()

  return (
    <form
      className="mt-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!clean) return
        setName(clean)
        setSaved(true)
      }}
    >
      <label className="flex flex-col gap-1 font-bold">
        Your name
        <input
          value={name}
          maxLength={80}
          onChange={(e) => {
            setDraft(e.target.value)
            setSaved(false)
          }}
          className="rounded-md border-2 border-edge bg-panel px-2 py-2 font-normal"
        />
      </label>
      <button className="btn mt-3" disabled={!clean}>
        Save
      </button>
      {saved && (
        <p role="status" className="mt-2 text-sm text-muted">
          Saved.
        </p>
      )}
    </form>
  )
}
