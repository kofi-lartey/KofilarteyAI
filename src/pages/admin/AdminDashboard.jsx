import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Ban, CheckCircle2, Eye, Flag, ShieldAlert, Store, Undo2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';

const REPORTS_KEY = 'kl_admin_reports_v1';
const MOD_KEY = 'kl_admin_moderation_v1';

const DEFAULT_REPORTS = [
  { id: 'rep-1004', store: 'kofi', handle: 'kofiLartey.com/kofi', reason: 'Copyright concern', detail: 'Buyer reported template asset may be unlicensed.', status: 'open', createdAt: '2026-12-29 10:20', severity: 'high' },
  { id: 'rep-1003', store: 'designhub', handle: 'kofiLartey.com/designhub', reason: 'Misleading pricing', detail: 'Price shown differs at checkout (demo report).', status: 'reviewing', createdAt: '2026-12-29 09:05', severity: 'medium' },
  { id: 'rep-1002', store: 'fitbyama', handle: 'kofiLartey.com/fitbyama', reason: 'Spam content', detail: 'Repeated promotional posts in product description.', status: 'open', createdAt: '2026-12-28 18:41', severity: 'low' },
];

function load(key, fallback) { try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; } catch { return fallback; } }
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function Pill({ children, tone='neutral' }) {
  const tones = { neutral:'bg-surface-container text-on-surface-variant', good:'bg-primary-tint text-on-primary-tint', warn:'bg-amber-50 text-amber-700 ring-1 ring-amber-200', danger:'bg-error-container/40 text-error' };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 font-label text-[11px] ${tones[tone] || tones.neutral}`}>{children}</span>;
}

export default function AdminDashboard() {
  const [reports, setReports] = useState(() => load(REPORTS_KEY, DEFAULT_REPORTS));
  const [moderation, setModeration] = useState(() => load(MOD_KEY, { suspendedStores: {}, suspendedPages: {}, storeVisible: true }));
  const [notice, setNotice] = useState('');

  useEffect(() => { save(REPORTS_KEY, reports); }, [reports]);
  useEffect(() => { save(MOD_KEY, moderation); }, [moderation]);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(''), 2200); return () => clearTimeout(t); }, [notice]);

  const openCount = reports.filter((r) => r.status === 'open' || r.status === 'reviewing').length;
  const suspendedCount = Object.values(moderation.suspendedStores || {}).filter(Boolean).length;
  const takedowns = reports.filter((r) => r.status === 'takedown').length;

  const setReportStatus = (id, status) => { setReports((prev) => prev.map((r) => r.id === id ? { ...r, status } : r)); setNotice(`Report ${id} updated.`); };
  const toggleStoreSuspension = (store, handle) => {
    setModeration((m) => {
      const next = { ...(m.suspendedStores || {}) };
      next[store] = !next[store];
      return { ...m, suspendedStores: next };
    });
    setNotice(`${handle} ${moderation.suspendedStores?.[store] ? 'restored' : 'suspended'}.`);
  };
  const takedown = (report) => {
    setReports((prev) => prev.map((r) => r.id === report.id ? { ...r, status: 'takedown' } : r));
    setModeration((m) => ({ ...m, suspendedPages: { ...(m.suspendedPages || {}), [report.handle]: true } }));
    setNotice(`Takedown applied for ${report.handle}.`);
  };
  const restore = (report) => {
    setReports((prev) => prev.map((r) => r.id === report.id ? { ...r, status: 'resolved' } : r));
    setModeration((m) => { const next = { ...(m.suspendedPages || {}) }; delete next[report.handle]; return { ...m, suspendedPages: next }; });
    setNotice(`${report.handle} restored.`);
  };

  const stats = [
    { label: 'Open reports', value: String(openCount), icon: Flag, tone: 'text-amber-700 bg-amber-50' },
    { label: 'Suspended stores', value: String(suspendedCount), icon: Ban, tone: 'text-error bg-error-container/30' },
    { label: 'Takedowns', value: String(takedowns), icon: ShieldAlert, tone: 'text-primary bg-primary-tint' },
    { label: 'Platform status', value: moderation.storeVisible ? 'Live' : 'Hidden', icon: Store, tone: 'text-emerald-700 bg-emerald-50' },
  ];

  return (
    <AdminLayout>
      <TopBar onNotificationClick={() => {}} onProfileClick={() => {}} />
      <main className="flex-1 overflow-y-auto p-gutter-md md:p-page-margin">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-gutter-lg">
          <div>
            <h1 className="font-display text-display-md-mobile text-on-surface md:text-display-lg">Admin moderation</h1>
            <p className="font-body text-body-md text-on-surface-variant mt-1">Review reports, suspend stores, and take down pages (demo/local state).</p>
          </div>
          {notice ? <span className="inline-flex items-center gap-2 rounded-full bg-primary-tint text-on-primary-tint px-4 py-2 font-label text-label-sm"><CheckCircle2 className="h-4 w-4" aria-hidden="true" />{notice}</span> : null}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg mb-gutter-lg">
          {stats.map((s) => { const Icon=s.icon; return (
            <div key={s.label} className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-label text-label-md text-on-surface-variant">{s.label}</span>
                <span className={`w-9 h-9 rounded-xl inline-flex items-center justify-center ${s.tone}`}><Icon className="h-4 w-4" aria-hidden="true" /></span>
              </div>
              <p className="font-headline text-headline-lg text-on-surface mt-3">{s.value}</p>
            </div>
          ); })}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
          <section className="xl:col-span-8 rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm overflow-hidden">
            <div className="p-5 border-b border-outline-variant/60 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">Reports</h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">Takedown actions immediately mark the page as suspended in local admin state.</p>
              </div>
              <Pill tone={openCount ? 'warn' : 'good'}>{openCount} open</Pill>
            </div>
            <div className="divide-y divide-outline-variant/60">
              {reports.map((r) => {
                const suspended = !!moderation.suspendedStores?.[r.store] || !!moderation.suspendedPages?.[r.handle];
                return (
                  <div key={r.id} className="p-5 flex flex-col gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-title text-title-md text-on-surface">{r.reason}</p>
                          <Pill tone={r.status === 'takedown' ? 'danger' : r.status === 'resolved' ? 'good' : r.status === 'reviewing' ? 'warn' : 'neutral'}>{r.status}</Pill>
                          <Pill tone={r.severity === 'high' ? 'danger' : r.severity === 'medium' ? 'warn' : 'neutral'}>{r.severity}</Pill>
                          {suspended ? <Pill tone="danger">suspended</Pill> : null}
                        </div>
                        <p className="font-body text-body-sm text-on-surface-variant mt-1">{r.detail}</p>
                        <p className="font-body text-label-sm text-on-surface-variant mt-2">{r.id} · {r.handle} · {r.createdAt}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button type="button" onClick={() => setReportStatus(r.id, 'reviewing')} className="rounded-full border border-outline-variant px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">Review</button>
                        {r.status !== 'takedown' ? (
                          <button type="button" onClick={() => takedown(r)} className="inline-flex items-center gap-1.5 rounded-full bg-error text-on-error px-3 py-2 font-label text-label-sm hover:opacity-90"><Ban className="h-3.5 w-3.5" aria-hidden="true" />Takedown</button>
                        ) : (
                          <button type="button" onClick={() => restore(r)} className="inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-3 py-2 font-label text-label-sm hover:bg-primary-container"><Undo2 className="h-3.5 w-3.5" aria-hidden="true" />Restore</button>
                        )}
                        <button type="button" onClick={() => setReportStatus(r.id, 'resolved')} className="rounded-full border border-outline-variant px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">Dismiss</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="xl:col-span-4 flex flex-col gap-gutter-lg">
            <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">Store visibility</h2>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">Suspend the demo store page from the admin panel.</p>
                </div>
                <button type="button" role="switch" aria-checked={!!moderation.storeVisible} onClick={() => { setModeration((m) => ({ ...m, storeVisible: !m.storeVisible })); setNotice(moderation.storeVisible ? 'Store suspended.' : 'Store restored.'); }} className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${moderation.storeVisible ? 'bg-primary' : 'bg-outline-variant'}`}>
                  <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform mt-0.5 ${moderation.storeVisible ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
                </button>
              </div>
              <div className="mt-4 rounded-lg bg-surface-container-low border border-outline-variant/60 p-4">
                <p className="font-title text-title-md text-on-surface">kofiLartey.com/kofi</p>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">{moderation.storeVisible ? 'Visible to buyers (demo).' : 'Suspended by admin (demo/local state).'}</p>
                <div className="mt-3 flex items-center gap-2">
                  <Link to="/store/kofi" className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary hover:underline"><Eye className="h-3.5 w-3.5" aria-hidden="true" />View store</Link>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <button type="button" onClick={() => toggleStoreSuspension('kofi', 'kofiLartey.com/kofi')} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">
                  {moderation.suspendedStores?.kofi ? <Undo2 className="h-3.5 w-3.5" aria-hidden="true" /> : <Ban className="h-3.5 w-3.5" aria-hidden="true" />}
                  {moderation.suspendedStores?.kofi ? 'Restore store' : 'Suspend store'}
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 shadow-sm p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-700 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-title text-title-md text-on-surface">Demo-only moderation</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">Actions are stored in localStorage and do not enforce real backend takedowns, payments, or account bans.</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </AdminLayout>
  );
}
