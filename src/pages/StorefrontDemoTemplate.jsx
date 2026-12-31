import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  Globe,
  Mail,
  MousePointerClick,
  Package,
  Play,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react'

const STORE = {
  name: 'Kofi Lartey',
  handle: 'kofi',
  role: 'Career Coach & Creator',
  bio: 'Career coach helping mid-career tech professionals land better roles with confidence.',
  url: 'https://kofilartey.com/kofi',
}

const PRODUCTS = [
  { id: 'cv', type: 'Digital download', title: 'Executive CV Template Pack', price: 29, badge: 'Bestseller', icon: Download, outcome: 'ATS-tested templates built from 400+ senior hires.', delivery: 'Instant download after checkout' },
  { id: 'playbook', type: 'Digital download', title: 'Hiring Manager Playbook', price: 39, badge: 'Popular', icon: Package, outcome: 'The exact frameworks to ace senior interviews.', delivery: 'PDF + bonus scripts' },
  { id: 'call', type: '1:1 booking', title: 'Career Strategy Call', price: 60, badge: 'Limited spots', icon: Calendar, outcome: 'A focused 45-minute session to unblock your next move.', delivery: '45 min · Video call' },
  { id: 'free', type: 'Free lead magnet', title: 'LinkedIn Profile Checklist', price: 0, badge: 'Free', icon: Mail, outcome: 'A free checklist to make recruiters find you.', delivery: 'Instant access + email copy' },
]

const FLOW = [
  { id: 'discover', label: 'Discover', detail: 'Visitor lands on your branded store link.' },
  { id: 'select', label: 'Select offer', detail: 'They compare products, price, and outcomes.' },
  { id: 'checkout', label: 'Checkout / Book', detail: 'Guest checkout or booking details are captured.' },
  { id: 'success', label: 'Success', detail: 'Payment confirms and delivery/confirmation is shown.' },
]

const FEATURES = [
  { icon: Sparkles, title: 'AI-built storefront', text: 'Generate bio, offers, pricing, and layout from one prompt.' },
  { icon: ShoppingBag, title: 'Sell digital products', text: 'Host templates, guides, and downloads with instant delivery.' },
  { icon: Calendar, title: 'Book paid calls', text: 'Let clients pick a slot and pay upfront without back-and-forth.' },
  { icon: ShieldCheck, title: 'Trusted checkout', text: 'Clear pricing, guest checkout, and confirmation states.' },
]

const UI_ELEMENTS = [
  { title: 'Store header', text: 'Avatar, name, niche, trust badge, and primary CTA.' },
  { title: 'Offer cards', text: 'Price, outcome, badge, and action button per product.' },
  { title: 'Booking card', text: 'Duration, format, and booking CTA for services.' },
  { title: 'Social proof', text: 'Testimonials and outcome-focused credibility.' },
  { title: 'Checkout summary', text: 'Order total, buyer fields, and secure payment state.' },
  { title: 'Success state', text: 'Confirmation, delivery action, and next-step guidance.' },
]

function money(value) { return value === 0 ? 'Free' : `GHS${value}` }
function formatTime(date) { return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }
function productsCountLabel(count) { return `${count} active offers` }

