import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Database, ListChecks, Rocket, HelpCircle } from 'lucide-react'
import { projectById, resolveResources } from '../data'
import { useProgress } from '../lib/progress'
import { DifficultyBadge, Pill } from '../components/ui'
import { CodeBlock } from '../components/CodeBlock'
import { ResourceCard } from '../components/ResourceCard'
import { NotFound } from './NotFound'

export function ProjectDetail() {
  const { projectId } = useParams()
  const { state, toggleProject } = useProgress()
  const project = projectId ? projectById.get(projectId) : undefined
  if (!project) return <NotFound />

  const done = state.completedProjects.includes(project.id)
  const resources = resolveResources(project.resourceIds)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/projects" className="text-sm text-slate-500 hover:text-[var(--brand)]">
        ← All projects
      </Link>

      <header className="mt-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Level {project.level}
          </span>
          <DifficultyBadge level={project.difficulty} />
          {project.guided && <Pill>Guided</Pill>}
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{project.title}</h1>
        <p className="mt-2 text-slate-600">{project.description}</p>
        <p className="mt-3 rounded-lg bg-orange-50 p-3 text-sm text-slate-700">
          <span className="font-semibold">Real-world use case: </span>
          {project.useCase}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Database size={14} /> {project.dataset}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.concepts.map((c) => (
            <Pill key={c}>{c}</Pill>
          ))}
        </div>
      </header>

      <section className="mt-8">
        <h2 className="mb-3 inline-flex items-center gap-1.5 text-lg font-bold text-slate-900">
          <ListChecks size={18} className="text-[var(--brand)]" /> Step by step
        </h2>
        <ol className="space-y-3">
          {project.steps.map((s, i) => (
            <li key={i} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
                {i + 1}
              </span>
              <div>
                <p className="font-medium text-slate-900">{s.title}</p>
                <p className="mt-0.5 text-sm text-slate-600">{s.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-bold text-slate-900">Starter code</h2>
        <CodeBlock code={project.starterCode} />
      </section>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <CheckCircle2 size={15} className="text-emerald-500" /> Evaluation criteria
          </h2>
          <ul className="space-y-1 text-sm text-slate-600">
            {project.evaluation.map((e, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-emerald-500">✓</span>
                {e}
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <Rocket size={15} className="text-[var(--brand)]" /> Extensions
          </h2>
          <ul className="space-y-1 text-sm text-slate-600">
            {project.extensions.map((e, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-[var(--brand)]">→</span>
                {e}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
        <h2 className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
          <HelpCircle size={15} className="text-slate-500" /> Reflection questions
        </h2>
        <ul className="space-y-1.5 text-sm text-slate-600">
          {project.reflection.map((r, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-slate-400">?</span>
              {r}
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-6 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
        <span className="font-semibold">Expected result: </span>
        {project.expectedResult}
      </p>

      {resources.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-bold text-slate-900">Suggested resources</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {resources.map((r) => (
              <ResourceCard key={r.id} resource={r} />
            ))}
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => toggleProject(project.id)}
        className={`mt-8 w-full rounded-lg px-4 py-2.5 text-sm font-semibold ${
          done
            ? 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
            : 'bg-emerald-600 text-white hover:bg-emerald-700'
        }`}
      >
        {done ? 'Mark as not completed' : 'Mark project complete'}
      </button>
    </div>
  )
}
