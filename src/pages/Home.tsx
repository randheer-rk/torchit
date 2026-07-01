import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Code2, FolderGit2, Library, Lightbulb, Trophy } from 'lucide-react'
import { useProgress } from '../lib/progress'
import { computeStats } from '../lib/stats'
import {
  modules,
  totalLessonCount,
  totalQuizCount,
  totalChallengeCount,
  totalProjectCount,
  totalResourceCount,
  totalTipCount,
  challenges,
  projects,
  orderedLessons,
} from '../data'
import { DifficultyBadge, ProgressBar } from '../components/ui'

const STATS = [
  { icon: BookOpen, label: 'Lessons', get: () => totalLessonCount },
  { icon: Trophy, label: 'Quiz questions', get: () => totalQuizCount },
  { icon: Code2, label: 'Coding challenges', get: () => totalChallengeCount },
  { icon: FolderGit2, label: 'Projects', get: () => totalProjectCount },
  { icon: Library, label: 'Curated resources', get: () => totalResourceCount },
  { icon: Lightbulb, label: 'Expert tips', get: () => totalTipCount },
]

export function Home() {
  const { state } = useProgress()
  const stats = computeStats(state)
  const started = stats.lessonsDone > 0
  const firstLesson = orderedLessons[0]
  const featuredChallenge = challenges.find((c) => c.difficulty === 'beginner') ?? challenges[0]
  const featuredProject = projects.find((p) => p.id === 'p2') ?? projects[0]

  return (
    <div>
      <section className="border-b border-slate-200 bg-gradient-to-b from-orange-50/60 to-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <p className="mb-3 inline-flex items-center rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-[var(--brand-dark)]">
            Beginner → Advanced · 10 levels · free & open
          </p>
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Learn PyTorch deeply — from tensors to production.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-600">
            A structured, hands-on curriculum that takes you from Python and tensor basics through
            neural networks, computer vision, transformers, distributed training, and deployment —
            with quizzes, coding challenges, projects, and expert tips at every step.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to={firstLesson ? `/lesson/${firstLesson.id}` : '/curriculum'}
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--brand-dark)]"
            >
              Start learning <ArrowRight size={16} />
            </Link>
            {started && stats.nextLesson && (
              <Link
                to={`/lesson/${stats.nextLesson.id}`}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Resume: {stats.nextLesson.title}
              </Link>
            )}
            <Link
              to="/curriculum"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              See the roadmap
            </Link>
          </div>

          {started && (
            <div className="mt-8 max-w-md rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">Your progress</span>
                <span className="text-slate-500">{Math.round(stats.completionPct)}% complete</span>
              </div>
              <ProgressBar value={stats.completionPct} label="Overall completion" />
              <p className="mt-2 text-xs text-slate-500">
                {stats.lessonsDone}/{totalLessonCount} lessons · {stats.challengesSolved} challenges
                solved · {stats.streak}-day streak 🔥
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {STATS.map((s) => {
            const Icon = s.icon
            return (
              <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4">
                <Icon size={20} className="text-[var(--brand)]" />
                <p className="mt-2 text-2xl font-bold text-slate-900">{s.get()}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">The learning path</h2>
          <Link to="/curriculum" className="text-sm font-semibold text-[var(--brand)] hover:underline">
            View all 10 modules →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.slice(0, 6).map((m) => {
            const mp = stats.perModule.find((p) => p.module.id === m.id)
            return (
              <Link
                key={m.id}
                to={`/module/${m.id}`}
                className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 hover:border-[var(--brand)]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Level {m.level}
                  </span>
                  <span className="text-xs text-slate-400">{m.estimatedHours}h</span>
                </div>
                <h3 className="mt-1 font-semibold text-slate-900 group-hover:text-[var(--brand)]">
                  {m.title}
                </h3>
                <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">{m.description}</p>
                {mp && mp.done > 0 && (
                  <div className="mt-3">
                    <ProgressBar value={mp.pct} />
                  </div>
                )}
              </Link>
            )
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-4 lg:grid-cols-2">
          {featuredChallenge && (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
                Featured challenge
              </p>
              <div className="mt-2 flex items-center gap-2">
                <h3 className="font-semibold text-slate-900">{featuredChallenge.title}</h3>
                <DifficultyBadge level={featuredChallenge.difficulty} />
              </div>
              <p className="mt-2 text-sm text-slate-600 line-clamp-3">
                {featuredChallenge.description}
              </p>
              <Link
                to={`/challenge/${featuredChallenge.id}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] hover:underline"
              >
                Try it <ArrowRight size={14} />
              </Link>
            </div>
          )}
          {featuredProject && (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
                Featured project
              </p>
              <div className="mt-2 flex items-center gap-2">
                <h3 className="font-semibold text-slate-900">{featuredProject.title}</h3>
                <DifficultyBadge level={featuredProject.difficulty} />
              </div>
              <p className="mt-2 text-sm text-slate-600 line-clamp-3">
                {featuredProject.description}
              </p>
              <Link
                to={`/project/${featuredProject.id}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] hover:underline"
              >
                Build it <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
