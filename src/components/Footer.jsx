import { ArrowRight } from 'lucide-react'

const productLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
]

const companyLinks = [
  { label: 'Example store', href: '/demo/storefront' },
  { label: 'Log in', href: '/login' },
  { label: 'Sign up', href: '/sign-up' },
]

export default function Footer() {
  return (
    <footer className="mt-auto w-full border-t border-lineSoft bg-[#FCFAFF]">
      <div className="mx-auto w-full max-w-7xl px-6 py-16 lg:px-8 lg:py-20">
        <div className="rounded-3xl border border-violetBrand-100 bg-gradient-to-br from-violetBrand-600 to-violetBrand-700 px-8 py-10 text-white shadow-[0_24px_60px_-20px_rgba(124,58,237,0.45)] sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-violetBrand-200">Ready to launch?</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-balance sm:text-4xl">
              Turn your expertise into a store that sells.
            </h2>
            <p className="mt-3 text-[16px] leading-7 text-violetBrand-100">
              Claim your link and let AI build your first coaching storefront in minutes.
            </p>
          </div>
          <div className="mt-8 flex shrink-0 flex-col gap-3 sm:flex-row lg:mt-0">
            <a
              href="/sign-up"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-[15px] font-semibold text-violetBrand-700 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-violetBrand-50"
            >
              Get started free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <a
              href="/demo/storefront"
              className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-[15px] font-semibold text-white backdrop-blur transition-colors hover:bg-white/15"
            >
              View example
            </a>

          </div>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-10 border-b border-lineSoft pb-10 md:grid-cols-4 lg:grid-cols-12">
          <div className="col-span-2 md:col-span-4 lg:col-span-5">
            <a href="/" className="inline-flex items-center" aria-label="kofiLartey home">
              <img
                src="/kofilartey-logo.png"
                alt="kofiLartey"
                className="h-8 w-auto sm:h-9"
                loading="lazy"
                draggable="false"
              />
            </a>
            <p className="mt-4 max-w-sm text-[15px] leading-7 text-muted">
              The AI-powered storefront for career and HR coaches. Sell digital products and book 1:1 calls from one beautiful link.
            </p>
          </div>

          <div className="lg:col-span-2 lg:col-start-8">
            <p className="text-[13px] font-semibold text-ink">Product</p>
            <ul className="mt-4 space-y-3">
              {productLinks.map((link) => (
                <li key={link.href + link.label}>
                  <a href={link.href} className="text-[14px] text-muted transition-colors hover:text-ink">{link.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="text-[13px] font-semibold text-ink">Company</p>
            <ul className="mt-4 space-y-3">
              {companyLinks.map((link) => (
                <li key={link.href + link.label}>
                  <a href={link.href} className="text-[14px] text-muted transition-colors hover:text-ink">{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} kofiLartey. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              All systems normal
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
