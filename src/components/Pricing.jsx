import { ArrowRight, Check, Minus } from 'lucide-react'

const starterBenefits = [
  'AI storefront builder',
  'Unlimited digital products',
  '1:1 booking pages',
  'Guest checkout (no buyer account)',
  'Secure payments & instant delivery',
]

const proBenefits = [
  'Everything in Starter',
  '0% platform fee on sales',
  'Custom branding controls',
  'Audience export & insights',
  'Priority support',
]

const comparison = [
  { label: 'Platform fee', starter: '5% per sale', pro: '0%' },
  { label: 'Digital products', starter: true, pro: true },
  { label: '1:1 bookings', starter: true, pro: true },
  { label: 'AI store builder', starter: true, pro: true },
  { label: 'Advanced insights', starter: false, pro: true },
]

function Value({ value }) {
  if (value === true) return <Check className="mx-auto h-5 w-5 text-violetBrand-600" aria-label="Included" />
  if (value === false) return <Minus className="mx-auto h-5 w-5 text-lineInput" aria-label="Not included" />
  return <span className="text-[13px] font-medium text-ink">{value}</span>
}

export default function Pricing() {
  return (
    <section id="pricing" className="border-t border-lineSoft/70 bg-[#FCFAFF] py-20 sm:py-28">
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-violetBrand-600">Pricing</p>
          <h2 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.03em] text-ink text-balance sm:text-5xl">
            Simple pricing that grows with you
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-8 text-body">
            Start free, sell your first product today. Upgrade when you want to keep more of every sale.
          </p>
        </div>

        <div className="mx-auto mt-14 grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="flex flex-col rounded-3xl border border-line bg-white p-8 shadow-sm sm:p-9">
            <div>
              <p className="text-sm font-semibold text-violetBrand-600">Starter</p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">For getting started</h3>
              <p className="mt-2 text-[15px] leading-7 text-muted">Everything you need to launch your first coaching link.</p>
              <div className="mt-7 flex items-end gap-2">
                <span className="font-display text-5xl font-extrabold tracking-tight text-ink">GHS0</span>
                <span className="mb-1.5 text-sm text-muted">/ month</span>
              </div>
              <p className="mt-2 text-[13px] text-muted">+ 5% transaction fee per sale</p>

              <ul className="mt-8 flex flex-col gap-3.5">
                {starterBenefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3 text-[14px] text-body">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violetBrand-50 text-violetBrand-600 ring-1 ring-violetBrand-100">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href="/sign-up"
              className="mt-9 inline-flex w-full items-center justify-center rounded-xl border border-lineInput bg-white px-5 py-3.5 text-[15px] font-semibold text-ink shadow-sm transition-all hover:border-violetBrand-200 hover:bg-surfaceCard"
            >
              Start for free
            </a>
          </div>

          <div className="relative flex flex-col rounded-3xl border-2 border-violetBrand-600 bg-white p-8 shadow-[0_24px_60px_-20px_rgba(124,58,237,0.25)] sm:p-9">
            <div className="absolute -top-3.5 left-8">
              <span className="inline-flex items-center rounded-full bg-violetBrand-600 px-4 py-1.5 text-[12px] font-semibold text-white shadow-sm">
                Most popular
              </span>
            </div>
            <div>
              <p className="text-sm font-semibold text-violetBrand-600">Pro Coach</p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">For growing coaches</h3>
              <p className="mt-2 text-[15px] leading-7 text-muted">Try Pro for 14 days with 0% platform fee, then keep 100% of your revenue with professional tools.</p>
              <div className="mt-7 flex items-end gap-2">
                <span className="font-display text-5xl font-extrabold tracking-tight text-ink">GHS19</span>
                <span className="mb-1.5 text-sm text-muted">one-time</span>
              </div>
              <p className="mt-2 text-[13px] font-medium text-emerald-700">0% platform fee during your 14-day trial · then 0% on the one-time Pro plan</p>

              <ul className="mt-8 flex flex-col gap-3.5">
                {proBenefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3 text-[14px] text-body">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violetBrand-600 text-white">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href="/sign-up"
              className="group mt-9 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violetBrand-600 px-5 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(124,58,237,0.65)] transition-all hover:-translate-y-0.5 hover:bg-violetBrand-700"
            >
              Get started with Pro
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-3xl overflow-hidden rounded-2xl border border-lineSoft bg-white">
          <div className="grid grid-cols-3 gap-4 border-b border-lineSoft bg-surfaceCard/60 px-6 py-4 text-[13px] font-semibold text-ink">
            <span>What&rsquo;s included</span>
            <span className="text-center">Starter</span>
            <span className="text-center text-violetBrand-700">Pro</span>
          </div>
          {comparison.map((row, i) => (
            <div key={row.label} className={`grid grid-cols-3 items-center gap-4 px-6 py-4 text-[13px] ${i !== comparison.length - 1 ? 'border-b border-lineSoft/80' : ''}`}>
              <span className="text-body">{row.label}</span>
              <div className="text-center"><Value value={row.starter} /></div>
              <div className="text-center"><Value value={row.pro} /></div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-[13px] text-muted">No hidden fees. Prices in GHS. Start with a 14-day Pro trial; after it ends, the Free 5% fee applies unless you upgrade. You can switch back to Free anytime.</p>
      </div>
    </section>
  )
}
