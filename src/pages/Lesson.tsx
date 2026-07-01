import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Circle,
  Clock,
  Target,
  AlertTriangle,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  FileText,
} from 'lucide-react'
import { useProgress } from '../lib/progress'
import {
  lessonById,
  moduleById,
  lessonsForModule,
  quizzesForLesson,
  challengesForLesson,
  resolveResources,
  orderedLessons,
} from '../data'
import { DifficultyBadge } from '../components/ui'
import { ContentRenderer, InlineMd } from '../components/content'
import { CodeBlock } from '../components/CodeBlock'
import { QuizCard } from '../components/Quiz'
import { ResourceCard } from '../components/ResourceCard'
import { NotFound } from './NotFound'

type Tab = 'explanation' | 'code' | 'practice' | 'resources' | 'notes'

export function LessonPage() {
  const { lessonId } = useParams()
  const { isLessonComplete, toggleLesson, isBookmarked, toggleBookmark, state, setNote } =
    useProgress()
  const [tab, setTab] = useState<Tab>('explanation')

  const lesson = lessonId ? lessonById.get(lessonId) : undefined

  const idx = useMemo(
    () => orderedLessons.findIndex((l) => l.id === lessonId),
    [lessonId],
  )

  if (!lesson) return <NotFound />

  const module = moduleById.get(lesson.moduleId)
  const siblings = module ? lessonsForModule(module.id) : []
  const quizzes = quizzesForLesson(lesson.id)
  const challenges = challengesForLesson(lesson.id)
  const resources = resolveResources(lesson.resourceIds)
  const isStub = lesson.body.length === 0
  const complete = isLessonComplete(lesson.id)
  const bookmarked = isBookmarked(lesson.id)
  const prev = idx > 0 ? orderedLessons[idx - 1] : undefined
  const next = idx >= 0 && idx < orderedLessons.length - 1 ? orderedLessons[idx + 1] : undefined

  const tabs: { id: Tab; label: string; show: boolean }[] = [
    { id: 'explanation', label: 'Explanation', show: true },
    { id: 'code', label: 'Code', show: (lesson.codeExamples?.length ?? 0) > 0 },
    { id: 'practice', label: `Practice (${quizzes.length + challenges.length})`, show: quizzes.length + challenges.length > 0 },
    { id: 'resources', label: `Resources (${resources.length})`, show: resources.length > 0 },
    { id: 'notes', label: 'Notes', show: true },
  ]
  const visibleTabs = tabs.filter((t) => t.show)
  const activeTab = visibleTabs.some((t) => t.id === tab) ? tab : 'explanation'

  return (
    <div className="mx-auto flex max-w-6xl gap-8 px-4 py-8">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-20">
          <Link
            to={module ? `/module/${module.id}` : '/curriculum'}
            className="text-xs font-semibold uppercase tracking-wider text-slate-400 hover:text-[var(--brand)]"
          >
            ← Level {module?.level}: {module?.title}
          </Link>
          <nav className="mt-3 max-h-[calc(100vh-7rem)] space-y-0.5 overflow-y-auto pr-2" aria-label="Lessons in module">
            {siblings.map((l) => {
              const active = l.id === lesson.id
              return (
                <Link
                  key={l.id}
                  to={`/lesson/${l.id}`}
                  className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm ${
                    active
                      ? 'bg-orange-50 font-medium text-[var(--brand)]'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {isLessonComplete(l.id) ? (
                    <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
                  ) : (
                    <Circle size={14} className="shrink-0 text-slate-300" />
                  )}
                  <span className="truncate">{l.title}</span>
                </Link>
              )
            })}
          </nav>
        </div>
      </aside>

      <article className="min-w-0 flex-1">
        <header className="border-b border-slate-200 pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <DifficultyBadge level={lesson.difficulty} />
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock size={12} /> {lesson.estimatedMinutes} min
            </span>
            {isStub && (
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                <FileText size={11} /> Outline lesson
              </span>
            )}
          </div>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{lesson.title}</h1>
          <p className="mt-2 text-slate-600">{lesson.summary}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => toggleLesson(lesson.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold ${
                complete
                  ? 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              <CheckCircle2 size={15} /> {complete ? 'Completed' : 'Mark complete'}
            </button>
            <button
              type="button"
              onClick={() => toggleBookmark(lesson.id)}
              aria-pressed={bookmarked}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              {bookmarked ? (
                <BookmarkCheck size={15} className="text-[var(--brand)]" />
              ) : (
                <Bookmark size={15} />
              )}
              {bookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>
          </div>
        </header>

        <div className="sticky top-16 z-10 -mx-4 mt-4 border-b border-slate-200 bg-[var(--bg)]/95 px-4 backdrop-blur">
          <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Lesson sections">
            {visibleTabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={activeTab === t.id}
                onClick={() => setTab(t.id)}
                className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${
                  activeTab === t.id
                    ? 'border-[var(--brand)] text-[var(--brand)]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="py-6">
          {activeTab === 'explanation' && (
            <>
              <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h2 className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <Target size={15} className="text-[var(--brand)]" /> Learning objectives
                </h2>
                <ul className="space-y-1 text-sm text-slate-600">
                  {lesson.objectives.map((o, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-[var(--brand)]">▸</span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {isStub ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
                  <p className="font-medium text-slate-800">This is an outline lesson.</p>
                  <p className="mt-2">
                    The objectives above define exactly what to learn here, and the curated
                    resources below are the recommended reading to master it. Full written
                    explanations are being expanded across the curriculum — see the{' '}
                    <Link to="/about" className="font-medium text-[var(--brand)] underline">
                      About page
                    </Link>{' '}
                    for how lessons are authored and how to contribute one using the same data
                    format.
                  </p>
                </div>
              ) : (
                <ContentRenderer blocks={lesson.body} />
              )}

              {lesson.commonMistakes && lesson.commonMistakes.length > 0 && (
                <section className="mt-8">
                  <h2 className="mb-3 inline-flex items-center gap-1.5 text-lg font-bold text-slate-900">
                    <AlertTriangle size={18} className="text-amber-500" /> Common mistakes
                  </h2>
                  <div className="space-y-3">
                    {lesson.commonMistakes.map((m, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
                        <p className="font-medium text-slate-900">
                          <InlineMd text={m.mistake} />
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          <InlineMd text={m.fix} />
                        </p>
                        {(m.bad || m.good) && (
                          <div className="mt-3 grid gap-2 sm:grid-cols-2">
                            {m.bad && (
                              <div>
                                <p className="mb-1 text-xs font-semibold text-rose-600">✗ Avoid</p>
                                <CodeBlock code={m.bad} />
                              </div>
                            )}
                            {m.good && (
                              <div>
                                <p className="mb-1 text-xs font-semibold text-emerald-600">
                                  ✓ Better
                                </p>
                                <CodeBlock code={m.good} />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {lesson.expertTips && lesson.expertTips.length > 0 && (
                <section className="mt-8">
                  <h2 className="mb-3 inline-flex items-center gap-1.5 text-lg font-bold text-slate-900">
                    <Sparkles size={18} className="text-[var(--brand)]" /> Tips from experienced
                    developers
                  </h2>
                  <div className="space-y-3">
                    {lesson.expertTips.map((t, i) => (
                      <div
                        key={i}
                        className="rounded-xl border-l-4 border-[var(--brand)] bg-orange-50/50 p-4"
                      >
                        <p className="font-medium text-slate-900">{t.tip}</p>
                        <p className="mt-1 text-sm text-slate-600">
                          <span className="font-medium">Why: </span>
                          {t.why}
                        </p>
                        {t.when && (
                          <p className="mt-1 text-sm text-slate-500">
                            <span className="font-medium">When: </span>
                            {t.when}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <div className="mt-8 rounded-xl bg-slate-900 p-5 text-slate-100">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Summary
                </p>
                <p className="mt-1 text-sm">{lesson.summary}</p>
              </div>
            </>
          )}

          {activeTab === 'code' && (
            <div>
              {lesson.codeExamples?.map((ex, i) => (
                <div key={i} className="mb-6">
                  <h3 className="font-semibold text-slate-900">{ex.title}</h3>
                  {ex.explanation && <p className="mt-1 text-sm text-slate-600">{ex.explanation}</p>}
                  <CodeBlock code={ex.code} output={ex.output} />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'practice' && (
            <div className="space-y-6">
              {quizzes.length > 0 && (
                <section>
                  <h2 className="mb-3 text-lg font-bold text-slate-900">Mini quiz</h2>
                  <div className="space-y-4">
                    {quizzes.map((q, i) => (
                      <QuizCard key={q.id} quiz={q} index={i + 1} />
                    ))}
                  </div>
                </section>
              )}
              {challenges.length > 0 && (
                <section>
                  <h2 className="mb-3 text-lg font-bold text-slate-900">Hands-on challenges</h2>
                  <div className="space-y-2">
                    {challenges.map((c) => (
                      <Link
                        key={c.id}
                        to={`/challenge/${c.id}`}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-[var(--brand)]"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{c.title}</p>
                          <DifficultyBadge level={c.difficulty} />
                        </div>
                        <ArrowRight size={16} className="text-slate-400" />
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {activeTab === 'resources' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {resources.map((r) => (
                <ResourceCard key={r.id} resource={r} />
              ))}
            </div>
          )}

          {activeTab === 'notes' && (
            <div>
              <h2 className="mb-2 text-lg font-bold text-slate-900">Your notes</h2>
              <p className="mb-3 text-sm text-slate-500">
                Saved locally in your browser, per lesson.
              </p>
              <textarea
                value={state.notes[lesson.id] ?? ''}
                onChange={(e) => setNote(lesson.id, e.target.value)}
                rows={10}
                placeholder="Jot down what clicked, questions to revisit, or code you want to remember…"
                className="w-full rounded-xl border border-slate-300 p-4 text-sm focus:border-[var(--brand)] focus:outline-none"
              />
            </div>
          )}
        </div>

        <nav className="mt-6 flex items-stretch justify-between gap-3 border-t border-slate-200 pt-6">
          {prev ? (
            <Link
              to={`/lesson/${prev.id}`}
              className="group flex flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 hover:border-[var(--brand)]"
            >
              <ArrowLeft size={18} className="shrink-0 text-slate-400" />
              <span className="min-w-0">
                <span className="block text-xs text-slate-400">Previous</span>
                <span className="block truncate font-medium text-slate-800">{prev.title}</span>
              </span>
            </Link>
          ) : (
            <span className="flex-1" />
          )}
          {next ? (
            <Link
              to={`/lesson/${next.id}`}
              className="group flex flex-1 items-center justify-end gap-3 rounded-xl border border-slate-200 bg-white p-4 text-right hover:border-[var(--brand)]"
            >
              <span className="min-w-0">
                <span className="block text-xs text-slate-400">Next up</span>
                <span className="block truncate font-medium text-slate-800">{next.title}</span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-[var(--brand)]" />
            </Link>
          ) : (
            <span className="flex-1" />
          )}
        </nav>
      </article>
    </div>
  )
}
