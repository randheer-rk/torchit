import type { ReactNode } from 'react'
import { Lightbulb, AlertTriangle, Info, Bug } from 'lucide-react'
import type { ContentBlock } from '../types'
import { CodeBlock } from './CodeBlock'

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g

export function InlineMd({ text }: { text: string }): ReactNode {
  const parts = text.split(INLINE).filter(Boolean)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**'))
          return (
            <strong key={i} className="font-semibold text-slate-900">
              {p.slice(2, -2)}
            </strong>
          )
        if (p.startsWith('`') && p.endsWith('`')) return <code key={i}>{p.slice(1, -1)}</code>
        if (p.startsWith('*') && p.endsWith('*')) return <em key={i}>{p.slice(1, -1)}</em>
        const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        if (link)
          return (
            <a
              key={i}
              href={link[2]}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[var(--brand)] underline decoration-from-font underline-offset-2"
            >
              {link[1]}
            </a>
          )
        return <span key={i}>{p}</span>
      })}
    </>
  )
}

const CALLOUTS = {
  tip: { icon: Lightbulb, ring: 'border-emerald-200 bg-emerald-50', title: 'text-emerald-800', body: 'text-emerald-900/80', iconColor: 'text-emerald-600' },
  warning: { icon: AlertTriangle, ring: 'border-amber-200 bg-amber-50', title: 'text-amber-800', body: 'text-amber-900/80', iconColor: 'text-amber-600' },
  info: { icon: Info, ring: 'border-sky-200 bg-sky-50', title: 'text-sky-800', body: 'text-sky-900/80', iconColor: 'text-sky-600' },
  mistake: { icon: Bug, ring: 'border-rose-200 bg-rose-50', title: 'text-rose-800', body: 'text-rose-900/80', iconColor: 'text-rose-600' },
} as const

export function Callout({
  tone,
  title,
  children,
}: {
  tone: keyof typeof CALLOUTS
  title?: string
  children: ReactNode
}) {
  const c = CALLOUTS[tone]
  const Icon = c.icon
  return (
    <div className={`my-4 flex gap-3 rounded-xl border p-4 ${c.ring}`}>
      <Icon size={18} className={`mt-0.5 shrink-0 ${c.iconColor}`} aria-hidden />
      <div className="text-sm">
        {title && <p className={`mb-1 font-semibold ${c.title}`}>{title}</p>}
        <div className={c.body}>{children}</div>
      </div>
    </div>
  )
}

export function VisualCard({
  title,
  ascii,
  caption,
}: {
  title: string
  ascii: string
  caption?: string
}) {
  return (
    <figure className="my-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
        {title}
      </figcaption>
      <pre className="overflow-x-auto rounded-lg bg-white p-3 text-[12px] leading-snug text-slate-700 ring-1 ring-slate-200">
        {ascii}
      </pre>
      {caption && <p className="mt-2 text-xs text-slate-500">{caption}</p>}
    </figure>
  )
}

export function ContentRenderer({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="prose-lesson max-w-none">
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'heading':
            return (
              <h3 key={i} className="mt-7 mb-2 text-lg font-bold text-slate-900">
                {b.text}
              </h3>
            )
          case 'text':
            return (
              <p key={i} className="my-3 text-[15px] text-slate-700">
                <InlineMd text={b.md} />
              </p>
            )
          case 'code':
            return <CodeBlock key={i} code={b.code} caption={b.caption} output={b.output} lang={b.lang} />
          case 'callout':
            return (
              <Callout key={i} tone={b.tone} title={b.title}>
                <InlineMd text={b.md} />
              </Callout>
            )
          case 'visual':
            return <VisualCard key={i} title={b.title} ascii={b.ascii} caption={b.caption} />
          default:
            return null
        }
      })}
    </div>
  )
}
