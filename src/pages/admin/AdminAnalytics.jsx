import { useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, BarChart3, Download, Mail, MousePointerClick, TrendingUp, Users } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, EmptyState, ErrorState, Loading, Money, Page } from '../../components/admin/ui';
import { getMonitoring, getUserLinks, getUsers } from '../../lib/adminApi';

function Bars({ values, color = 'bg-primary' }) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex items-end gap-2 h-44">
      {values.map((v, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2 min-w-0">
          <div className="w-full bg-surface-container-low rounded-t-md overflow-hidden flex items-end h-36">
            <div className={`w-full ${color} rounded-t-md transition-all`} style={{ height: `${Math.max(4, (v / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function downloadCsv(filename, rows) {
  const esc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const csv = rows.map((r) => r.map(esc).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

export default function AdminAnalytics() {
  const [range, setRange] = useState('7d');
  const [monitoring, setMonitoring] = useState(null);
  const [links, setLinks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let on = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const days = range === '7d' ? 7 : 30;
        const to = new Date();
        const from = new Date(to.getTime() - days * 86400000);
        const [m, l, u] = await Promise.all([
          getMonitoring({ from: from.toISOString(), to: to.toISOString() }),
          getUserLinks(),
          getUsers({ limit: 100 }),
        ]);
        if (!on) return;
        setMonitoring(m);
        setLinks(l.items || []);
        setUsers(u.items || []);
      } catch (err) {
        if (on) setError(err.message || 'Could not load analytics.');
      } finally {
        if (on) setLoading(false);
      }
    })();
    return () => { on = false; };
  }, [range]);

  const points = monitoring?.points || [];
  const totals = useMemo(() => ({
    orders: points.reduce((a, p) => a + Number(p.orders || 0), 0),
    gmv: points.reduce((a, p) => a + Number(p.gmv || 0), 0),
    fees: points.reduce((a, p) => a + Number(p.fees || 0), 0),
    newUsers: points.reduce((a, p) => a + Number(p.newUsers || 0), 0),
    bookings: points.reduce((a, p) => a + Number(p.bookings || 0), 0),
    refunds: points.reduce((a, p) => a + Number(p.refunds || 0), 0),
  }), [points]);
  const linkClicks = links.reduce((a, l) => a + Number(l.clicks || 0), 0);
  const linkConversions = links.reduce((a, l) => a + Number(l.conversions || 0), 0);
  const conv = totals.orders ? ((totals.orders / Math.max(totals.newUsers || 1, 1)) * 100).toFixed(1) : '0.0';

  const labels = points.map((p) => p.date?.slice(5) || '');
  const orderValues = points.map((p) => Number(p.orders || 0));
  const revenueValues = points.map((p) => Number(p.gmv || 0) / 100);
  const userValues = points.map((p) => Number(p.newUsers || 0));

  return (
    <AdminLayout>
      <TopBar />
      {loading ? <div className="p-6"><Loading label="Loading analytics..." /></div> : error ? <div className="p-6"><ErrorState message={error} onRetry={() => setRange(range)} /></div> : (
        <Page
          title="Analytics"
          subtitle="Platform performance, traffic, and conversions from real backend data."
          actions={
            <div className="flex items-center gap-2">
              {['7d', '30d'].map((r) => (
                <button key={r} type="button" onClick={() => setRange(r)} className={`rounded-full px-4 py-2 font-label text-label-md border ${range === r ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-lowest border-outline-variant text-on-surface-variant'}`}>{r.toUpperCase()}</button>
              ))}
            </div>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              { label: 'Orders', value: totals.orders.toLocaleString(), icon: TrendingUp, note: 'Completed + pending in period' },
              { label: 'GMV', value: `GHS ${Math.round(totals.gmv / 100).toLocaleString()}`, icon: BarChart3, note: 'Gross movement value' },
              { label: 'New users', value: totals.newUsers.toLocaleString(), icon: Users, note: 'Registered in period' },
              { label: 'Link clicks', value: linkClicks.toLocaleString(), icon: MousePointerClick, note: `${linkConversions} conversions` },
            ].map((k) => { const Icon = k.icon; return (
              <Card key={k.label}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-[12px] tracking-[0.01em] text-on-surface-variant">{k.label}</span>
                  <span className="w-9 h-9 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                </div>
                <p className="font-headline text-[1.9rem] leading-none tracking-tight text-on-surface mt-3 tabular-nums">{k.value}</p>
                <p className="font-body text-[12px] text-on-surface-variant mt-1">{k.note}</p>
              </Card>
            ); })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 lg:gap-6">
            <Card className="xl:col-span-2">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-headline text-[1.15rem] text-on-surface tracking-tight">Orders per day</h2>
                  <p className="font-body text-[12px] text-on-surface-variant mt-1">Daily order count for the selected period.</p>
                </div>
              </div>
              <Bars values={orderValues} color="bg-primary" />
              <div className="mt-3 flex justify-between gap-2 font-body text-[11px] text-on-surface-variant">{labels.map((l, i) => <span key={i} className="flex-1 text-center truncate">{l}</span>)}</div>
            </Card>
            <Card>
              <h2 className="font-headline text-[1.15rem] text-on-surface tracking-tight">Revenue per day</h2>
              <p className="font-body text-[12px] text-on-surface-variant mt-1 mb-4">Gross movement value.</p>
              <Bars values={revenueValues} color="bg-emerald-500" />
              <div className="mt-3 flex justify-between gap-2 font-body text-[11px] text-on-surface-variant">{labels.map((l, i) => <span key={i} className="flex-1 text-center truncate">{l}</span>)}</div>
            </Card>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 lg:gap-6">
            <Card className="xl:col-span-2">
              <h2 className="font-headline text-[1.15rem] text-on-surface tracking-tight">New users per day</h2>
              <p className="font-body text-[12px] text-on-surface-variant mt-1 mb-4">Registrations in the period.</p>
              <Bars values={userValues} color="bg-violet-500" />
              <div className="mt-3 flex justify-between gap-2 font-body text-[11px] text-on-surface-variant">{labels.map((l, i) => <span key={i} className="flex-1 text-center truncate">{l}</span>)}</div>
            </Card>
            <Card>
              <h2 className="font-headline text-[1.15rem] text-on-surface tracking-tight">Export users</h2>
              <p className="font-body text-[12px] text-on-surface-variant mt-1 mb-4">Download the user list as CSV (real data).</p>
              <button type="button" onClick={() => downloadCsv('kofilartey-users.csv', [['Name', 'Email', 'Handle', 'Status', 'Joined'], ...users.map((u) => [u.name || '', u.email || '', u.handle || '', u.status || '', u.createdAt || ''])])} className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-md hover:bg-primary-container">
                <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
              </button>
              <div className="mt-4 flex items-center gap-2 text-on-surface-variant">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span className="font-body text-[12px]">{users.length} users available</span>
              </div>
            </Card>
          </div>

          <Card>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-headline text-[1.15rem] text-on-surface tracking-tight">Top user links</h2>
                <p className="font-body text-[12px] text-on-surface-variant mt-1">Clicks and conversions by tracked link.</p>
              </div>
              <Badge tone="info">{links.length} links</Badge>
            </div>
            {links.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-left">
                  <thead><tr className="border-b border-outline-variant/60">{['Label', 'Code', 'Clicks', 'Conversions', 'Active'].map((h) => <th key={h} className="pb-3 font-label text-[11px] uppercase tracking-[0.08em] text-on-surface-variant">{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-outline-variant/50">
                    {links.slice(0, 20).map((link) => (
                      <tr key={link._id}>
                        <td className="py-2.5 font-body text-body-sm text-on-surface">{link.label || link.targetUrl}</td>
                        <td className="py-2.5 font-mono text-mono-md text-on-surface-variant">{link.code}</td>
                        <td className="py-2.5 font-mono text-mono-md text-on-surface">{link.clicks || 0}</td>
                        <td className="py-2.5 font-mono text-mono-md text-on-surface">{link.conversions || 0}</td>
                        <td className="py-2.5"><Badge tone={link.isActive ? 'good' : 'neutral'}>{link.isActive ? 'Active' : 'Inactive'}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <EmptyState title="No links yet" body="Create user links to track clicks and conversions." />}
          </Card>
        </Page>
      )}
    </AdminLayout>
  );
}