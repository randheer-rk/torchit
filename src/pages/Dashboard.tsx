import { Link } from 'react-router-dom'
import { Flame, BookOpen, Trophy, Code2, FolderGit2, Bookmark, ArrowRight, RotateCcw } from 'lucide-react'
import { useProgress } from '../lib/progress'
import { computeStats } from '../lib/stats'
import {
  totalLessonCount,
  totalChallengeCount,
  totalProjectCount,
  totalQuizCount,
} from '../data'
import { ProgressBar, Pill, EmptyState } from '../components/ui'

export function Dashboard() {
  const { state, reset } = useProgress()
  const s = computeStats(state)

  const metrics = [
    { icon: BookOpen, label: 'Lessons completed', value: `${s.lessonsDone}/${totalLessonCount}` },
    { icon: Trophy, label: 'Quizzes passed', value: `${s.quizzesPassed}/${totalQuizCount}` },
    { icon: Code2, label: 'Challenges solved', value: `${s.challengesSolved}/${totalChallengeCount}` },
    { icon: FolderGit2, label: 'Projects completed', value: `${s.projectsDone}/${totalProjectCount}` },
  ]

  const hasProgress = s.lessonsDone > 0 || s.quizzesAttempted > 0 || s.challengesSolved > 0

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Your dashboard</h1>
          <p className="mt-1 text-slate-600">Track completion, find weak spots, and pick what's next.</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-sm font-semibold text-[var(--brand-dark)]">
          <Flame size={15} /> {s.streak}-day streak
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-semibold text-slate-900">Overall completion</span>
          <span className="text-sm text-slate-500">{Math.round(s.completionPct)}%</span>
        </div>
        <ProgressBar value={s.completionPct} label="Overall completion" />
        {s.nextLesson && (
          <Link
            to={`/lesson/${s.nextLesson.id}`}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-dark)]"
          >
            {s.lessonsDone > 0 ? 'Resume' : 'Start'}: {s.nextLesson.title} <ArrowRight size={15} />
          </Link>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((m) => {
          const Icon = m.icon
          return (
            <div key={m.label} className="rounded-xl border border-slate-200 bg-white p-4">
              <Icon size={18} className="text-[var(--brand)]" />
              <p className="mt-2 text-xl font-bold text-slate-900">{m.value}</p>
              <p className="text-xs text-slate-500">{m.label}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-lg font-bold text-slate-900">Skill map</h2>
          <div className="space-y-2">
            {s.perModule.map((mp) => (
              <Link
                key={mp.module.id}
                to={`/module/${mp.module.id}`}
                className="block rounded-xl border border-slate-200 bg-white p-3 hover:border-[var(--brand)]"
              >
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    <span className="text-slate-400">L{mp.module.level}</span> {mp.module.title}
                  </span>
                  <span className="text-xs text-slate-400">
                    {mp.done}/{mp.total}
                  </span>
                </div>
                <ProgressBar value={mp.pct} />
              </Link>
            ))}
          </div>
        </section>

        <div className="space-y-6">
          <section>
            <h2 className="mb-3 text-lg font-bold text-slate-900">Weak topics</h2>
            {s.weakTopics.length === 0 ? (
              <EmptyState>
                No weak spots flagged yet. Quizzes you miss will surface their topics here.
              </EmptyState>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="mb-2 text-sm text-slate-600">
                  Topics from quiz questions you missed — worth a review:
                </p>
                <div className="flex flex-wrap gap-2">
                  {s.weakTopics.map((t) => (
                    <Pill key={t}>{t}</Pill>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 inline-flex items-center gap-1.5 text-lg font-bold text-slate-900">
              <Bookmark size={17} /> Bookmarked lessons
            </h2>
            {s.bookmarkedLessons.length === 0 ? (
              <EmptyState>Bookmark lessons to pin them here.</EmptyState>
            ) : (
              <ul className="space-y-2">
                {s.bookmarkedLessons.map((l) => (
                  <li key={l.id}>
                    <Link
                      to={`/lesson/${l.id}`}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 text-sm hover:border-[var(--brand)]"
                    >
                      <span className="font-medium text-slate-700">{l.title}</span>
                      <ArrowRight size={15} className="text-slate-400" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {hasProgress && (
        <div className="mt-10 border-t border-slate-200 pt-6">
          <button
            type="button"
            onClick={() => {
              if (confirm('Reset all progress? This clears completed lessons, quizzes, and notes.'))
                reset()
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-600 hover:text-rose-700"
          >
            <RotateCcw size={14} /> Reset all progress
          </button>
        </div>
      )}
    </div>
  )
}
