import { ArrowRight, CalendarDays, LineChart, Sparkles, Wand2 } from 'lucide-react'

const features = [
  {
    icon: Sparkles,
    eyebrow: 'AI store builder',
    title: 'Describe it. Your store appears.',
    description:
      'Tell kofiLartey about your coaching niche. AI drafts your bio, product listings, pricing, and page layout — ready to edit and publish.',
    points: ['Coach bio & positioning', 'Product copy and pricing', 'Polished layout in seconds'],
    visual: 'ai',
  },
  {
    icon: CalendarDays,
    eyebrow: 'Bookings that pay upfront',
    title: 'Fill your calendar, not your inbox.',
    description:
      'Share availability, let clients pick a slot, and collect payment before the call. Automatic confirmations and reminders keep it professional.',
    points: ['Upfront session payments', 'Google Calendar friendly', 'Automatic video links'],
    visual: 'booking',
  },
  {
    icon: LineChart,
    eyebrow: 'Sales insights',
    title: 'Know what sells. Do more of it.',
    description:
      'See views, orders, and revenue in one clean dashboard. Spot your best-selling offers and understand what your audience wants next.',
    points: ['Revenue at a glance', 'Top products & leads', 'Actionable AI suggestions'],
    visual: 'analytics',
  },
]

function AiVisual() {
  return (
    <div className="rounded-2xl border border-lineSoft bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-lineSoft pb-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-violetBrand-600 text-white shadow-sm">
            <Wand2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-ink">AI Store Builder</p>
            <p className="text-[11px] text-muted">Draft ready in 18s</p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100">Generated</span>
      </div>
      <div className="mt-4 space-y-3">
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-violetBrand-600 px-4 py-3 text-[13px] leading-6 text-white shadow-sm">
          I help HR professionals land senior roles. I want to sell a CV template and 1:1 coaching calls.
        </div>
        <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-lineSoft bg-surfaceCard px-4 py-3">
          <p className="text-[13px] font-medium text-ink">Your store is ready. I created:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {['Coach bio', 'CV Template · GHS29', '1:1 Call · GHS60', 'Testimonials'].map((chip) => (
              <span key={chip} className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-medium text-violetBrand-700 ring-1 ring-violetBrand-100">
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function BookingVisual() {
  const days = [
    { d: 'Mon', n: '4', s: 'muted' },
    { d: 'Tue', n: '5', s: 'available' },
    { d: 'Wed', n: '6', s: 'muted' },
    { d: 'Thu', n: '7', s: 'selected' },
    { d: 'Fri', n: '8', s: 'available' },
    { d: 'Sat', n: '9', s: 'muted' },
    { d: 'Sun', n: '10', s: 'muted' },
  ]
  return (
    <div className="rounded-2xl border border-lineSoft bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4 border-b border-lineSoft pb-4">
        <div>
          <p className="text-[13px] font-semibold text-ink">Book a strategy call</p>
          <p className="mt-1 text-[12px] text-muted">45 min · Video call · <span className="font-medium text-ink">GHS60</span></p>
        </div>
        <span className="rounded-full bg-violetBrand-50 px-2.5 py-1 text-[11px] font-semibold text-violetBrand-700 ring-1 ring-violetBrand-100">Jan 2027</span>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
        {days.map((day) => (
          <div key={day.n} className="flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-medium text-muted">{day.d}</span>
            <span
              className={`flex h-9 w-full items-center justify-center rounded-xl text-[12px] font-semibold ${
                day.s === 'selected'
                  ? 'bg-violetBrand-600 text-white shadow-sm'
                  : day.s === 'available'
                    ? 'bg-violetBrand-50 text-violetBrand-700 ring-1 ring-violetBrand-100'
                    : 'bg-surfacePill text-muted'
              }`}
            >
              {day.n}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {['09:30', '14:00', '16:30'].map((slot, i) => (
          <div key={slot} className={`rounded-xl px-3 py-2.5 text-center text-[12px] font-semibold ${i === 1 ? 'bg-violetBrand-600 text-white shadow-sm' : 'border border-lineSoft bg-white text-body'}`}>
            {slot}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl bg-surfaceCard px-4 py-3 ring-1 ring-lineSoft/70">
        <span className="text-[12px] text-muted">Thu 7 Jan · 14:00</span>
        <span className="text-[12px] font-semibold text-violetBrand-700">Confirm &amp; pay GHS60</span>
      </div>
    </div>
  )
}

function AnalyticsVisual() {
  const bars = [28, 40, 34, 58, 72, 86, 64]
  return (
    <div className="rounded-2xl border border-lineSoft bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium text-muted">Revenue this month</p>
          <p className="mt-1 font-display text-3xl font-bold tracking-tight text-ink">GHS2,480</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100">
          <TrendingUpIcon />
          +24%
        </span>
      </div>
      <div className="mt-5 flex h-32 items-end gap-2">
        {bars.map((h, i) => (
          <div key={i} className="flex-1 rounded-t-lg bg-violetBrand-100" style={{ height: `${h}%` }}>
            <div className={`h-full w-full rounded-t-lg ${i >= 4 ? 'bg-violetBrand-600' : 'bg-violetBrand-200'}`} />
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-lineSoft pt-4">
        <div className="rounded-xl bg-surfaceCard px-3 py-3">
          <p className="text-[11px] text-muted">Top product</p>
          <p className="mt-1 text-[13px] font-semibold text-ink">CV Template Pack</p>
        </div>
        <div className="rounded-xl bg-surfaceCard px-3 py-3">
          <p className="text-[11px] text-muted">New leads</p>
          <p className="mt-1 text-[13px] font-semibold text-ink">18 this week</p>
        </div>
      </div>
    </div>
  )
}

function TrendingUpIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M23 6l-9.5 9.5-5-5L1 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17 6h6v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Visual({ kind }) {
  if (kind === 'ai') return <AiVisual />
  if (kind === 'booking') return <BookingVisual />
  return <AnalyticsVisual />
}

export default function Features() {
  return (
    <section id="features" className="relative border-t border-lineSoft/70 bg-white py-20 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-violetBrand-600">Everything you need</p>
          <h2 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.03em] text-ink text-balance sm:text-5xl">
            One link. Your whole coaching business.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-8 text-body">
            From first draft to first sale, kofiLartey gives career coaches the tools to sell products, book calls, and grow &mdash; without the tech headache.
          </p>
        </div>

        <div className="mt-16 space-y-16 lg:mt-20 lg:space-y-24">
          {features.map((feature, index) => {
            const Icon = feature.icon
            const reverse = index % 2 === 1
            return (
              <div key={feature.title} className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
                <div className={reverse ? 'lg:order-2' : ''}>
                  <span className="inline-flex items-center gap-2 rounded-full bg-violetBrand-50 px-3 py-1.5 text-[12px] font-semibold text-violetBrand-700 ring-1 ring-inset ring-violetBrand-100">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {feature.eyebrow}
                  </span>
                  <h3 className="mt-5 font-display text-3xl font-bold tracking-[-0.025em] text-ink text-balance sm:text-4xl">
                    {feature.title}
                  </h3>
                  <p className="mt-4 max-w-xl text-[16px] leading-8 text-body">{feature.description}</p>
                  <ul className="mt-7 space-y-3">
                    {feature.points.map((point) => (
                      <li key={point} className="flex items-center gap-3 text-[14px] text-ink">
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violetBrand-100 text-violetBrand-700">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>
                  <a href="/sign-up" className="group mt-8 inline-flex items-center gap-2 text-[14px] font-semibold text-violetBrand-600 transition-colors hover:text-violetBrand-700">
                    Start building free
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </a>
                </div>
                <div className={reverse ? 'lg:order-1' : ''}>
                  <div className="relative">
                    <div aria-hidden="true" className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-violetBrand-50 via-white to-[#FDECEF]/40" />
                    <Visual kind={feature.visual} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
