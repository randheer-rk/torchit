import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Search } from 'lucide-react'
import { challenges } from '../data'
import { useProgress } from '../lib/progress'
import { DifficultyBadge, Pill, EmptyState } from '../components/ui'
import type { Difficulty, TopicTag } from '../types'

const DIFFS: (Difficulty | 'all')[] = ['all', 'beginner', 'intermediate', 'advanced']

export function Challenges() {
  const { state } = useProgress()
  const [q, setQ] = useState('')
  const [diff, setDiff] = useState<Difficulty | 'all'>('all')
  const [tag, setTag] = useState<TopicTag | 'all'>('all')

  const allTags = useMemo(
    () => Array.from(new Set(challenges.flatMap((c) => c.tags))).sort(),
    [],
  )

  const filtered = challenges.filter((c) => {
    if (diff !== 'all' && c.difficulty !== diff) return false
    if (tag !== 'all' && !c.tags.includes(tag)) return false
    if (q && !`${c.title} ${c.description}`.toLowerCase().includes(q.toLowerCase())) return false
    return true
  })

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Coding challenges</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          {challenges.length} hands-on problems — write tensor ops, fix broken training loops, build
          modules, debug shapes and devices, and optimize memory. Each has progressive hints and a
          full solution.
        </p>
      </header>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search challenges…"
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[var(--brand)] focus:outline-none"
          />
        </div>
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
      </div>

      {filtered.length === 0 ? (
        <EmptyState>No challenges match your filters.</EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => {
            const solved = state.solvedChallenges.includes(c.id)
            return (
              <Link
                key={c.id}
                to={`/challenge/${c.id}`}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 hover:border-[var(--brand)]"
              >
                <div className="mb-2 flex items-center justify-between">
                  <DifficultyBadge level={c.difficulty} />
                  {solved && <CheckCircle2 size={16} className="text-emerald-500" />}
                </div>
                <h3 className="font-semibold text-slate-900">{c.title}</h3>
                <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">{c.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.tags.slice(0, 3).map((t) => (
                    <Pill key={t}>{t}</Pill>
                  ))}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
