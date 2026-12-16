import type { Review, Source } from '../types'

const LABELS: Record<Review, string> = {
  draft: 'Draft',
  sourced: 'Checked against sources',
  expert: 'Reviewed by support professional',
}

export function ReviewLabel({ review, sources }: { review: Review; sources: Source[] }) {
  return (
    <div className="text-sm text-muted">
      <p>
        Content status: <strong className="text-warn">{LABELS[review]}</strong>
      </p>
      {sources.length > 0 && (
        <details className="mt-1">
          <summary className="cursor-pointer">Sources</summary>
          <ul className="mt-1 list-disc pl-5">
            {sources.map((s) => (
              <li key={s.url}>
                <a className="underline" href={s.url} target="_blank" rel="noreferrer">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}
