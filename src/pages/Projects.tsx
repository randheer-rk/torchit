import { Link } from 'react-router-dom'
import { CheckCircle2, Database, ArrowRight } from 'lucide-react'
import { projects } from '../data'
import { useProgress } from '../lib/progress'
import { DifficultyBadge, Pill } from '../components/ui'

export function Projects() {
  const { state } = useProgress()

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Projects</h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Project-based learning that mirrors real work: build, train, evaluate, save, and serve.
          Each project lists step-by-step tasks, starter code, evaluation criteria, extensions, and
          reflection questions.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {projects.map((p) => {
          const done = state.completedProjects.includes(p.id)
          return (
            <Link
              key={p.id}
              to={`/project/${p.id}`}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 hover:border-[var(--brand)]"
            >
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Level {p.level}
                  </span>
                  <DifficultyBadge level={p.difficulty} />
                  {p.guided && <Pill>Guided</Pill>}
                </div>
                {done && <CheckCircle2 size={16} className="text-emerald-500" />}
              </div>
              <h3 className="font-semibold text-slate-900">{p.title}</h3>
              <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">{p.description}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Database size={12} /> {p.dataset}
                </span>
                <ArrowRight size={16} className="text-slate-400" />
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
