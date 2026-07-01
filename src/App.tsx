import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Curriculum } from './pages/Curriculum'
import { ModuleDetail } from './pages/ModuleDetail'
import { LessonPage } from './pages/Lesson'
import { QuizPage } from './pages/QuizPage'
import { Challenges } from './pages/Challenges'
import { ChallengePage } from './pages/ChallengePage'
import { Projects } from './pages/Projects'
import { ProjectDetail } from './pages/ProjectDetail'
import { Resources } from './pages/Resources'
import { Tips } from './pages/Tips'
import { Dashboard } from './pages/Dashboard'
import { SearchPage } from './pages/Search'
import { About } from './pages/About'
import { NotFound } from './pages/NotFound'

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="/curriculum" element={<Curriculum />} />
        <Route path="/module/:moduleId" element={<ModuleDetail />} />
        <Route path="/lesson/:lessonId" element={<LessonPage />} />
        <Route path="/quiz/:lessonId" element={<QuizPage />} />
        <Route path="/challenges" element={<Challenges />} />
        <Route path="/challenge/:challengeId" element={<ChallengePage />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/project/:projectId" element={<ProjectDetail />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/tips" element={<Tips />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
