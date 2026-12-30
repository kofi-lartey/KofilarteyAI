import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'

const links = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { isAuthenticated } = useAuth()
  const accountHref = isAuthenticated ? '/dashboard/home' : '/login'
  const accountLabel = isAuthenticated ? 'Dashboard' : 'Log in'

  return (
    <header className="absolute inset-x-0 top-0 z-40">
      <div className="mx-auto flex h-[76px] w-full max-w-7xl items-center justify-between gap-6 px-6 lg:px-8">
        <a href="/" className="inline-flex shrink-0 items-center" aria-label="kofiLartey home">
          <img
            src="/kofilartey-logo.png"
            alt="kofiLartey"
            className="h-8 w-auto sm:h-9"
            draggable="false"
          />
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 text-[14px] font-medium text-body/90 md:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="transition-colors hover:text-ink">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href={accountHref}
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-body transition-colors hover:bg-white/40 hover:text-ink sm:inline-flex"
          >
            {accountLabel}
          </a>
          <a
            href="/sign-up"
            className="inline-flex items-center justify-center rounded-xl bg-violetBrand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(124,58,237,0.6)] transition-all hover:-translate-y-px hover:bg-violetBrand-700 hover:shadow-[0_12px_28px_-8px_rgba(124,58,237,0.65)]"
          >
            Get started
          </a>
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/50 bg-white/25 text-ink backdrop-blur-md md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Mobile" className="mx-4 rounded-2xl border border-white/50 bg-white/35 px-4 py-3 shadow-[0_16px_40px_-20px_rgba(17,17,24,0.25)] backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-white/50 hover:text-ink"
              >
                {link.label}
              </a>
            ))}
            <a href={accountHref} className="rounded-lg px-3 py-2.5 text-sm font-medium text-body hover:bg-white/50 hover:text-ink sm:hidden">
              {accountLabel}
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}
