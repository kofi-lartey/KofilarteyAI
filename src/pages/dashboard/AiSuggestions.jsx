import { useMemo, useState } from 'react';
import { CheckCircle2, Copy, RefreshCw, Sparkles, TrendingUp } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

const IDEAS = [
  {
    id: 'draft-1',
    channel: 'linkedin',
    channelLabel: 'LinkedIn Post',
    pillClass: 'bg-primary-tint text-on-primary-tint',
    schedule: 'Tue · 08:30',
    title: 'Why 78% of senior CVs get skipped in 6 seconds',
    draft: 'Most mid-career leaders list responsibilities instead of outcomes. Before your next application, check these 3 lines at the top of your CV: 1) Role scope, 2) Measurable impact, 3) Domain keywords. Grab my free LinkedIn & CV Checklist at kofiLartey.com/kofi.',
    goal: 'Goal: Free lead magnet',
    est: 'Est. +25 leads',
  },
  {
    id: 'draft-2',
    channel: 'x',
    channelLabel: 'X Thread',
    pillClass: 'bg-coral-tint text-on-coral-tint',
    schedule: 'Thu · 12:15',
    title: '5 phrases hiring managers skip on tech CVs',
    draft: 'I reviewed 200+ senior tech CVs this year. Every strong candidate cut these 5 filler phrases and replaced them with numbers: "Results-driven", "Team player", "Responsible for"... Full breakdown + template pack: kofiLartey.com/kofi',
    goal: 'Goal: Sell CV Pack (£29)',
    est: 'Est. +8–12 sales',
  },
  {
    id: 'draft-3',
    channel: 'video',
    channelLabel: '60s Video Script',
    pillClass: 'bg-surface-container text-on-surface',
    schedule: 'Sun · 18:00',
    title: '15-minute LinkedIn headline fix for DMs',
    draft: 'Hook: "If recruiters aren\'t messaging you, your headline is too vague." Show before/after example on screen. CTA: "Book a 45-min 1:1 CV & LinkedIn audit at kofiLartey.com/kofi — 3 slots left this week."',
    goal: 'Goal: 1:1 Coaching (£60)',
    est: 'Est. +4 bookings',
  },
];

const CHANNELS = [
  { key: 'all', label: 'All channels' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'x', label: 'X / Twitter' },
  { key: 'video', label: 'Short video' },
];

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}

