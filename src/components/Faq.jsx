import { useState } from 'react'
import { ChevronDown, Mail } from 'lucide-react'

const faqs = [
  {
    q: 'Do my clients need an account to buy or book?',
    a: 'No. Buyers enter their email, pay securely, and get their download link or booking confirmation immediately. No sign-up, no friction.',
  },
  {
    q: 'How do payouts work?',
    a: 'Connect your payout details during setup. Sales from templates and 1:1 bookings are tracked in your dashboard, and payouts follow your configured schedule.',
  },
  {
    q: 'Can I edit what the AI builder creates?',
    a: 'Yes. Every headline, price, product, and block is fully editable. Use the AI assistant to refine copy, or make changes manually anytime.',
  },
  {
    q: 'What can I sell on kofiLartey?',
    a: 'Digital products like CV templates, playbooks, and guides — plus 1:1 coaching sessions with built-in booking and upfront payment.',
  },
  {
    q: 'Is there a free plan?',
    a: 'Yes. Starter is free forever with a 5% transaction fee. Upgrade to Pro for GHS19/month to remove platform fees and unlock advanced insights.',
  },
]

export default function Faq() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section id="faq" className="border-t border-lineSoft/70 bg-white py-20 sm:py-28">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-4">
          <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-violetBrand-600">FAQ</p>
          <h2 className="mt-4 font-display text-4xl font-extrabold tracking-[-0.03em] text-ink text-balance">
            Questions, answered
          </h2>
          <p className="mt-5 text-[16px] leading-8 text-body">
            Everything you need to know about launching your coaching store with kofiLartey.
          </p>
          <div className="mt-8 rounded-2xl border border-lineSoft bg-surfaceCard/70 p-5">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violetBrand-50 text-violetBrand-600 ring-1 ring-violetBrand-100">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[14px] font-semibold text-ink">Still have questions?</p>
                <p className="mt-1 text-[13px] leading-6 text-muted">We&rsquo;re happy to help you get set up.</p>
                <a href="mailto:hello@kofilartey.com" className="mt-3 inline-flex text-[13px] font-semibold text-violetBrand-600 hover:text-violetBrand-700">
                  hello@kofilartey.com
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="divide-y divide-lineSoft rounded-2xl border border-lineSoft bg-white">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index
              return (
                <div key={faq.q} className="px-6">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left"
                  >
                    <span className="font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">{faq.q}</span>
                    <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all ${isOpen ? 'border-violetBrand-200 bg-violetBrand-50 text-violetBrand-700' : 'border-lineSoft bg-white text-muted'}`}>
                      <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="pb-6 pr-12">
                      <p className="text-[15px] leading-7 text-body">{faq.a}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
