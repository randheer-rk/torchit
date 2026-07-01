import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { tips, lessonById } from '../data'
import { CodeBlock } from '../components/CodeBlock'
import { Pill, EmptyState } from '../components/ui'
import type { TopicTag } from '../types'

export function Tips() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<TopicTag | 'all'>('all')

  const cats = useMemo(() => Array.from(new Set(tips.map((t) => t.category))).sort(), [])

  const filtered = tips.filter((t) => {
    if (cat !== 'all' && t.category !== cat) return false
    if (q && !`${t.title} ${t.explanation} ${t.whenItMatters}`.toLowerCase().includes(q.toLowerCase()))
      return false
    return true
  })

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          PyTorch tips from experienced developers
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          {tips.length} practical habits that separate smooth PyTorch work from hours of debugging.
          Each includes the why, a before/after, and when it matters.
        </p>
      </header>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tips…"
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[var(--brand)] focus:outline-none"
          />
        </div>
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value as TopicTag | 'all')}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="all">All categories</option>
          {cats.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState>No tips match your search.</EmptyState>
      ) : (
        <div className="space-y-4">
          {filtered.map((t) => {
            const related = t.relatedLessonIds
              .map((id) => lessonById.get(id))
              .filter(Boolean)
              .slice(0, 3)
            return (
              <article key={t.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h2 className="font-semibold text-slate-900">{t.title}</h2>
                  <Pill>{t.category}</Pill>
                </div>
                <p className="text-sm text-slate-600">{t.explanation}</p>

                {(t.bad || t.good) && (
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {t.bad && (
                      <div>
                        <p className="mb-1 text-xs font-semibold text-rose-600">✗ Avoid</p>
                        <CodeBlock code={t.bad} />
                      </div>
                    )}
                    {t.good && (
                      <div>
                        <p className="mb-1 text-xs font-semibold text-emerald-600">✓ Better</p>
                        <CodeBlock code={t.good} />
                      </div>
                    )}
                  </div>
                )}

                <p className="mt-3 text-sm text-slate-500">
                  <span className="font-medium text-slate-700">When it matters: </span>
                  {t.whenItMatters}
                </p>

                {related.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-slate-400">Related:</span>
                    {related.map(
                      (l) =>
                        l && (
                          <Link
                            key={l.id}
                            to={`/lesson/${l.id}`}
                            className="font-medium text-[var(--brand)] hover:underline"
                          >
                            {l.title}
                          </Link>
                        ),
                    )}
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
