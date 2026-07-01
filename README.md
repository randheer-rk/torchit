# TorchIt 🔥

An interactive platform for learning **PyTorch** from complete beginner to advanced
production engineering. Not a docs viewer — a real curriculum with structured lessons,
quizzes, coding challenges, projects, a curated resource library, expert tips, and
local progress tracking.

> Built with research-first content: every external resource was found and **URL-verified**,
> with official PyTorch materials treated as primary sources.

---

## What's inside (seeded content)

| Content | Count |
|---|---|
| Modules (levels 0–9) | **10** |
| Lessons | **93** (≈28 written in depth, the rest structured outlines) |
| Quiz questions | **50** |
| Coding challenges | **25** |
| Projects | **10** |
| Curated resources | **54** (free-first, verified) |
| Expert tips | **40** |

Curriculum levels: **0** Prerequisites · **1** PyTorch Fundamentals · **2** Building Neural
Networks · **3** Practical Deep Learning · **4** Computer Vision · **5** NLP & Sequence Models ·
**6** Advanced Internals · **7** Scaling & Performance · **8** Deployment & Production ·
**9** Capstone Projects.

---

## Run locally

Requires Node 18+ (developed on Node 24).

```bash
npm install
npm run dev        # dev server with HMR  → http://localhost:5173
npm run build      # type-check + production build → dist/
npm run preview    # serve the production build → http://localhost:4173
npm run typecheck  # type-check only
```

The app is fully client-side — **no backend, no API keys**. Progress is saved to
`localStorage`. The production build is static; host `dist/` anywhere (it uses hash routing,
so it works from any sub-path with zero server config).

---

## Architecture

```
src/
  types.ts            # the content data model (Lesson, Module, Quiz, Challenge, Resource, Project, Tip)
  main.tsx            # entry: HashRouter + ProgressProvider
  App.tsx             # routes
  index.css           # Tailwind v4 + flat design tokens + code-highlight colors

  data/               # ALL content is typed data here
    modules.ts        # 10 modules
    resources.ts      # 54 resources (verified URLs)
    quizzes.ts        # 50 quizzes
    challenges.ts     # 25 challenges
    projects.ts       # 10 projects
    tips.ts           # 40 tips
    lessons/m0.ts … m9.ts   # lessons, one file per module
    index.ts          # aggregates everything, builds lookup maps, backfills cross-refs

  lib/
    progress.tsx      # localStorage progress store (React context + useProgress hook)
    stats.ts          # derived dashboard stats (completion, weak topics, next lesson)
    highlight.ts      # tiny dependency-free Python syntax highlighter

  components/
    Layout.tsx        # responsive navbar + footer + skip-link
    ui.tsx            # Badge, DifficultyBadge, ProgressBar, Card, etc.
    CodeBlock.tsx     # highlighted code + output panel + copy button
    CodeEditor.tsx    # textarea editor with tab-to-indent
    content.tsx       # ContentRenderer (lesson body blocks) + Callout + inline markdown
    Quiz.tsx          # interactive quiz (all 7 question types)
    Challenge.tsx     # editor + output checker + hints + solution reveal
    ResourceCard.tsx

  pages/              # Home, Curriculum, ModuleDetail, Lesson, QuizPage, Challenges,
                      # ChallengePage, Projects, ProjectDetail, Resources, Tips,
                      # Dashboard, Search, About, NotFound
```

**Tech stack:** React 19 · TypeScript · Vite 6 · Tailwind CSS v4 · React Router 7 (hash) ·
lucide-react icons. No other runtime dependencies.

### How cross-references stay consistent

A quiz/challenge's own `lessonId` is the **source of truth**. At load time, `data/index.ts`
backfills each lesson's `quizIds`/`challengeIds` by scanning the datasets — so the two can
never drift, and adding a quiz never requires editing a lesson.

### How quizzes & challenges work

- **Quizzes** support all 7 types (multiple-choice, true/false, fill-in-the-blank,
  code-output prediction, debug, matching, short-answer) with explanations, review links,
  and instant grading. Scores feed the dashboard and "weak topics."
- **Challenges**: you write code in an in-browser editor. **PyTorch cannot execute in the
  browser** (there is no WebAssembly build of libtorch), so challenges use an
  **output-prediction checker** + progressive hints + full solution, and link to Google
  Colab for actually running GPU code. This is the honest version of the "interactive coding
  environment" — see _Limitations_.

### How resources were selected

Authoritative, free-first, practical, current — and **every URL verified**. Official PyTorch
docs/tutorials are primary; complemented by fast.ai, Stanford CS231n, Karpathy's Neural
Networks: Zero to Hero, Dive into Deep Learning, the Hugging Face course, the Annotated/
Illustrated Transformer, and more. The two paid items present (a book) are clearly marked
`free: false`; their free companion code is linked separately.

---

## Adding content

All content is typed data — TypeScript will tell you if an object is malformed.

**Add a lesson:** append a `Lesson` to the relevant `src/data/lessons/mX.ts`, then add its id
to that module's `lessonIds` in `src/data/modules.ts`. Set `body: []` for an outline lesson,
or fill it with `ContentBlock`s (`text` / `heading` / `code` / `callout` / `visual`) for a
full one. `quizIds`/`challengeIds` are backfilled automatically.

**Add a quiz / challenge:** append to `src/data/quizzes.ts` / `challenges.ts` with a valid
`lessonId`. It appears on that lesson's Practice tab automatically.

**Add a project / tip / resource:** append to the matching `src/data/*.ts`.

The `body` `ContentBlock` shapes (from `types.ts`):

```ts
{ kind: 'text', md: 'Supports **bold**, `code`, *italic*, [links](url).' }
{ kind: 'heading', text: 'Section title' }
{ kind: 'code', code: '…', caption?: '…', output?: '…', lang?: 'python' }
{ kind: 'callout', tone: 'tip'|'warning'|'info'|'mistake', title?: '…', md: '…' }
{ kind: 'visual', title: '…', ascii: 'multi-line ASCII diagram', caption?: '…' }
```

---

## Accessibility

Keyboard-navigable, semantic headings, visible focus rings, ARIA on tabs/progress/menu,
a "skip to content" link, `prefers-reduced-motion` support, and accessible color contrast.

---

## Known limitations & assumptions

- **No in-browser Python/PyTorch execution** — a platform limitation, not a design choice.
  Challenges check predicted output and link to Colab for real runs.
- **Progress is local** (`localStorage`, per-browser, not synced). The progress layer is
  isolated behind `useProgress()`, so swapping in a backend (FastAPI / Supabase / Firebase)
  touches one file, not the UI.
- The **full 93-lesson curriculum map** is present; ~28 lessons are written in depth and the
  rest are structured outlines (objectives + curated resources + attached quizzes/challenges)
  ready to expand using the format above. This is the documented "build the architecture +
  seed a representative sample" approach.
- A few quiz `lessonId` assignments are approximate (a reshape quiz may sit under a related
  fundamentals lesson). Content is correct; tagging can be refined.
- Resource URLs were verified at authoring time; the web rots — please report dead links.

## Suggested next improvements

- Swap the textarea editor for CodeMirror 6 (drop-in for `CodeEditor.tsx`).
- Optional real execution via a sandboxed backend (e.g. a container running the user's snippet).
- Backend-backed accounts + cross-device sync (replace `lib/progress.tsx` internals).
- Flesh out the remaining outline lessons to full depth.
- Code-split the data bundle if first-load size matters for your hosting.
```
