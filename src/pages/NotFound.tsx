import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-slate-200">404</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">We couldn't find that page</h1>
      <p className="mt-2 text-slate-600">
        The lesson, challenge, or page you're looking for doesn't exist.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-lg bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-dark)]"
      >
        Back home
      </Link>
    </div>
  )
}
