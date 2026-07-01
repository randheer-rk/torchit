import { Link, useParams } from 'react-router-dom'
import { lessonById, quizzesForLesson } from '../data'
import { QuizCard } from '../components/Quiz'
import { EmptyState } from '../components/ui'
import { NotFound } from './NotFound'

export function QuizPage() {
  const { lessonId } = useParams()
  const lesson = lessonId ? lessonById.get(lessonId) : undefined
  if (!lesson) return <NotFound />
  const quizzes = quizzesForLesson(lesson.id)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to={`/lesson/${lesson.id}`} className="text-sm text-slate-500 hover:text-[var(--brand)]">
        ← {lesson.title}
      </Link>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">Quiz</h1>
      <p className="mt-1 text-slate-600">Test your understanding of “{lesson.title}.”</p>

      <div className="mt-6 space-y-4">
        {quizzes.length === 0 ? (
          <EmptyState>No quiz questions for this lesson yet.</EmptyState>
        ) : (
          quizzes.map((q, i) => <QuizCard key={q.id} quiz={q} index={i + 1} />)
        )}
      </div>
    </div>
  )
}
