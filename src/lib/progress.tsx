import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

const STORAGE_KEY = 'torchit:progress:v1'

export interface ProgressState {
  completedLessons: string[]
  passedQuizzes: string[]
  attemptedQuizzes: string[]
  solvedChallenges: string[]
  completedProjects: string[]
  bookmarks: string[]
  notes: Record<string, string>
  lastActiveDate: string
  streak: number
}

const empty: ProgressState = {
  completedLessons: [],
  passedQuizzes: [],
  attemptedQuizzes: [],
  solvedChallenges: [],
  completedProjects: [],
  bookmarks: [],
  notes: {},
  lastActiveDate: '',
  streak: 0,
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function daysBetween(a: string, b: string): number {
  const ms = new Date(b).getTime() - new Date(a).getTime()
  return Math.round(ms / 86_400_000)
}

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...empty }
    return { ...empty, ...JSON.parse(raw) }
  } catch {
    return { ...empty }
  }
}

interface ProgressContextValue {
  state: ProgressState
  toggleLesson: (id: string) => void
  isLessonComplete: (id: string) => boolean
  recordQuiz: (id: string, correct: boolean) => void
  toggleChallenge: (id: string) => void
  toggleProject: (id: string) => void
  toggleBookmark: (id: string) => void
  isBookmarked: (id: string) => boolean
  setNote: (lessonId: string, text: string) => void
  reset: () => void
}

const ProgressContext = createContext<ProgressContextValue | null>(null)

function toggle(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ProgressState>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
    }
  }, [state])

  useEffect(() => {
    setState((s) => {
      const t = today()
      if (s.lastActiveDate === t) return s
      const gap = s.lastActiveDate ? daysBetween(s.lastActiveDate, t) : Infinity
      const streak = gap === 1 ? s.streak + 1 : 1
      return { ...s, lastActiveDate: t, streak }
    })
  }, [])

  const value = useMemo<ProgressContextValue>(() => {
    const markActive = (s: ProgressState): ProgressState => ({ ...s, lastActiveDate: today() })
    return {
      state,
      toggleLesson: (id) =>
        setState((s) => markActive({ ...s, completedLessons: toggle(s.completedLessons, id) })),
      isLessonComplete: (id) => state.completedLessons.includes(id),
      recordQuiz: (id, correct) =>
        setState((s) =>
          markActive({
            ...s,
            attemptedQuizzes: Array.from(new Set([...s.attemptedQuizzes, id])),
            passedQuizzes: correct
              ? Array.from(new Set([...s.passedQuizzes, id]))
              : s.passedQuizzes,
          }),
        ),
      toggleChallenge: (id) =>
        setState((s) => markActive({ ...s, solvedChallenges: toggle(s.solvedChallenges, id) })),
      toggleProject: (id) =>
        setState((s) => markActive({ ...s, completedProjects: toggle(s.completedProjects, id) })),
      toggleBookmark: (id) => setState((s) => ({ ...s, bookmarks: toggle(s.bookmarks, id) })),
      isBookmarked: (id) => state.bookmarks.includes(id),
      setNote: (lessonId, text) =>
        setState((s) => ({ ...s, notes: { ...s.notes, [lessonId]: text } })),
      reset: () => setState({ ...empty, lastActiveDate: today(), streak: 1 }),
    }
  }, [state])

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider')
  return ctx
}
