import { BookOpen, Calendar, FileText, Sparkles, TrendingUp, Video } from 'lucide-react'

const products = [
  { icon: FileText, name: 'Executive CV Template Pack', price: 'GHS29', meta: 'Digital download', accent: false },
  { icon: BookOpen, name: 'Hiring Manager Playbook', price: 'GHS39', meta: 'Digital download', accent: false },
  { icon: Video, name: '1:1 Career Strategy Call', price: 'GHS60', meta: '45 min · Video', accent: true },
]

export default function CreatorDashboard() {
  return (
    <div className="relative mx-auto w-full max-w-[760px]">
      <div className="absolute -left-2 top-8 z-20 hidden items-center gap-2.5 rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-[0_16px_40px_-12px_rgba(17,17,24,0.18)] backdrop-blur sm:inline-flex lg:-left-6">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-violetBrand-50 text-violetBrand-600 ring-1 ring-violetBrand-100">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[12px] font-semibold text-ink">AI built your store</p>
          <p className="text-[11px] text-muted">3 products · 1 booking link</p>
        </div>
      </div>

      <div className="absolute -right-2 bottom-20 z-20 hidden items-center gap-2.5 rounded-2xl border border-white/80 bg-white/95 px-4 py-3 shadow-[0_16px_40px_-12px_rgba(17,17,24,0.18)] backdrop-blur sm:inline-flex lg:-right-4">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
          <Calendar className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[12px] font-semibold text-ink">New booking</p>
          <p className="text-[11px] text-muted">Tomorrow, 2:00 PM</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/90 shadow-[0_32px_80px_-20px_rgba(17,17,24,0.22),0_12px_28px_-12px_rgba(124,58,237,0.18)] ring-1 ring-black/[0.04] backdrop-blur sm:[transform:perspective(1400px)_rotateY(-6deg)_rotateX(2deg)]">
        <div className="flex items-center gap-2 border-b border-lineSoft bg-[#FAFAFC] px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F87171]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FBBF24]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#34D399]/70" />
          </div>
          <div className="mx-auto flex items-center gap-2 rounded-md bg-white px-3 py-1 text-[11px] text-muted ring-1 ring-lineSoft">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            kofilartey.com/kofi
          </div>
          <div className="w-10" aria-hidden="true" />
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 border-b border-lineSoft pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <img
                src="https://lh3.googleusercontent.com/aida/ALJJyrBCsKx0kkb_9V9E7J1beuJLiIGX47-_UfFdiIuPOGuDv-J7d1aeoIpoFsKx4syAIVpx_JoWVTxBDR6lTVEaATCVZAJNm35h1aSzx1GCBy2CM3fF85x8lOf5HgrDJIGNq14HBWK7NrOiBQEX0inJaAkgLHdIiQw-8uDLxaTwqHN8wEPB8Ul-ORQ7WEV-t7yvyDlEc_lqMCYaTg7C0Ra-dAYVtmClR4h3i9Zb1juN4z2YKjQq54BiWdTs2WM"
                alt="Kofi Lartey"
                className="h-11 w-11 rounded-full object-cover ring-2 ring-white shadow-sm"
              />
              <div>
                <p className="text-sm font-semibold text-ink">Kofi Lartey</p>
                <p className="text-[12px] text-muted">Career coach · HR consultant</p>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 self-start rounded-full bg-emerald-50 px-3 py-1.5 text-[12px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-100">
              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              GHS2,480 this month
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              { label: 'Store views', value: '3,420', tone: 'text-ink' },
              { label: 'Orders', value: '64', tone: 'text-ink' },
              { label: '1:1 calls', value: '14', tone: 'text-violetBrand-600' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-surfaceCard/80 p-3.5 ring-1 ring-inset ring-lineSoft/60">
                <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">{stat.label}</p>
                <p className={`mt-1.5 font-display text-xl font-bold tracking-tight ${stat.tone}`}>{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">Your products</p>
              <span className="text-[12px] font-medium text-violetBrand-600">Live</span>
            </div>
            <div className="flex flex-col gap-2.5">
              {products.map(({ icon: Icon, name, price, meta, accent }) => (
                <div
                  key={name}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                    accent
                      ? 'border-violetBrand-200 bg-violetBrand-50/60'
                      : 'border-lineSoft bg-white hover:border-violetBrand-100 hover:bg-surfaceCard/50'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        accent ? 'bg-violetBrand-600 text-white shadow-sm' : 'bg-violetBrand-50 text-violetBrand-600 ring-1 ring-violetBrand-100'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-ink">{name}</p>
                      <p className="text-[11px] text-muted">{meta}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className={`text-[13px] font-bold tabular-nums ${accent ? 'text-violetBrand-700' : 'text-ink'}`}>{price}</span>
                    <span className={`hidden rounded-lg px-3 py-1.5 text-[11px] font-semibold sm:inline-flex ${accent ? 'bg-violetBrand-600 text-white' : 'bg-surfacePill text-ink'}`}>
                      {accent ? 'Book' : 'View'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