export default function AiSuggestions() {
  const [channel, setChannel] = useState('all');
  const [toast, setToast] = useState('');

  const visible = useMemo(() => IDEAS.filter((i) => channel === 'all' || i.channel === channel), [channel]);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(''), 2500);
  };

  const handleCopy = async (idea) => {
    const ok = await copyText(idea.draft);
    showToast(ok ? 'Post draft copied to clipboard' : 'Could not copy draft');
  };

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col min-w-0 bg-surface-container-low/40">
        <header className="border-b border-outline-variant/60 bg-surface/85 backdrop-blur-md px-4 sm:px-6 lg:px-gutter-xl py-4 sm:min-h-[5rem] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <h1 className="font-headline text-headline-md text-on-surface">AI Suggestions</h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-primary-tint/70 text-on-primary-tint px-3 py-1 font-label text-label-sm">
              <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Audience growth coach
            </span>
          </div>
          <button type="button" onClick={() => showToast('Refreshed posting ideas for this week')} className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-primary text-on-primary px-gutter-lg py-2.5 font-label text-label-lg hover:bg-primary-container transition-colors">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Generate new ideas</span>
          </button>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:p-gutter-xl flex flex-col gap-5 lg:gap-gutter-lg max-w-7xl w-full mx-auto">
          <section className="rounded-md bg-gradient-to-br from-coral-tint/80 via-surface-container-lowest to-primary-tint/50 border border-primary/25 shadow-sm p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-2 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest border border-primary/25 px-3 py-1 font-label text-label-sm text-on-coral-tint">
                  <TrendingUp className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Top growth opportunity
                </span>
                <span className="font-mono text-label-sm text-primary tabular-nums">+40–65 leads / week</span>
              </div>
              <h2 className="font-headline text-headline-sm text-on-surface">Lead with your free LinkedIn Checklist on Tue &amp; Thu mornings</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Your LinkedIn Checklist converts 3.2x more visitors into email contacts than direct product links, and 62% of downloaders view your Executive CV Pack within 48 hours. Post educational breakdowns and drop your store link in the first comment.</p>
            </div>
            <div className="rounded-md bg-surface-container-lowest border border-outline-variant/80 p-4 flex flex-col gap-2 shrink-0 min-w-[230px]">
              <span className="font-label text-label-sm text-on-surface-variant">Recommended cadence</span>
              <span className="font-title text-title-md text-on-surface">3 posts / week</span>
              <span className="font-mono text-label-sm text-primary tabular-nums">Tue · Thu · Sun (08:30 GMT)</span>
            </div>
          </section>

          <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Platform filter">
              {CHANNELS.map((c) => {
                const active = channel === c.key;
                const label = c.key === 'all' ? `${c.label} (${IDEAS.length})` : c.label;
                return (
                  <button key={c.key} type="button" onClick={() => setChannel(c.key)} className={`rounded-full px-4 py-2 font-label text-label-md transition-colors ${active ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface'}`}>
                    {label}
                  </button>
                );
              })}
            </div>
            {toast ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint text-on-primary-tint px-3.5 py-1.5 font-label text-label-sm">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {toast}
              </span>
            ) : null}
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md">
            {visible.map((idea) => (
              <article key={idea.id} className="rounded-md bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-gutter-lg flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-label text-label-sm ${idea.pillClass}`}>{idea.channelLabel}</span>
                    <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">{idea.schedule}</span>
                  </div>
                  <h3 className="font-headline text-headline-sm text-on-surface">{idea.title}</h3>
                  <div className="rounded bg-surface-container-low border border-outline-variant/60 p-3.5 font-body text-body-sm text-on-surface-variant">
                    <p>{idea.draft}</p>
                  </div>
                  <div className="flex items-center justify-between text-label-sm font-label text-on-surface-variant">
                    <span>{idea.goal}</span>
                    <span className="text-primary tabular-nums">{idea.est}</span>
                  </div>
                </div>
                <button type="button" onClick={() => handleCopy(idea)} className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy draft
                </button>
              </article>
            ))}
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
            <div className="lg:col-span-7 rounded-md bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-gutter-lg flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-on-surface">Weekly posting rhythm</h2>
              <div className="grid grid-cols-7 gap-2 text-center">
                {[
                  { day: 'Mon', note: 'Rest', active: false },
                  { day: 'Tue', note: '08:30', active: true },
                  { day: 'Wed', note: 'Reply', active: false },
                  { day: 'Thu', note: '12:15', active: true },
                  { day: 'Fri', note: 'Rest', active: false },
                  { day: 'Sat', note: 'Rest', active: false },
                  { day: 'Sun', note: '18:00', active: true },
                ].map((d) => (
                  <div key={d.day} className={`rounded p-2.5 flex flex-col gap-1 ${d.active ? 'bg-primary-tint border border-primary/30' : 'bg-surface-container-low'}`}>
                    <span className={`font-label text-label-sm ${d.active ? 'text-on-primary-tint' : 'text-on-surface-variant'}`}>{d.day}</span>
                    <span className={`font-mono text-label-sm ${d.active ? 'text-primary' : 'text-on-surface-variant'}`}>{d.note}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-md bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-gutter-lg flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-sm text-on-surface">Recommended content mix</h2>
                <p className="font-body text-body-sm text-on-surface-variant">Balance value posts with direct store CTAs.</p>
              </div>
              <div className="flex flex-col gap-2.5">
                <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden flex" aria-hidden="true">
                  <div className="bg-primary h-full w-[60%]" />
                  <div className="bg-primary/50 h-full w-[25%]" />
                  <div className="bg-primary-tint h-full w-[15%]" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-label text-label-sm text-on-surface-variant tabular-nums">
                  <span>60% Free tips</span>
                  <span>25% Client wins</span>
                  <span>15% Direct offer</span>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </DashboardLayout>
  );
}
