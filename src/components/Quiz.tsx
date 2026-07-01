import { useMemo, useState } from 'react'
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react'
import type { Quiz } from '../types'
import { useProgress } from '../lib/progress'
import { DifficultyBadge } from './ui'
import { HighlightedCode } from './CodeBlock'
import { InlineMd } from './content'
import { resourceById } from '../data'

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ')

function parsePairs(options: string[]) {
  return options.map((o) => {
    const [term, def] = o.split('::').map((x) => x.trim())
    return { term, def }
  })
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function QuizCard({ quiz, index }: { quiz: Quiz; index?: number }) {
  const { recordQuiz } = useProgress()
  const isRadio = ['multiple-choice', 'true-false', 'code-output', 'debug'].includes(quiz.type)
  const isText = quiz.type === 'fill-in-the-blank' || quiz.type === 'short-answer'
  const isMatch = quiz.type === 'matching'

  const [choice, setChoice] = useState<number | null>(null)
  const [textVal, setTextVal] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [correct, setCorrect] = useState<boolean | null>(null)

  const pairs = useMemo(() => (isMatch ? parsePairs(quiz.options ?? []) : []), [quiz, isMatch])
  const shuffledDefs = useMemo(() => shuffle(pairs.map((p) => p.def)), [pairs])
  const [matches, setMatches] = useState<Record<number, string>>({})

  const resource = quiz.resourceId ? resourceById.get(quiz.resourceId) : undefined

  const submit = () => {
    let ok = false
    if (isRadio) ok = choice === Number(quiz.answer)
    else if (quiz.type === 'fill-in-the-blank') ok = norm(textVal) === norm(String(quiz.answer))
    else if (quiz.type === 'short-answer') ok = textVal.trim().length > 0
    else if (isMatch) ok = pairs.every((p, i) => matches[i] === p.def)
    setCorrect(ok)
    setSubmitted(true)
    if (quiz.type !== 'short-answer') recordQuiz(quiz.id, ok)
  }

  const reset = () => {
    setChoice(null)
    setTextVal('')
    setMatches({})
    setSubmitted(false)
    setCorrect(null)
  }

  const canSubmit =
    (isRadio && choice !== null) ||
    (isText && textVal.trim().length > 0) ||
    (isMatch && Object.keys(matches).length === pairs.length)

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          {index !== undefined && (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
              {index}
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-500">
            {quiz.type.replace(/-/g, ' ')}
          </span>
        </div>
        <DifficultyBadge level={quiz.difficulty} />
      </div>

      <p className="font-medium text-slate-900">
        <InlineMd text={quiz.question} />
      </p>

      {quiz.code && (
        <pre className="code-surface mt-3 overflow-x-auto rounded-lg p-3 text-[13px] leading-relaxed">
          <HighlightedCode code={quiz.code} />
        </pre>
      )}

      {isRadio && (
        <ul className="mt-4 space-y-2">
          {(quiz.options ?? []).map((opt, i) => {
            const chosen = choice === i
            const isAnswer = i === Number(quiz.answer)
            const showState = submitted && (isAnswer || chosen)
            return (
              <li key={i}>
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm transition-colors ${
                    showState
                      ? isAnswer
                        ? 'border-emerald-300 bg-emerald-50'
                        : 'border-rose-300 bg-rose-50'
                      : chosen
                        ? 'border-[var(--brand)] bg-orange-50'
                        : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name={quiz.id}
                    checked={chosen}
                    disabled={submitted}
                    onChange={() => setChoice(i)}
                    className="accent-[var(--brand)]"
                  />
                  <span className="text-slate-700">{opt}</span>
                </label>
              </li>
            )
          })}
        </ul>
      )}

      {isText && (
        <div className="mt-4">
          <input
            type="text"
            value={textVal}
            disabled={submitted && quiz.type === 'fill-in-the-blank'}
            onChange={(e) => setTextVal(e.target.value)}
            placeholder={quiz.type === 'fill-in-the-blank' ? 'Type your answer…' : 'Write your answer…'}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
          />
        </div>
      )}

      {isMatch && (
        <ul className="mt-4 space-y-2">
          {pairs.map((p, i) => (
            <li key={i} className="flex flex-wrap items-center gap-2 text-sm">
              <span className="min-w-[40%] rounded-lg bg-slate-100 px-3 py-2 font-medium text-slate-700">
                {p.term}
              </span>
              <span className="text-slate-400">→</span>
              <select
                disabled={submitted}
                value={matches[i] ?? ''}
                onChange={(e) => setMatches((m) => ({ ...m, [i]: e.target.value }))}
                className={`flex-1 rounded-lg border px-2 py-2 ${
                  submitted
                    ? matches[i] === p.def
                      ? 'border-emerald-300 bg-emerald-50'
                      : 'border-rose-300 bg-rose-50'
                    : 'border-slate-300'
                }`}
              >
                <option value="">Choose…</option>
                {shuffledDefs.map((d, j) => (
                  <option key={j} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex items-center gap-3">
        {!submitted ? (
          <button
            type="button"
            onClick={submit}
            disabled={!canSubmit}
            className="rounded-lg bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-dark)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Check answer
          </button>
        ) : (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw size={14} /> Try again
          </button>
        )}
      </div>

      {submitted && (
        <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm">
          {quiz.type === 'short-answer' ? (
            <p className="mb-2 font-semibold text-slate-700">Model answer (self-check):</p>
          ) : correct ? (
            <p className="mb-2 inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <CheckCircle2 size={16} /> Correct
            </p>
          ) : (
            <p className="mb-2 inline-flex items-center gap-1.5 font-semibold text-rose-700">
              <XCircle size={16} /> Not quite
            </p>
          )}
          {quiz.type === 'short-answer' && (
            <p className="mb-2 text-slate-700">{String(quiz.answer)}</p>
          )}
          {quiz.type === 'fill-in-the-blank' && !correct && (
            <p className="mb-2 text-slate-600">
              Expected: <code className="rounded bg-slate-200 px-1">{String(quiz.answer)}</code>
            </p>
          )}
          <p className="text-slate-600">
            <InlineMd text={quiz.explanation} />
          </p>
          {resource && (
            <a
              href={resource.url}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-block text-xs font-medium text-[var(--brand)] underline underline-offset-2"
            >
              Review: {resource.title} →
            </a>
          )}
        </div>
      )}
    </div>
  )
}
