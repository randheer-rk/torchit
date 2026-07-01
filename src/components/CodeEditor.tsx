import { useRef } from 'react'

export function CodeEditor({
  value,
  onChange,
  ariaLabel = 'Code editor',
  rows = 14,
}: {
  value: string
  onChange: (v: string) => void
  ariaLabel?: string
  rows?: number
}) {
  const ref = useRef<HTMLTextAreaElement>(null)

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const el = e.currentTarget
      const start = el.selectionStart
      const end = el.selectionEnd
      const next = value.slice(0, start) + '    ' + value.slice(end)
      onChange(next)
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 4
      })
    }
  }

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      spellCheck={false}
      rows={rows}
      aria-label={ariaLabel}
      className="code-surface w-full resize-y rounded-xl p-4 font-mono text-[13px] leading-relaxed text-slate-100 focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
    />
  )
}
