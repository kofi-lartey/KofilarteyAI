import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ArrowUpRight, Landmark, RefreshCw, Receipt, ShieldCheck, Users, Wallet } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import TopBar from '../../components/admin/TopBar';
import { Badge, Card, EmptyState, ErrorState, Loading, Money, Page, StatGrid, buttonClass } from '../../components/admin/ui';
import { getOverview, getMonitoring } from '../../lib/adminApi';

const statusTone = (status) => {
  const value = String(status || '').toLowerCase();
  if (['paid', 'succeeded', 'fulfilled', 'delivered', 'active'].includes(value)) return 'good';
  if (['pending', 'processing', 'approved', 'trialing'].includes(value)) return 'warn';
  if (['failed', 'cancelled', 'refunded', 'suspended'].includes(value)) return 'danger';
  return 'neutral';
};

const activityIcon = { order: 'ORD', user: 'USR', refund: 'RFD', disbursement: 'PAY', audit: 'LOG' };

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [monitoring, setMonitoring] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [overview, trend] = await Promise.all([getOverview(), getMonitoring({ from: new Date(Date.now() - 7 * 86400000).toISOString(), to: new Date().toISOString() })]);
      setData(overview);
      setMonitoring(trend);
    } catch (err) {
      setError(err.message || 'Could not load overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const points = monitoring?.points || [];
  const recentOrders = data?.recentOrders || [];
  const activity = data?.activity || [];
  const kpis = data?.kpis;
  const liquidity = data?.liquidity;
  const maxGmv = useMemo(() => Math.max(...points.map((point) => Number(point.gmv || 0)), 1), [points]);

  return (
    <AdminLayout>
      <TopBar />
      {loading ? <div className="p-6"><Loading label="Loading overview..." /></div> : error || !data ? <div className="p-6"><ErrorState message={error || 'Could not load overview.'} onRetry={load} /></div> : (
        <Page
          title="System overview"
          subtitle="Platform health, financial position, and the latest activity across users, orders, refunds, and payouts."
          actions={
            <button type="button" onClick={load} className={buttonClass('secondary')}>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh
            </button>
          }
        >
          <StatGrid
            items={[
              { label: 'Total users', value: kpis.totalUsers.toLocaleString(), note: `${kpis.paidUsers} paid users`, icon: Users },
              { label: 'Orders (7d)', value: kpis.orders7d.toLocaleString(), note: `GHS ${Math.round(kpis.revenue7d / 100).toLocaleString()} revenue`, icon: Receipt },
              { label: 'Platform fees (7d)', value: `GHS ${Math.round(kpis.fees7d / 100).toLocaleString()}`, note: 'Earned on completed sales', icon: Landmark },
              { label: 'Liquidity', value: `GHS ${Math.round(kpis.liquidityMinor / 100).toLocaleString()}`, note: `GHS ${Math.round(kpis.walletLiability / 100).toLocaleString()} wallet liability`, icon: Wallet },
              { label: 'Pending payouts', value: kpis.pendingDisbursements.toLocaleString(), note: `GHS ${Math.round(kpis.pendingDisbursementAmount / 100).toLocaleString()} in flight`, icon: Wallet },
              { label: 'Refunds (7d)', value: kpis.refunds7d.toLocaleString(), note: `GHS ${Math.round(kpis.refundAmount7d / 100).toLocaleString()} refunded`, icon: ArrowUpRight },
              { label: 'Verified users', value: kpis.verifiedUsers.toLocaleString(), note: 'Email verified accounts', icon: ShieldCheck },
              { label: 'System status', value: data.alerts.paystackConfigured ? 'Live' : 'Paystack off', note: data.alerts.pendingRefunds ? `${data.alerts.pendingRefunds} pending refunds` : 'No pending refunds', icon: ShieldCheck },
            ]}
          />

          <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <div className="flex items-start justify-between gap-3 mb-5">
                <div>
                  <h2 className="font-headline text-[1.15rem] text-on-surface tracking-tight">Revenue and orders</h2>
                  <p className="font-body text-[12px] text-on-surface-variant mt-1">Last 7 days GMV trend.</p>
                </div>
                <Badge tone="info">Live</Badge>
              </div>
              <div className="flex items-end gap-2" style={{ height: '240px' }}>
                {points.map((point) => (
                  <div key={point.date} className="flex flex-1 flex-col items-center gap-2 min-w-0">
                    <div className="flex h-full w-full items-end">
                      <div className="w-full rounded-t-lg bg-primary/80" style={{ height: `${Math.max(3, (Number(point.gmv || 0) / maxGmv) * 100)}%` }} title={`${point.date}: GHS ${Math.round(Number(point.gmv || 0) / 100).toLocaleString()}`} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between gap-2 font-body text-[11px] text-on-surface-variant">
                <span>{points[0]?.date}</span>
                <span>{points[Math.floor(points.length / 2)]?.date}</span>
                <span>{points[points.length - 1]?.date}</span>
              </div>
            </Card>

            <div className="flex flex-col gap-5 lg:gap-6">
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-headline text-[1.05rem] text-on-surface tracking-tight">Liquidity</h2>
                    <p className="font-body text-[12px] text-on-surface-variant mt-1">Wallet position minus pending obligations.</p>
                  </div>
                  <span className="w-10 h-10 rounded-2xl inline-flex items-center justify-center bg-violet-100 text-violet-700 ring-1 ring-inset ring-black/[0.03]"><Wallet className="h-[18px] w-[18px]" /></span>
                </div>
                <div className="mt-4 flex flex-col gap-3">
                  {[['Available', liquidity.availableMinor], ['Held', liquidity.heldMinor], ['Pending payouts', liquidity.pendingDisbursementsMinor]].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between gap-3">
                      <span className="font-body text-body-sm text-on-surface-variant">{label}</span>
                      <Money minor={value} />
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-3 border-t border-outline-variant/50 pt-3">
                    <span className="font-label text-label-sm text-on-surface">Liquidity</span>
                    <Money minor={liquidity.liquidityMinor} />
                  </div>
                </div>
              </Card>

              <Card>
                <h2 className="font-headline text-[1.05rem] text-on-surface tracking-tight">Alerts</h2>
                <div className="mt-3 flex flex-col gap-2">
                  {data.alerts.pendingRefunds ? (
                    <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-body-sm text-amber-800 ring-1 ring-amber-600/10">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{data.alerts.pendingRefunds} pending refund(s). Review the refunds queue.</span>
                    </div>
                  ) : null}
                  {data.alerts.failedDisbursements ? (
                    <div className="flex items-start gap-2 rounded-2xl bg-error-container/40 p-3 text-body-sm text-error ring-1 ring-error/10">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{data.alerts.failedDisbursements} failed payout(s). Retry or cancel them in disbursements.</span>
                    </div>
                  ) : null}
                  {!data.alerts.paystackConfigured ? (
                    <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-body-sm text-amber-800 ring-1 ring-amber-600/10">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Paystack is not configured. New payments cannot be initialized.</span>
                    </div>
                  ) : null}
                  {!data.alerts.pendingRefunds && !data.alerts.failedDisbursements && data.alerts.paystackConfigured ? (
                    <p className="font-body text-body-sm text-on-surface-variant">No finance alerts.</p>
                  ) : null}
                </div>
              </Card>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-[1.15rem] text-on-surface tracking-tight">Recent orders</h2>
                  <p className="font-body text-[12px] text-on-surface-variant mt-1">Latest platform orders.</p>
                </div>
                <Link to="/admin/finance/transactions" className="inline-flex items-center gap-1 font-label text-[12px] text-primary hover:text-primary-container">View all <ArrowRight className="h-3.5 w-3.5" /></Link>
              </div>
              {recentOrders.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left">
                    <thead><tr className="border-b border-outline-variant/60">{['Order', 'Customer', 'Store', 'Total', 'Status'].map((h) => <th key={h} className="pb-3 font-label text-[11px] uppercase tracking-[0.08em] text-on-surface-variant">{h}</th>)}</tr></thead>
                    <tbody className="divide-y divide-outline-variant/50">
                      {recentOrders.map((order) => (
                        <tr key={order._id} className="hover:bg-surface-container-low/40 transition-colors">
                          <td className="py-3 font-mono text-mono-md text-on-surface">#{String(order._id).slice(-8)}</td>
                          <td className="py-3 font-body text-body-sm text-on-surface">{order.customerName || order.customerEmail || 'Guest'}</td>
                          <td className="py-3 font-body text-body-sm text-on-surface-variant">@{order.storeHandle}</td>
                          <td className="py-3"><Money minor={order.total} /></td>
                          <td className="py-3"><Badge tone={statusTone(order.status)}>{order.status}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <EmptyState title="No orders yet" body="Orders will appear here after payments are verified." />}
            </Card>

            <Card>
              <h2 className="font-headline text-[1.15rem] text-on-surface tracking-tight">Recent activity</h2>
              <div className="mt-4 flex flex-col gap-3">
                {activity.length ? activity.map((item, index) => (
                  <div key={`${item.type}-${item.label}-${index}`} className="flex items-start gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-surface-container-low text-sm ring-1 ring-black/[0.03]" aria-hidden="true">{activityIcon[item.icon] || '•'}</span>
                    <div className="min-w-0">
                      <p className="truncate font-label text-label-sm text-on-surface">{item.label}</p>
                      <p className="truncate font-body text-body-sm text-on-surface-variant">{item.detail} · {item.meta}</p>
                      <p className="font-body text-[11px] text-on-surface-variant mt-0.5">{new Date(item.at).toLocaleString()}</p>
                    </div>
                  </div>
                )) : <EmptyState title="No activity yet" body="Admin and platform actions will show up here." />}
              </div>
            </Card>
          </div>
        </Page>
      )}
    </AdminLayout>
  );
}