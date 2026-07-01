
export type Difficulty = 'beginner' | 'intermediate' | 'advanced'

export type ResourceType =
  | 'official-docs'
  | 'tutorial'
  | 'article'
  | 'pdf-book'
  | 'course'
  | 'github'
  | 'video'
  | 'interactive-book'

export type TopicTag =
  | 'prerequisites'
  | 'tensors'
  | 'autograd'
  | 'neural-networks'
  | 'training'
  | 'data'
  | 'computer-vision'
  | 'nlp'
  | 'transformers'
  | 'internals'
  | 'performance'
  | 'distributed'
  | 'deployment'
  | 'mlops'
  | 'math'
  | 'projects'

export type ContentBlock =
  | { kind: 'text'; md: string }
  | { kind: 'heading'; text: string }
  | { kind: 'code'; code: string; caption?: string; lang?: 'python' | 'bash' | 'text'; output?: string }
  | { kind: 'callout'; tone: 'tip' | 'warning' | 'info' | 'mistake'; title?: string; md: string }
  | { kind: 'visual'; title: string; ascii: string; caption?: string }

export interface CodeExample {
  title: string
  code: string
  explanation?: string
  output?: string
}

export interface CommonMistake {
  mistake: string
  fix: string
  bad?: string
  good?: string
}

export interface ExpertTip {
  tip: string
  why: string
  when?: string
}

export interface Lesson {
  id: string
  title: string
  slug: string
  level: number
  moduleId: string
  difficulty: Difficulty
  estimatedMinutes: number
  summary: string
  objectives: string[]
  body: ContentBlock[]
  codeExamples?: CodeExample[]
  commonMistakes?: CommonMistake[]
  expertTips?: ExpertTip[]
  quizIds: string[]
  challengeIds: string[]
  resourceIds: string[]
  nextLessonId?: string
}

export interface Module {
  id: string
  title: string
  level: number
  description: string
  prerequisites: string[]
  lessonIds: string[]
  estimatedHours: number
  projectIds: string[]
  topics: TopicTag[]
}

export type QuizType =
  | 'multiple-choice'
  | 'true-false'
  | 'fill-in-the-blank'
  | 'code-output'
  | 'debug'
  | 'matching'
  | 'short-answer'

export interface Quiz {
  id: string
  lessonId: string
  type: QuizType
  question: string
  options?: string[]
  answer: string | number
  explanation: string
  difficulty: Difficulty
  resourceId?: string
  code?: string
}

export interface ChallengeTest {
  name: string
  expectedOutput?: string
  hint?: string
}

export interface Challenge {
  id: string
  lessonId?: string
  title: string
  difficulty: Difficulty
  description: string
  starterCode: string
  expectedOutput?: string
  tests: ChallengeTest[]
  hints: string[]
  solution: string
  explanation: string
  commonMistakes?: string[]
  tags: TopicTag[]
}

export interface Resource {
  id: string
  title: string
  url: string
  type: ResourceType
  source: string
  difficulty: Difficulty
  tags: TopicTag[]
  description: string
  why: string
  free: boolean
  notes?: string
  lessonIds: string[]
}

export interface ProjectStep {
  title: string
  detail: string
}

export interface Project {
  id: string
  title: string
  difficulty: Difficulty
  level: number
  useCase: string
  description: string
  concepts: string[]
  dataset: string
  steps: ProjectStep[]
  starterCode: string
  expectedResult: string
  evaluation: string[]
  extensions: string[]
  reflection: string[]
  resourceIds: string[]
  guided: boolean
}

export interface Tip {
  id: string
  title: string
  category: TopicTag
  explanation: string
  bad?: string
  good?: string
  whenItMatters: string
  relatedLessonIds: string[]
}
