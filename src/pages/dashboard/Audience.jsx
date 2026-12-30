import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Download, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

const CONTACTS = [
  { initials: 'TA', tint: 'bg-primary-tint text-on-primary-tint', name: 'Tunde Adeyemi', email: 'tunde.adeyemi@gmail.com', source: 'Free download: LinkedIn Checklist', consent: 'opted', joined: '27 Dec 2026', spent: '£0.00' },
  { initials: 'AO', tint: 'bg-surface-container text-on-surface', name: 'Amara Okafor', email: 'amara.okafor@gmail.com', source: 'Purchased: Executive CV Template Pack', consent: 'none', joined: '27 Dec 2026', spent: '£29.00' },
  { initials: 'DM', tint: 'bg-coral-tint text-on-coral-tint', name: 'Daniel Mensah', email: 'd.mensah@outlook.com', source: 'Purchased: 1:1 Coaching Call', consent: 'opted', joined: '26 Dec 2026', spent: '£89.00' },
  { initials: 'PN', tint: 'bg-primary-tint text-on-primary-tint', name: 'Priya Nair', email: 'priya.nair@workmail.co.uk', source: 'Free download: LinkedIn Checklist', consent: 'opted', joined: '24 Dec 2026', spent: '£39.00' },
  { initials: 'OG', tint: 'bg-surface-container text-on-surface', name: 'Oliver Grant', email: 'o.grant@fastmail.com', source: 'Purchased: Hiring Manager Playbook', consent: 'none', joined: '22 Dec 2026', spent: '£39.00' },
];

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'opted', label: 'Opted in' },
  { key: 'none', label: 'Transactional' },
];

