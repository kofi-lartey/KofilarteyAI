import { ArrowRight, Play, Star } from 'lucide-react'
import { useEffect, useRef } from 'react'
import ClaimLinkForm from './ClaimLinkForm'
import CreatorDashboard from './CreatorDashboard'
import Navbar from './Navbar'

const proof = [
  { value: '2 min', label: 'to launch a store' },
  { value: '0%', label: 'platform fee on Pro' },
  { value: '1 link', label: 'for products & calls' },
]

export default function Hero() {
  const heroRef = useRef(null)

  useEffect(() => {
    const el = heroRef.current
    if (!el) return undefined

    const finePointer = window.matchMedia('(pointer: fine)')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reduceMotion.matches) return undefined

    let frame = 0
    const handleMove = (event) => {
      const rect = el.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        el.style.setProperty('--mx', x.toFixed(3))
        el.style.setProperty('--my', y.toFixed(3))
      })
    }

    const handleLeave = () => {
      cancelAnimationFrame(frame)
      el.style.setProperty('--mx', '0')
      el.style.setProperty('--my', '0')
    }

    el.addEventListener('pointermove', handleMove)
    el.addEventListener('pointerleave', handleLeave)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener('pointermove', handleMove)
      el.removeEventListener('pointerleave', handleLeave)
    }
  }, [])

  return (
    <div ref={heroRef} className="hero-mesh relative overflow-hidden bg-[#FCFAFF]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="hero-spotlight absolute inset-0" />
        <div className="landing-grid absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black_0%,black_48%,transparent_100%)]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violetBrand-200/80 to-transparent" />

        <div className="hero-shape hero-float -left-16 top-20 h-64 w-64 rounded-full bg-violetBrand-300/25 blur-3xl sm:h-80 sm:w-80" />
        <div className="hero-shape hero-float-slow -right-10 top-24 h-72 w-72 rounded-full bg-[#FDECEF]/90 blur-3xl sm:h-96 sm:w-96" />
        <div className="hero-shape hero-float-reverse left-[18%] top-[58%] hidden h-40 w-40 rounded-full bg-violetBrand-200/25 blur-2xl lg:block" />

        <div className="hero-shape hero-spin-slow left-[8%] top-[18%] hidden h-28 w-28 rounded-full border border-violetBrand-200/70 lg:block">
          <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violetBrand-400/60" />
        </div>
        <div className="hero-shape hero-float right-[10%] top-[16%] hidden h-20 w-20 rounded-[1.75rem] border border-white/70 bg-white/35 shadow-[0_18px_50px_-20px_rgba(124,58,237,0.45)] backdrop-blur-md lg:block [transform:translate3d(calc(var(--mx,0)*-18px),calc(var(--my,0)*-14px),0)_rotate(12deg)]" />
        <div className="hero-shape hero-float-slow left-[52%] top-[12%] hidden h-14 w-14 rounded-2xl border border-violetBrand-200/60 bg-violetBrand-50/40 backdrop-blur-sm lg:block [transform:translate3d(calc(var(--mx,0)*12px),calc(var(--my,0)*10px),0)_rotate(-10deg)]" />

        <svg
          className="hero-shape hero-float-reverse left-[72%] top-[62%] hidden h-20 w-20 text-violetBrand-300/70 lg:block [transform:translate3d(calc(var(--mx,0)*16px),calc(var(--my,0)*12px),0)]"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
        >
          <path d="M8 20 32 8l24 12-24 12L8 20Z" stroke="currentColor" strokeWidth="1.4" />
          <path d="M8 20v24l24 12 24-12V20" stroke="currentColor" strokeWidth="1.4" />
          <path d="M32 32v24" stroke="currentColor" strokeWidth="1.4" />
        </svg>

        <div className="hero-shape left-[20%] bottom-[14%] hidden grid-cols-5 gap-2 opacity-50 lg:grid [transform:translate3d(calc(var(--mx,0)*-10px),calc(var(--my,0)*-8px),0)]">
          {Array.from({ length: 15 }).map((_, index) => (
            <span key={index} className="h-1.5 w-1.5 rounded-full bg-violetBrand-300/80" />
          ))}
        </div>

        <div className="hero-shape right-[6%] top-[42%] hidden h-40 w-40 rounded-full border border-violetBrand-100/80 lg:block [transform:translate3d(calc(var(--mx,0)*10px),calc(var(--my,0)*10px),0)]">
          <div className="absolute inset-5 rounded-full border border-violetBrand-100/70" />
        </div>
      </div>

      <div className="relative">
        <Navbar />

        <section className="mx-auto w-full max-w-7xl px-6 pb-10 pt-28 sm:pt-32 lg:px-8 lg:pb-16 lg:pt-36">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <span className="hero-reveal inline-flex items-center gap-2 rounded-full border border-violetBrand-200/80 bg-white/80 px-4 py-1.5 text-[13px] font-medium text-violetBrand-700 shadow-sm backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violetBrand-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-violetBrand-600" />
              </span>
              Built for career &amp; HR coaches
            </span>

            <h1 className="hero-reveal hero-delay-1 mt-7 max-w-4xl font-display text-[2.5rem] font-extrabold leading-[1.06] tracking-[-0.035em] text-ink text-balance sm:text-6xl lg:text-[4.5rem] lg:leading-[1.02]">
              The beautiful store for your{' '}
              <span className="relative inline-block text-violetBrand-600">
                coaching business
                <svg aria-hidden="true" viewBox="0 0 320 16" className="absolute -bottom-1 left-0 h-3 w-full text-violetBrand-200 sm:-bottom-2 sm:h-4">
                  <path d="M2 12C52 6 108 3 158 4c50 1 106 4 160 8" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
                </svg>
              </span>
            </h1>

            <p className="hero-reveal hero-delay-2 mt-7 max-w-2xl text-[17px] leading-8 text-body sm:text-[19px]">
              Sell CV templates, guides, and 1:1 calls from one polished link. Let AI draft your products,
              bio, and pricing &mdash; you launch in minutes.
            </p>

            <div className="hero-reveal hero-delay-3 mt-10 flex flex-col items-center gap-4 sm:flex-row">
              <a
                href="/sign-up"
                className="hero-cta-sheen inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violetBrand-600 px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(124,58,237,0.65)] transition-all hover:-translate-y-0.5 hover:bg-violetBrand-700 hover:shadow-[0_16px_36px_-10px_rgba(124,58,237,0.7)] sm:w-auto"
              >
                Claim your link
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="/demo/storefront"
                className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-line bg-white/80 px-7 py-3.5 text-[15px] font-semibold text-ink shadow-sm backdrop-blur transition-all hover:-translate-y-0.5 hover:border-violetBrand-200 hover:bg-white sm:w-auto"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-violetBrand-50 text-violetBrand-600 ring-1 ring-violetBrand-100 transition-colors group-hover:bg-violetBrand-100">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
                </span>
                See a live example
              </a>

            </div>

            <div className="hero-reveal hero-delay-4 mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-muted">
              <div className="flex items-center gap-1.5">
                <div className="flex text-amber-400">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <span className="font-medium text-ink">Loved by coaches</span>
              </div>
              <span className="hidden h-4 w-px bg-line sm:block" aria-hidden="true" />
              <span>No credit card required</span>
              <span className="hidden h-4 w-px bg-line sm:block" aria-hidden="true" />
              <span>Free to start</span>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto w-full max-w-7xl px-6 pb-20 lg:px-8 lg:pb-28">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="hero-reveal hero-delay-4 lg:col-span-5">
              <ClaimLinkForm />
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-lineSoft pt-6">
                {proof.map((item) => (
                  <div key={item.label}>
                    <p className="font-display text-xl font-bold tracking-tight text-ink">{item.value}</p>
                    <p className="mt-1 text-[13px] leading-5 text-muted">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="hero-reveal hero-delay-5 relative lg:col-span-7">
              <div aria-hidden="true" className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-violetBrand-100/60 via-white to-[#FDECEF]/50 blur-2xl" />
              <div className="hero-tilt">
                <CreatorDashboard />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
