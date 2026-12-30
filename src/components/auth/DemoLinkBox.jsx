import { useState } from 'react'
import { Check, Copy, MailCheck } from 'lucide-react'

export default function DemoLinkBox({ title, description, url }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="rounded-2xl border border-primary/12 bg-primary-tint/35 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-white/80 border border-primary/10 text-primary inline-flex items-center justify-center shrink-0">
          <MailCheck className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-2 min-w-0 flex-1">
          <p className="font-title text-[14px] text-on-surface">{title}</p>
          <p className="font-body text-body-sm text-on-surface-variant leading-6">{description}</p>
          <a
            href={url}
            className="break-all rounded-xl border border-outline-variant/70 bg-white/80 px-3.5 py-3 font-mono text-[12px] leading-5 text-on-surface hover:border-primary/25 transition-colors"
          >
            {url}
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex w-fit items-center gap-1.5 font-label text-label-sm text-primary transition-colors hover:text-primary-container"
          >
            {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy link'}
          </button>
        </div>
      </div>
    </div>
  )
}
