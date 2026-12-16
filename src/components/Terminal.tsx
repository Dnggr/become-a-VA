// Ported from netlearning's Terminal, without the ticket quote and diagnosis question.
import { useEffect, useRef, useState } from 'react'
import type { Scenario } from '../types'
import { execute } from './terminalSim'

const SUGGESTIONS = ['ipconfig', 'ping 8.8.8.8', 'ping example.com', 'nslookup example.com']

export function Terminal({ scenario, onRun }: { scenario: Scenario; onRun?: (input: string) => void }) {
  const [pc, setPc] = useState(scenario)
  const [history, setHistory] = useState<{ input: string; output: string[] }[]>([])
  const [input, setInput] = useState('')
  const screen = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight
  }, [history])

  const submit = (text: string) => {
    if (!text.trim()) return
    const result = execute(pc, text)
    setPc(result.scenario)
    setHistory([...history, { input: text, output: result.output }])
    setInput('')
    onRun?.(text)
  }

  return (
    <div>
      <div
        ref={screen}
        role="log"
        aria-label="Command output"
        className="h-56 overflow-auto rounded-t-lg border-2 border-b-0 border-edge bg-[#0b1220] p-3 font-mono text-sm whitespace-pre text-white"
      >
        {history.length === 0 && <p className="text-[#c3cfdb]">Type a command below, or pick a suggestion.</p>}
        {history.map((entry, i) => (
          <div key={i} className="mb-3">
            <p className="text-pair-orange">C:\&gt; {entry.input}</p>
            {entry.output.map((line, j) => (
              <p key={j} className="min-h-[1.2em]">
                {line}
              </p>
            ))}
          </div>
        ))}
      </div>
      <form
        className="flex rounded-b-lg border-2 border-edge bg-surface"
        onSubmit={(e) => {
          e.preventDefault()
          submit(input)
        }}
      >
        <label className="flex flex-1 items-center gap-2 px-3 font-mono">
          <span aria-hidden className="flex-none whitespace-nowrap">
            C:\&gt;
          </span>
          <input
            aria-label="Command"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full min-w-0 bg-transparent py-2 outline-none"
          />
        </label>
        <button className="btn btn-flat rounded-none rounded-br-md">Run</button>
      </form>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            className="cursor-pointer rounded-md border-2 border-edge bg-surface px-3 py-1.5 font-mono text-sm hover:border-ink"
            onClick={() => submit(s)}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  )
}
