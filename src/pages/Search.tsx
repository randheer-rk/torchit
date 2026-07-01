import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import { lessons, modules, resources, challenges, projects, tips } from '../data'
import { DifficultyBadge, EmptyState } from '../components/ui'

interface Hit {
  kind: string
  title: string
  to?: string
  href?: string
  meta?: string
}

function buildHits(q: string): Hit[] {
  const t = q.toLowerCase()
  if (t.length < 2) return []
  const has = (...s: (string | undefined)[]) => s.join(' ').toLowerCase().includes(t)
  const hits: Hit[] = []

  for (const l of lessons)
    if (has(l.title, l.summary, ...l.objectives))
      hits.push({ kind: 'Lesson', title: l.title, to: `/lesson/${l.id}`, meta: `Level ${l.level}` })
  for (const m of modules)
    if (has(m.title, m.description))
      hits.push({ kind: 'Module', title: m.title, to: `/module/${m.id}`, meta: `Level ${m.level}` })
  for (const c of challenges)
    if (has(c.title, c.description, ...c.tags))
      hits.push({ kind: 'Challenge', title: c.title, to: `/challenge/${c.id}`, meta: c.difficulty })
  for (const p of projects)
    if (has(p.title, p.description, ...p.concepts))
      hits.push({ kind: 'Project', title: p.title, to: `/project/${p.id}`, meta: p.difficulty })
  for (const r of resources)
    if (has(r.title, r.source, r.description))
      hits.push({ kind: 'Resource', title: r.title, href: r.url, meta: r.source })
  for (const tip of tips)
    if (has(tip.title, tip.explanation))
      hits.push({ kind: 'Tip', title: tip.title, to: '/tips', meta: tip.category })

  return hits
}

export function SearchPage() {
  const [q, setQ] = useState('')
  const hits = useMemo(() => buildHits(q), [q])

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">Search</h1>
      <p className="mt-1 text-slate-600">
        Search across lessons, modules, challenges, projects, resources, and tips.
      </p>

      <div className="relative mt-5">
        <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Type at least 2 characters…"
          className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-3 text-sm focus:border-[var(--brand)] focus:outline-none"
        />
      </div>

      <div className="mt-6">
        {q.length >= 2 && hits.length === 0 && <EmptyState>No matches for “{q}”.</EmptyState>}
        {hits.length > 0 && (
          <>
            <p className="mb-3 text-sm text-slate-400">{hits.length} results</p>
            <ul className="space-y-2">
              {hits.map((h, i) => {
                const inner = (
                  <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-[var(--brand)]">
                    <div>
                      <span className="mb-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        {h.kind}
                      </span>
                      <p className="font-medium text-slate-900">{h.title}</p>
                    </div>
                    {h.meta &&
                      (['beginner', 'intermediate', 'advanced'].includes(h.meta) ? (
                        <DifficultyBadge level={h.meta as 'beginner'} />
                      ) : (
                        <span className="text-xs text-slate-400">{h.meta}</span>
                      ))}
                  </div>
                )
                return (
                  <li key={i}>
                    {h.to ? (
                      <Link to={h.to}>{inner}</Link>
                    ) : (
                      <a href={h.href} target="_blank" rel="noreferrer">
                        {inner}
                      </a>
                    )}
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
