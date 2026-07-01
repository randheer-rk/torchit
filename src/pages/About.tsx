import {
  totalLessonCount,
  totalQuizCount,
  totalChallengeCount,
  totalProjectCount,
  totalResourceCount,
  totalTipCount,
} from '../data'
import { CodeBlock } from '../components/CodeBlock'

export function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">About TorchIt</h1>
      <p className="mt-3 text-slate-600">
        TorchIt is an interactive curriculum for learning PyTorch from complete beginner to advanced
        production work. It's built to be a real learning platform — structured lessons, quizzes,
        coding challenges, projects, a curated resource library, and practical tips — not a docs
        viewer.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3 text-center">
        {[
          ['Lessons', totalLessonCount],
          ['Quiz questions', totalQuizCount],
          ['Challenges', totalChallengeCount],
          ['Projects', totalProjectCount],
          ['Resources', totalResourceCount],
          ['Expert tips', totalTipCount],
        ].map(([label, n]) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-xl font-bold text-slate-900">{n}</p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      <Section title="How the curriculum is structured">
        <p>
          The curriculum has <strong>10 modules</strong> mapped to levels 0–9: Prerequisites, PyTorch
          Fundamentals, Building Neural Networks, Practical Deep Learning, Computer Vision, NLP &amp;
          Sequence Models, Advanced Internals, Scaling &amp; Performance, Deployment &amp; Production,
          and Capstone Projects. Each module contains lessons; each lesson carries objectives, a
          written explanation (or an outline for not-yet-expanded lessons), code, common mistakes,
          expert tips, quizzes, challenges, and curated resources.
        </p>
      </Section>

      <Section title="How resources were selected">
        <p>
          Every resource was chosen to be <strong>authoritative, free-first, practical, and current</strong>,
          and each URL was verified. Official PyTorch documentation and tutorials are treated as
          primary sources, complemented by respected courses (fast.ai, CS231n, Karpathy's Zero to
          Hero), the Dive into Deep Learning textbook, the Hugging Face course, and focused
          explainers. Paid items (rare) are clearly marked; almost everything is free.
        </p>
      </Section>

      <Section title="How quizzes and challenges work">
        <p>
          Quizzes support multiple-choice, true/false, fill-in-the-blank, code-output prediction,
          debugging, matching, and short-answer types, with explanations and review links. Progress
          is saved automatically.
        </p>
        <p className="mt-2">
          For challenges, you write code in an in-browser editor. Because{' '}
          <strong>PyTorch cannot execute in the browser</strong> (there is no WebAssembly build of
          libtorch), challenges use an output-prediction checker plus progressive hints and a full
          solution, and link out to Google Colab for actually running GPU code. This is the honest,
          practical version of the "interactive coding environment."
        </p>
      </Section>

      <Section title="Adding content (same data format)">
        <p>
          All content is typed data in <code>src/data/</code>. To add a lesson, append a{' '}
          <code>Lesson</code> object to the right module file in <code>src/data/lessons/</code>. To
          add quizzes/challenges/projects/tips, append to <code>src/data/*.ts</code>. Cross-links
          resolve automatically — a quiz or challenge just needs a valid <code>lessonId</code>, and a
          lesson's <code>quizIds</code>/<code>challengeIds</code> are backfilled at runtime.
        </p>
        <CodeBlock
          lang="text"
          caption="src/data/lessons/m1.ts — add a lesson"
          code={`{
  id: 'l1-14',
  title: 'Sparse Tensors',
  slug: 'sparse-tensors',
  level: 1,
  moduleId: 'm1',
  difficulty: 'intermediate',
  estimatedMinutes: 20,
  summary: '…',
  objectives: ['…'],
  body: [ { kind: 'text', md: '…' } ],   // [] = outline stub
  quizIds: [], challengeIds: [],          // backfilled at runtime
  resourceIds: ['r1'],
  nextLessonId: 'l2-1',
}`}
        />
        <p className="mt-2">
          Then add the new lesson id to the module's <code>lessonIds</code> in{' '}
          <code>src/data/modules.ts</code>. That's it — it appears in the roadmap, sidebar, search,
          and progress tracking.
        </p>
      </Section>

      <Section title="Known limitations & assumptions">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>No in-browser Python/PyTorch execution (a runtime limitation, not a design choice).</li>
          <li>
            Progress is stored in <code>localStorage</code> — it's per-browser and not synced. The
            progress layer is isolated so it can be swapped for a backend without touching the UI.
          </li>
          <li>
            The full curriculum map (all {totalLessonCount} lessons) is present; a representative
            subset of lessons is written in depth, and the rest are structured outlines ready to
            expand using the format above.
          </li>
          <li>Resource links were verified at build time; the web changes — report any that rot.</li>
        </ul>
      </Section>

      <Section title="Tech stack">
        <p>
          React 19 + TypeScript, Vite, Tailwind CSS v4, React Router (hash routing for zero-config
          static hosting), and lucide-react icons. No backend required.
        </p>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-2 text-xl font-bold text-slate-900">{title}</h2>
      <div className="space-y-1 text-[15px] leading-relaxed text-slate-600">{children}</div>
    </section>
  )
}
