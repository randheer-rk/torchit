import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { tokenize, tokenClass } from '../lib/highlight'

export function HighlightedCode({ code, lang = 'python' }: { code: string; lang?: string }) {
  const tokens = tokenize(code, lang)
  return (
    <code className="block whitespace-pre">
      {tokens.map((t, i) =>
        t.type === 'plain' ? (
          <span key={i}>{t.value}</span>
        ) : (
          <span key={i} className={tokenClass[t.type]}>
            {t.value}
          </span>
        ),
      )}
    </code>
  )
}

export function CodeBlock({
  code,
  caption,
  output,
  lang = 'python',
}: {
  code: string
  caption?: string
  output?: string
  lang?: string
}) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
    }
  }

  return (
    <figure className="my-4 overflow-hidden rounded-xl border border-slate-800">
      {caption && (
        <figcaption className="border-b border-slate-800 bg-slate-900 px-4 py-2 text-xs text-slate-400">
          {caption}
        </figcaption>
      )}
      <div className="relative">
        <button
          type="button"
          onClick={copy}
          className="absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded-md bg-slate-800/80 px-2 py-1 text-xs text-slate-300 hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          aria-label="Copy code"
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
        <pre className="code-surface overflow-x-auto p-4 text-[13px] leading-relaxed">
          <HighlightedCode code={code} lang={lang} />
        </pre>
      </div>
      {output !== undefined && (
        <div className="border-t border-slate-800 bg-slate-950 px-4 py-3">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Output
          </p>
          <pre className="overflow-x-auto whitespace-pre-wrap text-[13px] leading-relaxed text-emerald-300">
            {output}
          </pre>
        </div>
      )}
    </figure>
  )
}