export default function Audience() {
  const [consent, setConsent] = useState('all');
  const [query, setQuery] = useState('');
  const [exported, setExported] = useState(false);

  const counts = useMemo(() => ({
    all: CONTACTS.length,
    opted: CONTACTS.filter((c) => c.consent === 'opted').length,
    none: CONTACTS.filter((c) => c.consent === 'none').length,
  }), []);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONTACTS.filter((c) => {
      const consentOk = consent === 'all' || c.consent === consent;
      const hay = `${c.name} ${c.email} ${c.source}`.toLowerCase();
      return consentOk && (!q || hay.includes(q));
    });
  }, [consent, query]);

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col min-w-0 bg-surface-container-low/40">
        <header className="border-b border-outline-variant/60 bg-surface/85 backdrop-blur-md px-4 sm:px-6 lg:px-gutter-xl py-4 sm:min-h-[5rem] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-gutter-md">
            <h1 className="font-headline text-headline-md text-on-surface">Audience</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint/70 text-on-primary-tint px-3 py-1 font-label text-label-sm tabular-nums">312 contacts · 198 opted in</span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <Link to="/dashboard/ai/drafts" className="hidden sm:inline-flex items-center justify-center gap-gutter-xs rounded-full border border-primary/30 bg-primary-tint/40 text-on-primary-tint px-gutter-md py-2.5 font-label text-label-lg hover:bg-primary-tint transition-colors">
              <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Posting ideas</span>
            </Link>
            <button type="button" onClick={() => setExported(true)} className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-primary text-on-primary px-gutter-lg py-2.5 font-label text-label-lg hover:bg-primary-container transition-colors">
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:p-gutter-xl flex flex-col gap-5 lg:gap-gutter-lg max-w-7xl w-full mx-auto">
          {exported ? (
            <div className="rounded-md bg-primary-tint text-on-primary-tint px-gutter-md py-3 font-body text-body-sm flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Audience CSV prepared for export (312 contacts, consent status included).</span>
              </div>
              <button type="button" onClick={() => setExported(false)} className="font-label text-label-sm underline">Dismiss</button>
            </div>
          ) : null}

          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-5 flex flex-col gap-1.5 min-w-0">
              <span className="font-label text-label-md text-on-surface-variant">Total contacts</span>
              <div className="flex items-baseline gap-2"><span className="font-headline text-headline-lg text-on-surface tabular-nums">312</span><span className="rounded-full bg-primary-tint text-on-primary-tint px-2 py-0.5 font-label text-label-sm tabular-nums">+28 this week</span></div>
            </div>
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-5 flex flex-col gap-1.5 min-w-0">
              <span className="font-label text-label-md text-on-surface-variant">Marketing opted in</span>
              <div className="flex items-baseline gap-2"><span className="font-headline text-headline-lg text-primary tabular-nums">198</span><span className="font-body text-label-sm text-on-surface-variant tabular-nums">63.5% consent rate</span></div>
            </div>
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-5 flex flex-col gap-1.5 min-w-0">
              <span className="font-label text-label-md text-on-surface-variant">Top lead magnet</span>
              <div className="flex items-baseline gap-2"><span className="font-headline text-headline-lg text-on-surface tabular-nums">148</span><span className="font-body text-label-sm text-on-surface-variant truncate">LinkedIn Checklist</span></div>
            </div>
          </section>

          <section className="rounded-md bg-gradient-to-r from-coral-tint/80 via-surface-container-lowest to-primary-tint/50 border border-primary/25 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <span className="w-10 h-10 rounded-md bg-primary text-on-primary inline-flex items-center justify-center shrink-0"><Sparkles className="h-5 w-5" aria-hidden="true" /></span>
              <div className="flex flex-col gap-0.5">
                <span className="font-title text-title-md text-on-surface">Grow your audience with AI posting ideas</span>
                <span className="font-body text-body-sm text-on-surface-variant">Your LinkedIn Checklist converts 3.2x better than direct links. Get 3 ready-to-post hooks tailored to your store.</span>
              </div>
            </div>
            <Link to="/dashboard/ai/drafts" className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-primary text-on-primary px-4 py-2.5 font-label text-label-md hover:bg-primary-container transition-colors">
              <span>View AI suggestions</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>

          <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Consent filter">
              {FILTERS.map((f) => (
                <button key={f.key} type="button" onClick={() => setConsent(f.key)} className={`rounded-full px-4 py-2 font-label text-label-md tabular-nums ${consent === f.key ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface'}`}>
                  {f.label} ({counts[f.key]})
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search contacts..." aria-label="Search contacts" className="w-full rounded-full border border-outline-variant bg-surface-container-lowest pl-10 pr-4 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-0 outline-none" />
            </div>
          </section>

          <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container-low">
                    {['Contact', 'Source', 'Consent status', 'Joined', 'Total spent'].map((h, i) => (
                      <th key={h} className={`py-3.5 px-gutter-md font-label text-label-sm text-on-surface-variant ${i === 4 ? 'text-right' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/60">
                  {rows.map((c) => (
                    <tr key={c.email} className="hover:bg-surface-container-low/50 transition-colors">
                      <td className="py-4 px-gutter-md">
                        <div className="flex items-center gap-3">
                          <span className={`w-8 h-8 rounded-full font-label text-label-sm inline-flex items-center justify-center shrink-0 ${c.tint}`}>{c.initials}</span>
                          <div className="flex flex-col">
                            <span className="font-title text-title-md text-on-surface">{c.name}</span>
                            <span className="font-body text-body-sm text-on-surface-variant">{c.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-gutter-md font-body text-body-sm text-on-surface">{c.source}</td>
                      <td className="py-4 px-gutter-md">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-label text-label-sm ${c.consent === 'opted' ? 'bg-primary-tint text-on-primary-tint' : 'bg-surface-container text-on-surface-variant'}`}>{c.consent === 'opted' ? 'Opted in' : 'Not opted in'}</span>
                      </td>
                      <td className="py-4 px-gutter-md font-body text-body-sm text-on-surface-variant tabular-nums">{c.joined}</td>
                      <td className="py-4 px-gutter-md font-title text-title-md text-on-surface text-right tabular-nums">{c.spent}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.length === 0 ? <div className="p-gutter-xl text-center font-body text-body-md text-on-surface-variant">No contacts match your current filter or search.</div> : null}
          </section>
        </main>
      </div>
    </DashboardLayout>
  );
}
