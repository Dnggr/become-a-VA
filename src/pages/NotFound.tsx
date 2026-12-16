import { Link } from 'react-router'

export function NotFound({ message = 'Page not found' }: { message?: string }) {
  return (
    <section>
      <h1 className="text-3xl">{message}</h1>
      <Link to="/" className="btn btn-quiet mt-4">
        Go home
      </Link>
    </section>
  )
}
