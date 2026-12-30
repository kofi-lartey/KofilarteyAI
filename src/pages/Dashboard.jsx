import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarDays, Clock3, ExternalLink, Eye, MousePointerClick, PlusCircle, Sparkles, TrendingUp, Video, Wallet } from 'lucide-react';
import DashboardLayout from '../components/dashboard/DashboardLayout';

const RANGE_DATA = {
  '7d': { subtitle: 'Your store earned £790 across 24 orders in the last 7 days.', revenue: '£790', revenueBadge: '+9.2%', revenueSub: '24 orders · £32.92 avg', views: '540', viewsBadge: '+6.4%', clicks: '198', clicksBadge: '36.7% CTR', bookings: '4', bookingsBadge: '£240', peak: 'Peak: £185 · 25 Dec' },
  '30d': { subtitle: 'Your store earned £2,840 across 84 orders in the last 30 days.', revenue: '£2,840', revenueBadge: '+18.4%', revenueSub: '84 orders · £33.81 avg', views: '1,920', viewsBadge: '+12.1%', clicks: '684', clicksBadge: '35.6% CTR', bookings: '14', bookingsBadge: '£840', peak: 'Peak: £245 · 19 Dec' },
  '90d': { subtitle: 'Your store earned £7,620 across 228 orders in the last 90 days.', revenue: '£7,620', revenueBadge: '+31.0%', revenueSub: '228 orders · £33.42 avg', views: '5,480', viewsBadge: '+24.5%', clicks: '1,890', clicksBadge: '34.5% CTR', bookings: '38', bookingsBadge: '£2,280', peak: 'Peak: £310 · 14 Nov' },
};

const RECENT_ORDERS = [
  { id: 'o1', initials: 'AO', tint: 'bg-violet-100 text-violet-700', name: 'Amara Okafor', detail: 'Executive CV Template Pack · 27 Dec 2026', amount: '£29.00' },
  { id: 'o2', initials: 'DM', tint: 'bg-slate-100 text-slate-700', name: 'Daniel Mensah', detail: '1:1 Coaching Call (45 min) · 26 Dec 2026', amount: '£60.00' },
  { id: 'o3', initials: 'SP', tint: 'bg-rose-100 text-rose-700', name: 'Sophie Patel', detail: 'Hiring Manager Playbook · 25 Dec 2026', amount: '£39.00' },
];

function KpiCard({ label, value, badge, sub, icon: Icon, iconClass, spark }) {
  return (
    <div className="group relative overflow-hidden rounded-[22px] bg-white border border-outline-variant/60 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-18px_rgba(15,23,42,0.18)] p-5 flex flex-col gap-3 min-w-0 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_1px_2px_rgba(15,23,42,0.04),0_20px_36px_-18px_rgba(124,58,237,0.22)]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-[12px] tracking-[0.01em] text-on-surface-variant">{label}</span>
        <span className={`w-10 h-10 rounded-2xl inline-flex items-center justify-center shrink-0 ring-1 ring-inset ring-black/[0.03] ${iconClass}`}><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5 min-w-0">
          <span className="font-headline text-[1.9rem] leading-none tracking-tight text-on-surface tabular-nums">{value}</span>
          <span className="inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1 font-label text-[11px] tabular-nums ring-1 ring-emerald-600/10">
            <TrendingUp className="h-3 w-3" aria-hidden="true" />{badge}
          </span>
        </div>
        <svg className="w-24 h-10 shrink-0" viewBox="0 0 80 36" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`spark-${label.replace(/\s/g,'')}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${spark} L78 36 L2 36 Z`} fill={`url(#spark-${label.replace(/\s/g,'')})`} />
          <path d={spark} stroke="#7C3AED" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </div>
      <p className="font-body text-[12px] text-on-surface-variant tabular-nums pt-3 border-t border-outline-variant/50">{sub}</p>
    </div>
  );
}

