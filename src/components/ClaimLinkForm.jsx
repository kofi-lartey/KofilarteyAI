import { ArrowRight, CheckCircle2, Lock } from 'lucide-react'
import { useState } from 'react'

export default function ClaimLinkForm() {
  const [handle, setHandle] = useState('kofi')
  const [email, setEmail] = useState('')

  const safeHandle = handle.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '') || 'yourname'

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line/80 bg-white p-7 shadow-[0_24px_60px_-20px_rgba(17,17,24,0.18),0_8px_20px_-8px_rgba(124,58,237,0.10)] sm:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violetBrand-100/70 blur-2xl" />
      <div className="relative">
        <span className="inline-flex items-center gap-2 rounded-full bg-violetBrand-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-violetBrand-700 ring-1 ring-inset ring-violetBrand-100">
          <span className="h-1.5 w-1.5 rounded-full bg-violetBrand-500" />
          Start free
        </span>
        <h2 className="mt-4 font-display text-[1.75rem] font-bold tracking-[-0.02em] text-ink sm:text-3xl">
          Claim your coach link
        </h2>
        <p className="mt-2 text-[15px] leading-7 text-muted">
          Reserve your handle. We&rsquo;ll set up a store you can customize in minutes.
        </p>

        <form
          className="mt-7 flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
          }}
        >
          <label className="block">
            <span className="mb-2 block text-[13px] font-medium text-ink">Your store link</span>
            <div className="flex items-center rounded-xl border border-lineInput bg-[#FBFAFD] px-4 py-3 shadow-[inset_0_1px_2px_rgba(17,17,24,0.03)] transition-all focus-within:border-violetBrand-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-violetBrand-100">
              <span className="shrink-0 font-mono text-[13px] text-muted">kofilartey.com/</span>
              <input
                type="text"
                value={handle}
                onChange={(event) => setHandle(event.target.value)}
                aria-label="Store handle"
                spellCheck={false}
                className="min-w-0 w-full border-0 bg-transparent p-0 pl-0.5 font-mono text-[13px] font-medium text-ink placeholder:text-muted/60 focus:outline-none focus:ring-0"
              />
              <CheckCircle2 className="ml-2 h-[18px] w-[18px] shrink-0 text-emerald-500" aria-hidden="true" />
            </div>
            <p className="mt-2 text-xs text-muted">
              Your page: <span className="font-medium text-body">kofilartey.com/{safeHandle}</span>
            </p>
          </label>

          <label className="block">
            <span className="mb-2 block text-[13px] font-medium text-ink">Work email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@coaching.com"
              aria-label="Work email"
              className="w-full rounded-xl border border-lineInput bg-[#FBFAFD] px-4 py-3 text-[14px] text-ink shadow-[inset_0_1px_2px_rgba(17,17,24,0.03)] placeholder:text-muted/70 transition-all focus:border-violetBrand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violetBrand-100"
            />
          </label>

          <a
            href="/sign-up"
            className="group mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violetBrand-600 px-5 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(124,58,237,0.65)] transition-all hover:-translate-y-0.5 hover:bg-violetBrand-700 hover:shadow-[0_14px_30px_-10px_rgba(124,58,237,0.7)]"
          >
            Claim your link
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </form>

        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>No credit card required. Free forever to start.</span>
        </div>
      </div>
    </div>
  )
}
