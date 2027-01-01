import { useCallback, useEffect, useState } from 'react';
import { BarChart3, RefreshCw, ShieldCheck } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, ErrorState, Loading, Money, Page, StatGrid, BarChart } from '../../components/admin/ui';
import { getMonitoring } from '../../lib/adminApi';

const ranges = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

export default function AdminMonitoring() {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const days = ranges[range] || 30;
    const to = new Date();
    const from = new Date(to.getTime() - days * 86400000);
    try {
      const result = await getMonitoring({ from: from.toISOString(), to: to.toISOString(), granularity: 'day' });
      setData(result);
    } catch (err) {
      setError(err.message || 'Could not load monitoring data.');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <AdminLayout><TopBar /><div className="p-6"><Loading label="Loading monitoring..." /></div></AdminLayout>;
  if (error || !data) return <AdminLayout><TopBar /><div className="p-6"><ErrorState message={error} onRetry={load} /></div></AdminLayout>;

  const { points, health } = data;
  const totals = points.reduce((acc, point) => ({
    orders: acc.orders + Number(point.orders || 0),
    gmv: acc.gmv + Number(point.gmv || 0),
    fees: acc.fees + Number(point.fees || 0),
    newUsers: acc.newUsers + Number(point.newUsers || 0),
    bookings: acc.bookings + Number(point.bookings || 0),
    refunds: acc.refunds + Number(point.refunds || 0),
    payouts: acc.payouts + Number(point.payouts || 0),
  }), { orders: 0, gmv: 0, fees: 0, newUsers: 0, bookings: 0, refunds: 0, payouts: 0 });

  return (
    <AdminLayout>
      <TopBar />
      <Page
        title="Monitoring"
        subtitle="Platform trends, operational health, and payment/ledger volume over time."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {Object.keys(ranges).map((key) => (
              <button key={key} type="button" onClick={() => setRange(key)} className={`rounded-full border px-3 py-1.5 font-label text-label-sm ${range === key ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant bg-surface text-on-surface-variant'}`}>
                {key.toUpperCase()}
              </button>
            ))}
            <button type="button" onClick={load} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-1.5 font-label text-label-sm text-on-surface hover:bg-surface-container-low">
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh
            </button>
          </div>
        }
      >
        <StatGrid
          items={[
            { label: 'Orders', value: totals.orders.toLocaleString(), note: `${range} window`, icon: BarChart3 },
            { label: 'Gross movement', value: `GHS ${Math.round(totals.gmv / 100).toLocaleString()}`, note: `Fees: GHS ${Math.round(totals.fees / 100).toLocaleString()}`, icon: ShieldCheck },
            { label: 'New users', value: totals.newUsers.toLocaleString(), note: 'Created in period', icon: ShieldCheck },
            { label: 'Bookings / refunds / payouts', value: `${totals.bookings} / ${totals.refunds} / ${totals.payouts}`, note: 'All activity types', icon: BarChart3 },
          ]}
        />

        <div className=" grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-3">
          <Card className="xl:col-span-2">
            <div className="">
              <h2 className="font-title text-title-lg text-on-surface">Orders and gross movement</h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">Daily order count and platform-fee income.</p>
            </div>
            <BarChart points={points} dataKey="orders" color="bg-primary" height={240} label="Orders" />
            <div className="mt-4 border-t border-outline-variant pt-gutter-md">
              <BarChart points={points} dataKey="fees" color="bg-emerald-400" height={160} label="Platform fees" />
            </div>
          </Card>

          <div className="flex flex-col gap-5 lg:gap-6">
            <Card>
              <h2 className="font-title text-title-lg text-on-surface">Health</h2>
              <div className="mt-3 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-body text-body-sm text-on-surface-variant">Paystack</span>
                  <Badge tone={health.paystackConfigured ? 'good' : 'warn'}>{health.paystackConfigured ? 'Configured' : 'Not configured'}</Badge>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-body text-body-sm text-on-surface-variant">Policy version</span>
                  <span className="font-mono text-mono-md text-on-surface">v{health.policyVersion}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-body text-body-sm text-on-surface-variant">Database records</span>
                  <span className="font-mono text-mono-md text-on-surface">{health.counts.users + health.counts.orders + health.counts.bookings + health.counts.refunds + health.counts.disbursements + health.counts.reviews + health.counts.wallets}</span>
                </div>
              </div>
            </Card>

            <Card>
              <h2 className="font-title text-title-lg text-on-surface">Record counts</h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {[
                  ['Users', health.counts.users],
                  ['Orders', health.counts.orders],
                  ['Bookings', health.counts.bookings],
                  ['Refunds', health.counts.refunds],
                  ['Disbursements', health.counts.disbursements],
                  ['Reviews', health.counts.reviews],
                  ['Wallets', health.counts.wallets],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between rounded-lg bg-surface-container-low px-3 py-2">
                    <span className="font-body text-body-sm text-on-surface-variant">{label}</span>
                    <span className="font-mono text-mono-md text-on-surface">{Number(value || 0).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        <Card>
          <div className=" flex items-center justify-between gap-3">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">Daily detail</h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">{points.length} days from {points[0]?.date} to {points[points.length - 1]?.date}.</p>
            </div>
            <Badge tone="info">{range}</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead><tr className="border-b border-outline-variant/60">{['Date', 'Orders', 'Gross', 'Fees', 'New users', 'Bookings', 'Refunds', 'Payouts'].map((h) => <th key={h} className="pb-3 font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-outline-variant/60">
                {points.map((point) => (
                  <tr key={point.date}>
                    <td className="py-2.5 font-mono text-mono-md text-on-surface">{point.date}</td>
                    <td className="py-2.5 font-mono text-mono-md text-on-surface">{point.orders}</td>
                    <td className="py-2.5 font-mono text-mono-md text-on-surface"><Money minor={point.gmv} /></td>
                    <td className="py-2.5 font-mono text-mono-md text-on-surface"><Money minor={point.fees} /></td>
                    <td className="py-2.5 font-mono text-mono-md text-on-surface">{point.newUsers}</td>
                    <td className="py-2.5 font-mono text-mono-md text-on-surface">{point.bookings}</td>
                    <td className="py-2.5 font-mono text-mono-md text-on-surface">{point.refunds}</td>
                    <td className="py-2.5 font-mono text-mono-md text-on-surface">{point.payouts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </Page>
    </AdminLayout>
  );
}