export default function Dashboard() {
  const [range, setRange] = useState('30d');
  const [showSuggestion, setShowSuggestion] = useState(true);
  const d = RANGE_DATA[range];

  return (
    <DashboardLayout title="Home">
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:p-gutter-xl flex flex-col gap-5 lg:gap-6 w-full max-w-[1400px] mx-auto">
          <section className="relative overflow-hidden rounded-[28px] border border-outline-variant/60 bg-white/90 p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_18px_40px_-24px_rgba(15,23,42,0.2)]">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violetBrand-200/40 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute right-24 bottom-0 h-32 w-32 rounded-full bg-[#FDECEF] blur-2xl" />
            <div className="relative flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div className="flex flex-col gap-3 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="font-body text-[12px] uppercase tracking-[0.14em] text-on-surface-variant/80">Creator workspace</p>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 font-label text-[11px] ring-1 ring-emerald-600/10"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Store live</span>
                </div>
                <div>
                  <h2 className="font-headline text-[1.8rem] sm:text-[2.1rem] leading-tight tracking-tight text-on-surface">Welcome back, <span className="text-primary">Kofi</span></h2>
                  <p className="mt-2 font-body text-body-sm sm:text-[15px] text-on-surface-variant max-w-2xl leading-relaxed">{d.subtitle}</p>
                </div>
                <div role="group" aria-label="Timeframe" className="inline-flex items-center self-start rounded-2xl bg-surface-container-low/80 p-1 border border-outline-variant/50 shadow-inner">
                  {['7d', '30d', '90d'].map((r) => (
                    <button key={r} type="button" onClick={() => setRange(r)} className={`rounded-xl px-4 py-2 font-label text-[12px] transition-all ${range === r ? 'bg-white text-on-surface shadow-sm ring-1 ring-black/[0.04]' : 'text-on-surface-variant hover:text-on-surface'}`}>{r.toUpperCase()}</button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <Link to="/store/kofi" target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-outline-variant/80 bg-white text-on-surface px-4 py-3 font-label text-label-md hover:bg-surface-container-low hover:border-primary/20 transition-all shadow-sm">
                  <ExternalLink className="h-4 w-4 text-on-surface-variant" aria-hidden="true" /><span>View store</span>
                </Link>
                <Link to="/dashboard/store-editor" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary text-on-primary px-5 py-3 font-label text-label-md hover:bg-primary-container transition-all shadow-[0_10px_24px_-10px_rgba(124,58,237,0.55)]">
                  <span>Edit store</span><ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          <section className="flex flex-wrap items-center gap-2.5">
            {[
              { to: '/dashboard/store-editor/product/new?type=paid-download', icon: PlusCircle, label: 'New product', primary: true },
              { to: '/dashboard/bookings', icon: CalendarDays, label: 'Bookings' },
              { to: '/dashboard/bookings/availability', icon: Clock3, label: 'Availability' },
            ].map((a) => {
              const Icon = a.icon;
              return (
                <Link key={a.label} to={a.to} className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 font-label text-[13px] transition-all ${a.primary ? 'bg-primary-tint/60 text-on-primary-tint border border-primary/15 hover:bg-primary-tint' : 'bg-white border border-outline-variant/70 text-on-surface hover:border-primary/25 hover:bg-surface-container-low shadow-sm'}`}>
                  <Icon className={`h-4 w-4 ${a.primary ? 'text-primary' : 'text-on-surface-variant'}`} aria-hidden="true" />{a.label}
                </Link>
              );
            })}
          </section>

          <section aria-label="Store performance metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard label="Total revenue" value={d.revenue} badge={d.revenueBadge} sub={d.revenueSub} icon={Wallet} iconClass="bg-violet-100 text-violet-700" spark="M2 30C12 28 18 22 26 24C34 26 40 14 48 16C56 18 64 8 78 4" />
            <KpiCard label="Store views" value={d.views} badge={d.viewsBadge} sub="Top source: LinkedIn bio" icon={Eye} iconClass="bg-sky-100 text-sky-700" spark="M2 28C14 26 22 29 30 22C38 15 46 20 56 12C64 6 72 9 78 6" />
            <KpiCard label="Product clicks" value={d.clicks} badge={d.clicksBadge} sub="Top: Executive CV Pack" icon={MousePointerClick} iconClass="bg-amber-100 text-amber-700" spark="M2 31C10 27 20 25 28 19C36 13 48 18 58 11C66 6 72 10 78 7" />
            <KpiCard label="1:1 bookings" value={d.bookings} badge={d.bookingsBadge} sub="Next call: Today, 14:00" icon={Video} iconClass="bg-rose-100 text-rose-700" spark="M2 29C16 29 22 21 32 23C42 25 50 13 60 14C68 15 73 8 78 5" />
          </section>

          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 items-stretch">
            <div className="xl:col-span-8 rounded-[24px] bg-white border border-outline-variant/60 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-18px_rgba(15,23,42,0.16)] p-5 sm:p-6 flex flex-col gap-5 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <h2 className="font-headline text-[1.2rem] text-on-surface tracking-tight">Revenue &amp; bookings</h2>
                    <span className="inline-flex items-center rounded-full bg-surface-container-low px-2.5 py-1 font-label text-[11px] text-on-surface-variant">{range.toUpperCase()}</span>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">Daily store earnings across templates, guides, and 1:1 calls</p>
                </div>
                <span className="rounded-full bg-violet-50 text-violet-700 px-3 py-1.5 font-mono text-[11px] tabular-nums ring-1 ring-violet-600/10">{d.peak}</span>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <div className="relative w-full min-w-0 overflow-x-auto">
                  <div className="min-w-[560px]">
                    <svg viewBox="0 0 660 210" className="w-full h-[210px] sm:h-[240px] overflow-visible" role="img" aria-label="Daily revenue area chart">
                      <defs>
                        <linearGradient id="violetArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.28" />
                          <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.0" />
                        </linearGradient>
                        <filter id="lineShadow" x="-5%" y="-20%" width="110%" height="160%">
                          <feDropShadow dx="0" dy="8" stdDeviation="4" floodColor="#7C3AED" floodOpacity="0.18" />
                        </filter>
                      </defs>
                      <line x1="42" y1="20" x2="650" y2="20" stroke="#EEF0F4" /><line x1="42" y1="70" x2="650" y2="70" stroke="#EEF0F4" /><line x1="42" y1="120" x2="650" y2="120" stroke="#EEF0F4" /><line x1="42" y1="170" x2="650" y2="170" stroke="#E7E8EC" />
                      <text x="0" y="24" fill="#8B93A1" fontFamily="DM Sans, sans-serif" fontSize="11">£250</text><text x="0" y="74" fill="#8B93A1" fontFamily="DM Sans, sans-serif" fontSize="11">£180</text><text x="0" y="124" fill="#8B93A1" fontFamily="DM Sans, sans-serif" fontSize="11">£100</text><text x="14" y="174" fill="#8B93A1" fontFamily="DM Sans, sans-serif" fontSize="11">£0</text>
                      <path d="M48,132 L102,114 L156,125 L210,94 L264,106 L318,74 L372,82 L426,26 L480,68 L534,48 L588,58 L642,36 L642,170 L48,170 Z" fill="url(#violetArea)" />
                      <path d="M48,132 L102,114 L156,125 L210,94 L264,106 L318,74 L372,82 L426,26 L480,68 L534,48 L588,58 L642,36" fill="none" stroke="#7C3AED" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" filter="url(#lineShadow)" />
                      <line x1="426" y1="26" x2="426" y2="170" stroke="#7C3AED" strokeOpacity="0.18" strokeDasharray="4 4" />
                      <circle cx="426" cy="26" r="5.5" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="3" />
                      <circle cx="642" cy="36" r="4" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="2.5" />
                      <g transform="translate(392,2)">
                        <rect x="0" y="0" rx="8" ry="8" width="68" height="24" fill="#1F1631" />
                        <text x="34" y="16" textAnchor="middle" fill="#FFFFFF" fontFamily="DM Sans, sans-serif" fontSize="11" fontWeight="600">£245</text>
                      </g>
                    </svg>
                    <div className="flex items-center justify-between pl-10 pr-2 font-body text-[11px] text-on-surface-variant tabular-nums">
                      <span>1 Dec</span><span>7 Dec</span><span>13 Dec</span><span className="text-primary font-medium">19 Dec</span><span>23 Dec</span><span>27 Dec</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <span className="inline-flex items-center gap-2 font-label text-[12px] text-on-surface tabular-nums"><span className="w-2.5 h-2.5 rounded-full bg-primary" />Digital products <span className="text-on-surface-variant font-normal">£2,000 (70%)</span></span>
                  <span className="inline-flex items-center gap-2 font-label text-[12px] text-on-surface tabular-nums"><span className="w-2.5 h-2.5 rounded-full bg-violet-200 ring-1 ring-violet-300" />1:1 Coaching <span className="text-on-surface-variant font-normal">£840 (30%)</span></span>
                </div>
                <span className="inline-flex items-center gap-1.5 font-body text-[12px] text-on-surface-variant tabular-nums"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />4.4% store conversion</span>
              </div>
            </div>

            {showSuggestion ? (
              <div className="xl:col-span-4 relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#2A163B] via-[#3B1D5C] to-[#5B2D8E] text-white shadow-[0_18px_40px_-18px_rgba(59,29,92,0.55)] p-6 flex flex-col justify-between gap-6">
                <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
                <div aria-hidden="true" className="pointer-events-none absolute left-0 bottom-0 h-32 w-32 rounded-full bg-fuchsia-400/20 blur-2xl" />
                <div className="relative flex flex-col gap-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1.5 font-label text-[11px] text-white/90 backdrop-blur-sm"><Sparkles className="h-3.5 w-3.5 text-violet-200" aria-hidden="true" />AI suggestion</span>
                    <button type="button" onClick={() => setShowSuggestion(false)} className="font-label text-[12px] text-white/60 hover:text-white transition-colors">Dismiss</button>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    <h2 className="font-headline text-[1.45rem] leading-tight tracking-tight text-white">Add a £35 starter bundle</h2>
                    <p className="font-body text-[13px] leading-relaxed text-white/72">62% of buyers who download your free LinkedIn Checklist view your Executive CV Pack within 48 hours. Pairing them as a £35 bundle could add meaningful monthly revenue.</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-4 flex items-center justify-between gap-3 backdrop-blur-sm">
                    <div>
                      <span className="block font-label text-[11px] uppercase tracking-[0.08em] text-white/55">Projected uplift</span>
                      <span className="block font-headline text-[1.4rem] text-white tabular-nums mt-1">+£420<span className="text-base font-body text-white/60"> / mo</span></span>
                    </div>
                    <div className="w-11 h-11 rounded-2xl bg-white/10 inline-flex items-center justify-center ring-1 ring-white/10">
                      <TrendingUp className="h-5 w-5 text-violet-200" aria-hidden="true" />
                    </div>
                  </div>
                </div>
                <Link to="/dashboard/store-editor" className="relative w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-white text-[#3B1D5C] px-4 py-3.5 font-label text-[13px] hover:bg-violet-50 transition-colors shadow-lg">
                  <Sparkles className="h-4 w-4" aria-hidden="true" /><span>Create bundle with AI</span>
                </Link>
              </div>
            ) : (
              <div className="xl:col-span-4 rounded-[24px] bg-white border border-outline-variant/60 border-dashed p-6 flex flex-col items-center justify-center text-center gap-3 min-h-[280px]">
                <div className="w-12 h-12 rounded-2xl bg-violet-50 text-primary inline-flex items-center justify-center"><Sparkles className="h-5 w-5" aria-hidden="true" /></div>
                <p className="font-title text-title-md text-on-surface">Suggestion hidden</p>
                <p className="font-body text-body-sm text-on-surface-variant max-w-[240px]">You can bring back AI suggestions when you want a new growth idea.</p>
                <button type="button" onClick={() => setShowSuggestion(true)} className="mt-1 font-label text-label-md text-primary hover:underline">Show suggestion</button>
              </div>
            )}
          </section>

          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 items-stretch">
            <div className="xl:col-span-5 rounded-[24px] bg-white border border-outline-variant/60 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-18px_rgba(15,23,42,0.16)] p-5 sm:p-6 flex flex-col gap-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-[1.15rem] text-on-surface tracking-tight">Upcoming 1:1 calls</h2>
                  <p className="font-body text-[12px] text-on-surface-variant mt-1">Your next coaching sessions</p>
                </div>
                <Link to="/dashboard/bookings" className="inline-flex items-center gap-1 font-label text-[12px] text-primary hover:text-primary-container">Manage <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
              </div>
              <div className="flex flex-col divide-y divide-outline-variant/50">
                {[
                  { initials: 'ML', tint: 'bg-violet-100 text-violet-700', name: 'Maya Lin', when: 'Today, 14:00 · 45 min', whenClass: 'text-primary', action: 'Join', primary: true },
                  { initials: 'TM', tint: 'bg-slate-100 text-slate-700', name: 'Tariq Mahmood', when: 'Tomorrow, 10:30 · 45 min', whenClass: 'text-on-surface-variant', action: 'Details' },
                  { initials: 'EV', tint: 'bg-rose-100 text-rose-700', name: 'Elena Vance', when: '30 Dec, 16:00 · 45 min', whenClass: 'text-on-surface-variant', action: 'Details' },
                ].map((c) => (
                  <div key={c.name} className="py-3.5 first:pt-0 last:pb-0 flex items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-10 h-10 rounded-2xl font-label text-[12px] inline-flex items-center justify-center shrink-0 ring-1 ring-black/[0.03] ${c.tint}`}>{c.initials}</span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-[14px] text-on-surface truncate">{c.name}</span>
                        <span className={`font-body text-[12px] tabular-nums mt-0.5 ${c.whenClass}`}>{c.when}</span>
                      </div>
                    </div>
                    <Link to="/dashboard/bookings" className={`shrink-0 rounded-xl px-3.5 py-2 font-label text-[12px] transition-all ${c.primary ? 'bg-primary text-on-primary hover:bg-primary-container shadow-sm' : 'border border-outline-variant/70 bg-surface-container-low/40 text-on-surface hover:bg-surface-container-low'}`}>{c.action}</Link>
                  </div>
                ))}
              </div>
            </div>

            <div className="xl:col-span-7 rounded-[24px] bg-white border border-outline-variant/60 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-18px_rgba(15,23,42,0.16)] p-5 sm:p-6 flex flex-col gap-5 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-[1.15rem] text-on-surface tracking-tight">Top products</h2>
                  <p className="font-body text-[12px] text-on-surface-variant mt-1">What your audience is buying most</p>
                </div>
                <Link to="/dashboard/store-editor" className="inline-flex items-center gap-1 font-label text-[12px] text-primary hover:text-primary-container">Edit products <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
              </div>
              <div className="flex flex-col gap-5">
                {[
                  { name: 'Executive CV Template Pack', stat: '42 sales · £1,218', w: 'w-[78%]', bar: 'bg-primary', amount: '£1,218' },
                  { name: '1:1 Coaching Call (45 min)', stat: '14 bookings · £840', w: 'w-[54%]', bar: 'bg-violet-400', amount: '£840' },
                  { name: 'Hiring Manager Playbook', stat: '20 sales · £782', w: 'w-[48%]', bar: 'bg-violet-300', amount: '£782' },
                ].map((p, i) => (
                  <div key={p.name} className="flex flex-col gap-2 min-w-0">
                    <div className="flex items-start sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-surface-container-low text-on-surface-variant inline-flex items-center justify-center font-label text-[11px] shrink-0">{i + 1}</span>
                        <span className="font-title text-[14px] text-on-surface truncate">{p.name}</span>
                      </div>
                      <span className="font-label text-[12px] text-on-surface tabular-nums shrink-0">{p.stat}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden ml-10 max-w-[calc(100%-2.5rem)]"><div className={`h-full rounded-full ${p.bar} ${p.w} transition-all`} /></div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-[24px] bg-white border border-outline-variant/60 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-18px_rgba(15,23,42,0.16)] p-5 sm:p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-[1.15rem] text-on-surface tracking-tight">Recent orders</h2>
                <p className="font-body text-[12px] text-on-surface-variant mt-1">Latest purchases from your storefront</p>
              </div>
              <Link to="/dashboard/sales/orders" className="inline-flex items-center gap-1 font-label text-[12px] text-primary hover:text-primary-container">View all sales <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
            </div>
            <div className="divide-y divide-outline-variant/50">
              {RECENT_ORDERS.map((o) => (
                <Link key={o.id} to="/dashboard/sales/orders" className="group py-4 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-container-low/40 sm:-mx-2 sm:px-3 rounded-2xl transition-colors">
                  <div className="flex items-center gap-4 min-w-0">
                    <span className={`w-10 h-10 rounded-2xl font-label text-[12px] inline-flex items-center justify-center shrink-0 ring-1 ring-black/[0.03] ${o.tint}`}>{o.initials}</span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-title text-[14px] text-on-surface truncate group-hover:text-primary transition-colors">{o.name}</span>
                      <span className="font-body text-[12px] text-on-surface-variant truncate mt-0.5">{o.detail}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-14 sm:pl-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1 font-label text-[11px] ring-1 ring-emerald-600/10"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />Paid</span>
                    <span className="font-title text-[15px] text-on-surface tabular-nums">{o.amount}</span>
                    <ArrowUpRight className="h-4 w-4 text-outline group-hover:text-primary transition-colors hidden sm:block" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </div>
    </DashboardLayout>
  );
}
