
import type { Lesson, Quiz, Challenge, Resource, Project } from '../types'

import { modules } from './modules'
import { resources } from './resources'
import { quizzes } from './quizzes'
import { challenges } from './challenges'
import { projects } from './projects'
import { tips } from './tips'

import { m0Lessons } from './lessons/m0'
import { m1Lessons } from './lessons/m1'
import { m2Lessons } from './lessons/m2'
import { m3Lessons } from './lessons/m3'
import { m4Lessons } from './lessons/m4'
import { m5Lessons } from './lessons/m5'
import { m6Lessons } from './lessons/m6'
import { m7Lessons } from './lessons/m7'
import { m8Lessons } from './lessons/m8'
import { m9Lessons } from './lessons/m9'

export const lessons: Lesson[] = [
  ...m0Lessons, ...m1Lessons, ...m2Lessons, ...m3Lessons, ...m4Lessons,
  ...m5Lessons, ...m6Lessons, ...m7Lessons, ...m8Lessons, ...m9Lessons,
]

for (const lesson of lessons) {
  const qids = quizzes.filter((q) => q.lessonId === lesson.id).map((q) => q.id)
  const cids = challenges.filter((c) => c.lessonId === lesson.id).map((c) => c.id)
  lesson.quizIds = Array.from(new Set([...lesson.quizIds, ...qids]))
  lesson.challengeIds = Array.from(new Set([...lesson.challengeIds, ...cids]))
}

function byId<T extends { id: string }>(items: T[]): Map<string, T> {
  return new Map(items.map((i) => [i.id, i]))
}

export const lessonById = byId(lessons)
export const moduleById = byId(modules)
export const resourceById = byId(resources)
export const quizById = byId(quizzes)
export const challengeById = byId(challenges)
export const projectById = byId(projects)

export { modules, resources, quizzes, challenges, projects, tips }

export const lessonsForModule = (moduleId: string): Lesson[] =>
  (moduleById.get(moduleId)?.lessonIds ?? [])
    .map((id) => lessonById.get(id))
    .filter((l): l is Lesson => Boolean(l))

export const quizzesForLesson = (lessonId: string): Quiz[] =>
  quizzes.filter((q) => q.lessonId === lessonId)

export const challengesForLesson = (lessonId: string): Challenge[] =>
  challenges.filter((c) => c.lessonId === lessonId)

export const projectsForModule = (moduleId: string): Project[] =>
  (moduleById.get(moduleId)?.projectIds ?? [])
    .map((id) => projectById.get(id))
    .filter((p): p is Project => Boolean(p))

export const resolveResources = (ids: string[]): Resource[] =>
  ids.map((id) => resourceById.get(id)).filter((r): r is Resource => Boolean(r))

export const orderedLessons: Lesson[] = modules.flatMap((m) => lessonsForModule(m.id))

export const totalLessonCount = lessons.length
export const totalQuizCount = quizzes.length
export const totalChallengeCount = challenges.length
export const totalProjectCount = projects.length
export const totalResourceCount = resources.length
export const totalTipCount = tips.length
