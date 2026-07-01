import type { ProgressState } from './progress'
import type { Lesson, Module, TopicTag } from '../types'
import {
  modules,
  orderedLessons,
  lessonById,
  quizById,
  moduleById,
  lessonsForModule,
  totalLessonCount,
} from '../data'

export interface ModuleProgress {
  module: Module
  done: number
  total: number
  pct: number
}

export interface Stats {
  lessonsDone: number
  completionPct: number
  quizzesPassed: number
  quizzesAttempted: number
  challengesSolved: number
  projectsDone: number
  streak: number
  nextLesson?: Lesson
  perModule: ModuleProgress[]
  weakTopics: TopicTag[]
  bookmarkedLessons: Lesson[]
}

export function computeStats(state: ProgressState): Stats {
  const done = new Set(state.completedLessons.filter((id) => lessonById.has(id)))
  const lessonsDone = done.size

  const perModule: ModuleProgress[] = modules.map((m) => {
    const ls = lessonsForModule(m.id)
    const d = ls.filter((l) => done.has(l.id)).length
    return { module: m, done: d, total: ls.length, pct: ls.length ? (d / ls.length) * 100 : 0 }
  })

  const nextLesson = orderedLessons.find((l) => !done.has(l.id))

  const failed = state.attemptedQuizzes.filter((id) => !state.passedQuizzes.includes(id))
  const weak = new Set<TopicTag>()
  for (const qid of failed) {
    const q = quizById.get(qid)
    const mod = q ? moduleById.get(lessonById.get(q.lessonId)?.moduleId ?? '') : undefined
    mod?.topics.forEach((t) => weak.add(t))
  }

  const bookmarkedLessons = state.bookmarks
    .map((id) => lessonById.get(id))
    .filter((l): l is Lesson => Boolean(l))

  return {
    lessonsDone,
    completionPct: totalLessonCount ? (lessonsDone / totalLessonCount) * 100 : 0,
    quizzesPassed: state.passedQuizzes.length,
    quizzesAttempted: state.attemptedQuizzes.length,
    challengesSolved: state.solvedChallenges.length,
    projectsDone: state.completedProjects.length,
    streak: state.streak,
    nextLesson,
    perModule,
    weakTopics: [...weak],
    bookmarkedLessons,
  }
}