export default function StorefrontDemoTemplate() {
  const [selectedId, setSelectedId] = useState(PRODUCTS[0].id)
  const [previewMode, setPreviewMode] = useState('desktop')
  const [stage, setStage] = useState('select')
  const [copied, setCopied] = useState(false)
  const [email, setEmail] = useState('alex.client@example.com')
  const [purchaseState, setPurchaseState] = useState('idle')
  const [events, setEvents] = useState([
    { id: 1, time: new Date(), text: 'Demo loaded. Storefront is ready for a live walkthrough.' },
  ])

  const selected = useMemo(() => PRODUCTS.find((p) => p.id === selectedId) || PRODUCTS[0], [selectedId])
  const activeFlowIndex = Math.max(0, FLOW.findIndex((f) => f.id === stage))

  const log = (text) => {
    setEvents((prev) => [{ id: Date.now() + Math.random(), time: new Date(), text }, ...prev].slice(0, 7))
  }

  const handleSelect = (product) => {
    setSelectedId(product.id)
    setStage('select')
    setPurchaseState('idle')
    log(`Visitor selected "${product.title}" (${money(product.price)}).`)
  }

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(STORE.url) } catch {
      const ta = document.createElement('textarea')
      ta.value = STORE.url; ta.style.position = 'fixed'; ta.style.opacity = '0'
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta)
    }
    setCopied(true)
    log('Store link copied. Ready to share on LinkedIn or email.')
    window.setTimeout(() => setCopied(false), 1600)
  }

  const handleCheckout = () => {
    setStage('checkout')
    setPurchaseState('ready')
    log(`${selected.type === '1:1 booking' ? 'Booking' : 'Checkout'} opened for "${selected.title}".`)
  }

  const handleComplete = () => {
    if (!email.trim()) { log('Checkout needs an email address before completion.'); return }
    setPurchaseState('processing')
    log('Processing secure demo action...')
    window.setTimeout(() => {
      setStage('success')
      setPurchaseState('done')
      log(selected.type === '1:1 booking'
        ? `Booking confirmed for ${email}. Confirmation state displayed.`
        : selected.price === 0
          ? `Free resource delivered to ${email}. Success state displayed.`
          : `Payment confirmed for ${email}. Delivery state displayed.`)
    }, 900)
  }

  const resetDemo = () => {
    setSelectedId(PRODUCTS[0].id)
    setStage('select')
    setPurchaseState('idle')
    setEmail('alex.client@example.com')
    setCopied(false)
    log('Demo reset to default walkthrough state.')
  }

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-ink font-body antialiased">
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-violetBrand-200/40 blur-3xl" />
        <div className="absolute right-0 top-24 h-96 w-96 rounded-full bg-[#FDECEF]/80 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-violetBrand-100/70 blur-3xl" />
      </div>

      <header className="border-b border-lineSoft/80 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4 lg:px-8">
          <Link to="/" className="inline-flex items-center" aria-label="kofiLartey home">
            <img src="/kofilartey-logo.png" alt="kofiLartey" className="h-8 w-auto" draggable="false" />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <a href="/store/kofi" target="_blank" rel="noreferrer" className="hidden rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-sm hover:bg-surfaceCard sm:inline-flex">
              Open live store
            </a>
            <Link to="/sign-up" className="inline-flex items-center gap-2 rounded-xl bg-violetBrand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violetBrand-700">
              Build yours
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-8 lg:px-8 lg:py-10">
        <section className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-violetBrand-100 bg-white/80 px-3.5 py-1.5 text-[12px] font-semibold text-violetBrand-700 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Live storefront demo template
            </span>
            <h1 className="mt-5 max-w-4xl font-display text-4xl font-extrabold tracking-[-0.03em] text-ink sm:text-5xl">
              Show how a public storefront feels, works, and converts.
            </h1>
            <p className="mt-4 max-w-3xl text-[16px] leading-8 text-body sm:text-[18px]">
              Use this template for a product walkthrough: showcase the buyer-facing UI, explain the navigation flow, and run real-time interaction examples from discovery to checkout success.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <button type="button" onClick={handleCopy} className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-ink shadow-sm hover:bg-surfaceCard">
              {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copied ? 'Store link copied' : 'Copy store link'}
            </button>
            <button type="button" onClick={resetDemo} className="inline-flex items-center gap-2 rounded-xl border border-violetBrand-100 bg-violetBrand-50 px-4 py-3 text-sm font-semibold text-violetBrand-700 hover:bg-violetBrand-100">
              <Play className="h-4 w-4" aria-hidden="true" />
              Reset demo
            </button>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7">
            <div className="rounded-[28px] border border-lineSoft bg-white/90 p-5 shadow-[0_20px_60px_-24px_rgba(17,17,24,0.16)] backdrop-blur sm:p-6">
              <div className="flex flex-col gap-4 border-b border-lineSoft pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Public storefront UI</p>
                  <p className="mt-1 font-body text-sm text-muted">Interactive preview of what buyers see at <span className="font-medium text-ink">kofilartey.com/{STORE.handle}</span></p>
                </div>
                <div className="inline-flex self-start rounded-full bg-surfacePill p-1 ring-1 ring-lineSoft">
                  {['desktop', 'mobile'].map((mode) => (
                    <button key={mode} type="button" onClick={() => setPreviewMode(mode)} className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold capitalize transition-colors ${previewMode === mode ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink'}`}>
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex justify-center">
                <div className={`w-full transition-all ${previewMode === 'mobile' ? 'max-w-[390px]' : 'max-w-full'}`}>
                  <div className="overflow-hidden rounded-[28px] border border-lineSoft bg-[#FCFAFF] shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-lineSoft bg-white/90 px-5 py-4">
                      <div className="flex items-center gap-2">
                        <img src="/kofilartey-icon-512.png" alt="" className="h-8 w-8 rounded-lg" aria-hidden="true" />
                        <div>
                          <p className="font-display text-sm font-bold text-ink">kofiLartey</p>
                          <p className="text-[11px] text-muted">kofilartey.com/{STORE.handle}</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100">Live</span>
                    </div>

                    <div className="p-5 sm:p-6">
                      <div className="rounded-[24px] border border-violetBrand-100 bg-gradient-to-b from-violetBrand-50/80 to-white p-5">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                          <div className="relative shrink-0">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violetBrand-600 font-display text-xl font-bold text-white shadow-sm">KL</div>
                            <span className="absolute -bottom-1 -right-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-violetBrand-600 shadow-sm ring-1 ring-violetBrand-100">
                              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-label text-[11px] font-semibold uppercase tracking-[0.12em] text-violetBrand-600">{STORE.role}</p>
                            <h2 className="mt-1 font-display text-3xl font-bold tracking-[-0.02em] text-ink">{STORE.name}</h2>
                            <p className="mt-2 max-w-xl text-[14px] leading-7 text-muted">{STORE.bio}</p>
                            <div className="mt-4 flex flex-wrap gap-2">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-medium text-muted ring-1 ring-lineSoft"><Globe className="h-3.5 w-3.5 text-violetBrand-600" aria-hidden="true" />Public link</span>
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-medium text-muted ring-1 ring-lineSoft"><ShieldCheck className="h-3.5 w-3.5 text-violetBrand-600" aria-hidden="true" />Secure checkout</span>
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-medium text-muted ring-1 ring-lineSoft"><Star className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />Trusted by buyers</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-6">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-display text-xl font-bold text-ink">Products & services</p>
                            <p className="text-[13px] text-muted">Click an offer to simulate a real visitor action.</p>
                          </div>
                          <span className="text-[12px] font-medium text-muted">{productsCountLabel(PRODUCTS.length)}</span>
                        </div>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                          {PRODUCTS.map((product) => {
                            const Icon = product.icon
                            const active = selectedId === product.id
                            return (
                              <button
                                key={product.id}
                                type="button"
                                onClick={() => handleSelect(product)}
                                className={`rounded-2xl border p-4 text-left transition-all ${active ? 'border-violetBrand-300 bg-violetBrand-50/60 shadow-sm ring-4 ring-violetBrand-100/60' : 'border-lineSoft bg-white hover:border-violetBrand-200 hover:bg-surfaceCard/50'}`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${active ? 'bg-violetBrand-600 text-white' : 'bg-violetBrand-50 text-violetBrand-600 ring-1 ring-violetBrand-100'}`}>
                                    <Icon className="h-4 w-4" aria-hidden="true" />
                                  </span>
                                  <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-muted ring-1 ring-lineSoft">{product.badge}</span>
                                </div>
                                <p className="mt-4 font-title text-[15px] font-semibold text-ink">{product.title}</p>
                                <p className="mt-1 text-[12px] leading-6 text-muted">{product.outcome}</p>
                                <div className="mt-4 flex items-center justify-between gap-3">
                                  <span className="font-display text-lg font-bold text-ink">{money(product.price)}</span>
                                  <span className={`inline-flex items-center gap-1 text-[12px] font-semibold ${active ? 'text-violetBrand-700' : 'text-muted'}`}>
                                    {active ? 'Selected' : 'View'}
                                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                                  </span>
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6 xl:col-span-5">
            <div className="rounded-[28px] border border-lineSoft bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Navigation flow</p>
                  <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-ink">Buyer journey</h2>
                </div>
                <span className="rounded-full bg-violetBrand-50 px-3 py-1 text-[11px] font-semibold text-violetBrand-700 ring-1 ring-violetBrand-100">Step {activeFlowIndex + 1} of {FLOW.length}</span>
              </div>
              <div className="mt-5 space-y-3">
                {FLOW.map((step, index) => {
                  const active = index === activeFlowIndex
                  const done = index < activeFlowIndex
                  return (
                    <div key={step.id} className={`flex items-start gap-3 rounded-2xl border px-4 py-3 ${active ? 'border-violetBrand-200 bg-violetBrand-50/60' : 'border-lineSoft bg-surfaceCard/40'}`}>
                      <span className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${done || active ? 'bg-violetBrand-600 text-white' : 'bg-white text-muted ring-1 ring-lineSoft'}`}>
                        {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
                      </span>
                      <div>
                        <p className="font-title text-[14px] font-semibold text-ink">{step.label}</p>
                        <p className="mt-0.5 text-[12px] leading-6 text-muted">{step.detail}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-[28px] border border-lineSoft bg-white p-5 shadow-sm sm:p-6">
              <p className="font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Real-time interaction</p>
              <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-ink">Try the flow</h2>

              <div className="mt-5 rounded-2xl border border-lineSoft bg-surfaceCard/50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-title text-[15px] font-semibold text-ink">{selected.title}</p>
                    <p className="mt-1 text-[12px] leading-6 text-muted">{selected.delivery}</p>
                  </div>
                  <p className="font-display text-2xl font-bold text-ink">{money(selected.price)}</p>
                </div>

                <label className="mt-4 block">
                  <span className="mb-2 block text-[12px] font-medium text-muted">Buyer email (demo)</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-lineInput bg-white px-4 py-3 text-[14px] text-ink outline-none transition-all focus:border-violetBrand-500 focus:ring-4 focus:ring-violetBrand-100"
                    placeholder="you@example.com"
                  />
                </label>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <button type="button" onClick={handleCheckout} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-ink hover:bg-surfaceCard">
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    Preview checkout
                  </button>
                  <button type="button" onClick={handleComplete} disabled={purchaseState === 'processing'} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-violetBrand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violetBrand-700 disabled:opacity-60">
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    {purchaseState === 'processing' ? 'Processing...' : selected.type === '1:1 booking' ? 'Confirm booking' : selected.price === 0 ? 'Get free access' : 'Complete demo purchase'}
                  </button>
                </div>

                <div className={`mt-4 rounded-xl px-4 py-3 text-[13px] ${stage === 'success' ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100' : 'bg-white text-muted ring-1 ring-lineSoft'}`}>
                  {stage === 'success' ? (
                    <div className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {selected.type === '1:1 booking'
                          ? 'Booking confirmed. The buyer sees a confirmation screen and calendar-ready details.'
                          : selected.price === 0
                            ? 'Free resource unlocked. The buyer gets instant access and an email copy message.'
                            : 'Payment successful. The buyer sees confirmation and can download immediately.'}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <MousePointerClick className="mt-0.5 h-4 w-4 shrink-0 text-violetBrand-600" aria-hidden="true" />
                      <span>Select an offer, preview checkout, then complete the demo action to see the success state update in real time.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-[28px] border border-lineSoft bg-white p-6 shadow-sm">
            <p className="font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Key features</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-ink">What this storefront demonstrates</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {FEATURES.map((feature) => {
                const Icon = feature.icon
                return (
                  <div key={feature.title} className="rounded-2xl border border-lineSoft bg-surfaceCard/40 p-4">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-violetBrand-50 text-violetBrand-600 ring-1 ring-violetBrand-100">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="mt-3 font-title text-[15px] font-semibold text-ink">{feature.title}</p>
                    <p className="mt-1 text-[13px] leading-6 text-muted">{feature.text}</p>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-[28px] border border-lineSoft bg-white p-6 shadow-sm">
            <p className="font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">UI elements</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-ink">Core interface blocks</h2>
            <div className="mt-5 grid gap-3">
              {UI_ELEMENTS.map((item) => (
                <div key={item.title} className="flex items-start gap-3 rounded-2xl border border-lineSoft px-4 py-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-title text-[14px] font-semibold text-ink">{item.title}</p>
                    <p className="text-[13px] leading-6 text-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-[28px] border border-lineSoft bg-white p-6 shadow-sm lg:col-span-5">
            <p className="font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Navigation flow</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-ink">Demo script</h2>
            <ol className="mt-5 space-y-4">
              {[
                'Open the store and point out the hero, trust signals, and clear CTA.',
                'Click a product card to show real-time selection and pricing updates.',
                'Preview checkout to show guest-friendly purchase flow.',
                'Complete the demo action to show confirmation/delivery state.',
                'Copy the store link to demonstrate share-ready distribution.',
              ].map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violetBrand-50 font-label text-[12px] font-semibold text-violetBrand-700 ring-1 ring-violetBrand-100">{index + 1}</span>
                  <p className="pt-0.5 text-[14px] leading-7 text-body">{step}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[28px] border border-lineSoft bg-white p-6 shadow-sm lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Real-time interaction log</p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-[-0.02em] text-ink">Live activity feed</h2>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Updating live
              </span>
            </div>
            <div className="mt-5 space-y-3">
              {events.map((event, index) => (
                <div key={event.id} className={`flex items-start gap-3 rounded-2xl border px-4 py-3 ${index === 0 ? 'border-violetBrand-100 bg-violetBrand-50/40' : 'border-lineSoft bg-surfaceCard/30'}`}>
                  <span className="mt-0.5 font-mono text-[11px] text-muted tabular-nums">{formatTime(event.time)}</span>
                  <p className="text-[13px] leading-6 text-body">{event.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href="/store/kofi" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-surfaceCard">
                Open real storefront
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link to="/sign-up" className="inline-flex items-center gap-2 rounded-xl bg-violetBrand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violetBrand-700">
                Create your store
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
