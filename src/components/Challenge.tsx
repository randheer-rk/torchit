import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Lightbulb,
  Eye,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ListChecks,
} from 'lucide-react'
import type { Challenge } from '../types'
import { useProgress } from '../lib/progress'
import { DifficultyBadge, Pill } from './ui'
import { CodeEditor } from './CodeEditor'
import { CodeBlock } from './CodeBlock'
import { InlineMd } from './content'
import { lessonById } from '../data'

const norm = (s: string) =>
  s
    .trim()
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')

export function ChallengeView({ challenge }: { challenge: Challenge }) {
  const { state, toggleChallenge } = useProgress()
  const solved = state.solvedChallenges.includes(challenge.id)

  const [code, setCode] = useState(challenge.starterCode)
  const [revealedHints, setRevealedHints] = useState(0)
  const [showSolution, setShowSolution] = useState(false)
  const [predicted, setPredicted] = useState('')
  const [checkResult, setCheckResult] = useState<boolean | null>(null)

  const lesson = challenge.lessonId ? lessonById.get(challenge.lessonId) : undefined

  const checkOutput = () => {
    if (challenge.expectedOutput === undefined) return
    setCheckResult(norm(predicted) === norm(challenge.expectedOutput))
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <DifficultyBadge level={challenge.difficulty} />
          {challenge.tags.map((t) => (
            <Pill key={t}>{t}</Pill>
          ))}
          {solved && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
              <CheckCircle2 size={14} /> Solved
            </span>
          )}
        </div>
        <h1 className="text-xl font-bold text-slate-900">{challenge.title}</h1>
        <p className="mt-2 text-slate-600">
          <InlineMd text={challenge.description} />
        </p>
        {lesson && (
          <Link
            to={`/lesson/${lesson.id}`}
            className="mt-1 inline-block text-xs font-medium text-[var(--brand)] hover:underline"
          >
            Related lesson: {lesson.title} →
          </Link>
        )}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">Your code</h2>
          <button
            type="button"
            onClick={() => setCode(challenge.starterCode)}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"
          >
            <RotateCcw size={13} /> Reset
          </button>
        </div>
        <CodeEditor value={code} onChange={setCode} ariaLabel={`Editor for ${challenge.title}`} />
        <p className="mt-2 text-xs text-slate-500">
          PyTorch can't execute in the browser. Write your solution here, then verify your reasoning
          with the output checker below, or{' '}
          <a
            href="https://colab.research.google.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-0.5 font-medium text-[var(--brand)] hover:underline"
          >
            run it in Colab <ExternalLink size={11} />
          </a>
          .
        </p>
      </div>

      {challenge.expectedOutput !== undefined && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="mb-2 text-sm font-semibold text-slate-700">Predict the output</h2>
          <p className="mb-2 text-xs text-slate-500">
            What does a correct solution print? Type it and check against the expected output.
          </p>
          <textarea
            value={predicted}
            onChange={(e) => setPredicted(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-slate-300 p-2 font-mono text-[13px] focus:border-[var(--brand)] focus:outline-none"
            placeholder="Expected printed output…"
          />
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={checkOutput}
              disabled={!predicted.trim()}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-40"
            >
              Check output
            </button>
            {checkResult === true && (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600">
                <CheckCircle2 size={15} /> Matches expected output
              </span>
            )}
            {checkResult === false && (
              <span className="inline-flex items-center gap-1 text-sm font-medium text-rose-600">
                <XCircle size={15} /> Doesn't match — check the solution
              </span>
            )}
          </div>
        </div>
      )}

      {challenge.tests.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <ListChecks size={15} /> What's checked
          </h2>
          <ul className="space-y-1.5 text-sm text-slate-600">
            {challenge.tests.map((t, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-slate-400">•</span>
                <span>
                  <span className="font-medium text-slate-700">{t.name}</span>
                  {t.expectedOutput && (
                    <code className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                      {t.expectedOutput}
                    </code>
                  )}
                  {t.hint && <span className="mt-0.5 block text-xs text-slate-400">{t.hint}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <h2 className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-800">
          <Lightbulb size={15} /> Hints
        </h2>
        {revealedHints === 0 ? (
          <p className="text-sm text-amber-900/70">Stuck? Reveal hints one at a time.</p>
        ) : (
          <ol className="list-decimal space-y-1.5 pl-5 text-sm text-amber-900/90">
            {challenge.hints.slice(0, revealedHints).map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ol>
        )}
        {revealedHints < challenge.hints.length && (
          <button
            type="button"
            onClick={() => setRevealedHints((n) => n + 1)}
            className="mt-3 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-sm font-medium text-amber-800 hover:bg-amber-100"
          >
            Reveal hint {revealedHints + 1} of {challenge.hints.length}
          </button>
        )}
      </div>

      <div>
        {!showSolution ? (
          <button
            type="button"
            onClick={() => setShowSolution(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Eye size={15} /> Reveal solution
          </button>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-2 text-sm font-semibold text-slate-700">Solution</h2>
            <CodeBlock code={challenge.solution} output={challenge.expectedOutput} />
            <p className="mt-3 text-sm text-slate-600">
              <InlineMd text={challenge.explanation} />
            </p>
            {challenge.commonMistakes && challenge.commonMistakes.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Common mistakes
                </p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-600">
                  {challenge.commonMistakes.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => toggleChallenge(challenge.id)}
        className={`w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
          solved
            ? 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
            : 'bg-emerald-600 text-white hover:bg-emerald-700'
        }`}
      >
        {solved ? 'Mark as not solved' : 'Mark as solved'}
      </button>
    </div>
  )
}
