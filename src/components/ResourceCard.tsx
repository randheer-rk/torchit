import { ExternalLink } from 'lucide-react'
import type { Resource, ResourceType } from '../types'
import { DifficultyBadge, Pill } from './ui'

const TYPE_LABEL: Record<ResourceType, string> = {
  'official-docs': 'Official Docs',
  tutorial: 'Tutorial',
  article: 'Article',
  'pdf-book': 'PDF Book',
  course: 'Course',
  github: 'GitHub',
  video: 'Video',
  'interactive-book': 'Interactive Book',
}

export function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
          {TYPE_LABEL[resource.type]}
        </span>
        <DifficultyBadge level={resource.difficulty} />
        {resource.free ? (
          <Pill>Free</Pill>
        ) : (
          <span className="rounded-md bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700">
            Paid
          </span>
        )}
      </div>

      <h3 className="font-semibold text-slate-900">{resource.title}</h3>
      <p className="text-xs text-slate-500">{resource.source}</p>

      <p className="mt-2 flex-1 text-sm text-slate-600">{resource.description}</p>
      <p className="mt-2 text-sm text-slate-500">
        <span className="font-medium text-slate-700">Why: </span>
        {resource.why}
      </p>
      {resource.notes && (
        <p className="mt-1 text-xs italic text-amber-700">Note: {resource.notes}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {resource.tags.slice(0, 4).map((t) => (
          <span key={t} className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500">
            {t}
          </span>
        ))}
      </div>

      <a
        href={resource.url}
        target="_blank"
        rel="noreferrer"
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--brand)] hover:underline"
      >
        Open resource <ExternalLink size={14} />
      </a>
    </article>
  )
}
