import { Link, useParams } from 'react-router-dom'
import { Clock, CheckCircle2, Circle, FileText, ArrowRight } from 'lucide-react'
import { useProgress } from '../lib/progress'
import {
  moduleById,
  lessonsForModule,
  projectsForModule,
  quizzesForLesson,
  challengesForLesson,
} from '../data'
import { DifficultyBadge, ProgressBar } from '../components/ui'
import { NotFound } from './NotFound'

export function ModuleDetail() {
  const { moduleId } = useParams()
  const { isLessonComplete } = useProgress()
  const module = moduleId ? moduleById.get(moduleId) : undefined
  if (!module) return <NotFound />

  const lessons = lessonsForModule(module.id)
  const projects = projectsForModule(module.id)
  const done = lessons.filter((l) => isLessonComplete(l.id)).length
  const pct = lessons.length ? (done / lessons.length) * 100 : 0

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/curriculum" className="text-sm text-slate-500 hover:text-[var(--brand)]">
        ← Curriculum
      </Link>

      <header className="mt-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
          Level {module.level}
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{module.title}</h1>
        <p className="mt-2 text-slate-600">{module.description}</p>
        <div className="mt-4 flex items-center gap-4 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Clock size={14} /> ~{module.estimatedHours}h
          </span>
          <span>{lessons.length} lessons</span>
        </div>
        <div className="mt-4 max-w-sm">
          <div className="mb-1 flex justify-between text-xs text-slate-500">
            <span>
              {done}/{lessons.length} complete
            </span>
            <span>{Math.round(pct)}%</span>
          </div>
          <ProgressBar value={pct} />
        </div>
      </header>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Lessons
        </h2>
        <ol className="space-y-2">
          {lessons.map((l, i) => {
            const complete = isLessonComplete(l.id)
            const nQuiz = quizzesForLesson(l.id).length
            const nChal = challengesForLesson(l.id).length
            const isStub = l.body.length === 0
            return (
              <li key={l.id}>
                <Link
                  to={`/lesson/${l.id}`}
                  className="group flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 hover:border-[var(--brand)]"
                >
                  {complete ? (
                    <CheckCircle2 size={20} className="shrink-0 text-emerald-500" />
                  ) : (
                    <Circle size={20} className="shrink-0 text-slate-300" />
                  )}
                  <span className="w-6 shrink-0 text-sm font-semibold text-slate-400">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900 group-hover:text-[var(--brand)]">
                      {l.title}
                    </p>
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={11} /> {l.estimatedMinutes} min
                      </span>
                      {nQuiz > 0 && <span>{nQuiz} quiz</span>}
                      {nChal > 0 && <span>{nChal} challenge</span>}
                      {isStub && (
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <FileText size={11} /> outline
                        </span>
                      )}
                    </p>
                  </div>
                  <DifficultyBadge level={l.difficulty} />
                </Link>
              </li>
            )
          })}
        </ol>
      </section>

      {projects.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Projects for this module
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {projects.map((p) => (
              <Link
                key={p.id}
                to={`/project/${p.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-[var(--brand)]"
              >
                <div>
                  <p className="font-medium text-slate-900">{p.title}</p>
                  <DifficultyBadge level={p.difficulty} />
                </div>
                <ArrowRight size={16} className="text-slate-400" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
