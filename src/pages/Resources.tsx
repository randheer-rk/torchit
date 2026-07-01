import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { resources } from '../data'
import { ResourceCard } from '../components/ResourceCard'
import { EmptyState } from '../components/ui'
import type { Difficulty, ResourceType, TopicTag } from '../types'

const TYPES: (ResourceType | 'all')[] = [
  'all', 'official-docs', 'tutorial', 'article', 'pdf-book', 'course', 'github', 'video',
  'interactive-book',
]
const DIFFS: (Difficulty | 'all')[] = ['all', 'beginner', 'intermediate', 'advanced']

export function Resources() {
  const [q, setQ] = useState('')
  const [type, setType] = useState<ResourceType | 'all'>('all')
  const [diff, setDiff] = useState<Difficulty | 'all'>('all')
  const [tag, setTag] = useState<TopicTag | 'all'>('all')
  const [freeOnly, setFreeOnly] = useState(false)

  const allTags = useMemo(
    () => Array.from(new Set(resources.flatMap((r) => r.tags))).sort(),
    [],
  )

  const filtered = resources.filter((r) => {
    if (type !== 'all' && r.type !== type) return false
    if (diff !== 'all' && r.difficulty !== diff) return false
    if (tag !== 'all' && !r.tags.includes(tag)) return false
    if (freeOnly && !r.free) return false
    if (q && !`${r.title} ${r.source} ${r.description}`.toLowerCase().includes(q.toLowerCase()))
      return false
    return true
  })

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Resource library</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          {resources.length} hand-picked, free-first PyTorch resources — official docs, courses,
          books, repos, and explainers. Every link is verified and noted with why it's useful and
          where it fits in the curriculum.
        </p>
      </header>

      <div className="mb-6 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search resources by title, author, or description…"
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[var(--brand)] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as ResourceType | 'all')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm capitalize"
          >
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {t === 'all' ? 'All types' : t.replace(/-/g, ' ')}
              </option>
            ))}
          </select>
          <select
            value={diff}
            onChange={(e) => setDiff(e.target.value as Difficulty | 'all')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm capitalize"
          >
            {DIFFS.map((d) => (
              <option key={d} value={d}>
                {d === 'all' ? 'All levels' : d}
              </option>
            ))}
          </select>
          <select
            value={tag}
            onChange={(e) => setTag(e.target.value as TopicTag | 'all')}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="all">All topics</option>
            {allTags.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={freeOnly}
              onChange={(e) => setFreeOnly(e.target.checked)}
              className="accent-[var(--brand)]"
            />
            Free only
          </label>
          <span className="ml-auto text-sm text-slate-400">{filtered.length} results</span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState>No resources match your filters.</EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <ResourceCard key={r.id} resource={r} />
          ))}
        </div>
      )}
    </div>
  )
}
