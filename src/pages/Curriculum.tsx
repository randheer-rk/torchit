import { Link } from 'react-router-dom'
import { Clock, CheckCircle2, Lock } from 'lucide-react'
import { useProgress } from '../lib/progress'
import { computeStats } from '../lib/stats'
import { modules, lessonsForModule, moduleById } from '../data'
import { ProgressBar } from '../components/ui'

export function Curriculum() {
  const { state } = useProgress()
  const stats = computeStats(state)

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Curriculum roadmap</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Ten levels, beginner to advanced. Each module builds on the last — but nothing is locked,
          so jump to whatever you need. Completion is tracked automatically as you finish lessons.
        </p>
      </header>

      <ol className="space-y-4">
        {modules.map((m, i) => {
          const mp = stats.perModule.find((p) => p.module.id === m.id)
          const lessons = lessonsForModule(m.id)
          const complete = mp && mp.total > 0 && mp.done === mp.total
          const prereqDone = m.prerequisites.every((pid) => {
            const pm = stats.perModule.find((p) => p.module.id === pid)
            return pm && pm.total > 0 && pm.done === pm.total
          })
          return (
            <li key={m.id} className="relative">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
                        {m.level}
                      </span>
                      <div>
                        <Link
                          to={`/module/${m.id}`}
                          className="text-lg font-bold text-slate-900 hover:text-[var(--brand)]"
                        >
                          {m.title}
                        </Link>
                        <p className="flex items-center gap-3 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} /> ~{m.estimatedHours}h
                          </span>
                          <span>{lessons.length} lessons</span>
                          {m.prerequisites.length > 0 && (
                            <span>
                              Prereq:{' '}
                              {m.prerequisites
                                .map((pid) => moduleById.get(pid)?.title ?? pid)
                                .join(', ')}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-slate-600">{m.description}</p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    {complete ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 size={14} /> Complete
                      </span>
                    ) : !prereqDone && m.prerequisites.length > 0 ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                        <Lock size={12} /> Prereqs suggested
                      </span>
                    ) : null}
                    <Link
                      to={`/module/${m.id}`}
                      className="rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-dark)]"
                    >
                      {mp && mp.done > 0 ? 'Continue' : 'Open module'}
                    </Link>
                  </div>
                </div>

                {mp && (
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs text-slate-500">
                      <span>
                        {mp.done}/{mp.total} lessons
                      </span>
                      <span>{Math.round(mp.pct)}%</span>
                    </div>
                    <ProgressBar value={mp.pct} />
                  </div>
                )}
              </div>
              {i < modules.length - 1 && (
                <div className="ml-[34px] h-4 w-px bg-slate-200" aria-hidden />
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
