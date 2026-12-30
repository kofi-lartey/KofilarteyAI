import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import Faq from '../components/Faq'
import Features from '../components/Features'
import Footer from '../components/Footer'
import Hero from '../components/Hero'
import Pricing from '../components/Pricing'

export default function Landing() {
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="flex min-h-screen w-full flex-col bg-white font-body text-ink antialiased selection:bg-violetBrand-100 selection:text-violetBrand-700">
      <Hero />
      <Features />
      <Pricing />
      <Faq />
      <Footer />

      <button
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={`fixed bottom-6 right-6 z-50 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-violetBrand-600 text-white shadow-[0_12px_28px_-10px_rgba(124,58,237,0.7)] backdrop-blur transition-all duration-200 hover:-translate-y-1 hover:bg-violetBrand-700 hover:shadow-[0_16px_34px_-10px_rgba(124,58,237,0.75)] focus:outline-none focus-visible:ring-4 focus-visible:ring-violetBrand-100 ${showTop ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
      >
        <ArrowUp className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  )
}
