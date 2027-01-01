import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Landmark, Search, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import OrderDetailDrawer from '../../components/dashboard/OrderDetailDrawer';
import { computeBalance, formatMoney, isFreeTier, isPayoutReady, loadBilling, nextPayoutLabel, payoutStatusMeta, saveBilling } from '../../settings/billingStore';
import { listMyStoreOrders } from '../../lib/ordersApi';
import { listMyStoreBookings } from '../../lib/bookingsApi';
import { getMyBilling } from '../../lib/profileApi';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'paid', label: 'Paid' },
  { key: 'pending', label: 'Pending' },
  { key: 'fulfilled', label: 'Fulfilled' },
  { key: 'cancelled', label: 'Cancelled' },
];

function statusPill(status) {
  if (status === 'paid' || status === 'fulfilled' || status === 'delivered') return 'bg-primary-tint text-on-primary-tint';
  if (status === 'pending' || status === 'processing') return 'bg-surface-container text-on-surface-variant';
  if (status === 'shipped') return 'bg-violet-100 text-violet-700';
  return 'bg-coral-tint text-on-coral-tint';
}
function statusLabel(status) {
  return ({ paid: 'Paid', pending: 'Pending', shipped: 'Shipped', delivered: 'Delivered', refunded: 'Refunded', processing: 'Processing', fulfilled: 'Fulfilled', cancelled: 'Cancelled' })[status] || status;
}

export default function Sales() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [billing, setBilling] = useState(() => loadBilling());
  const [balanceTab, setBalanceTab] = useState('overview');

  useEffect(() => {
    const sync = () => setBilling(loadBilling());
    window.addEventListener('storage', sync);
    window.addEventListener('kl:billing-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('kl:billing-updated', sync);
    };
  }, []);

  useEffect(() => {
    let on = true;
    (async () => {
      const r = await getMyBilling();
      if (!on || !r.ok || !r.billing) return;
      const next = { ...loadBilling(), ...r.billing };
      const plan = r.billing.plan || {};
      if (plan.tier) next.plan = plan.tier;
      if (plan.status) next.planStatus = plan.status;
      if (plan.trialStartedAt) next.trialStartedAt = plan.trialStartedAt;
      if (plan.trialEndsAt) next.trialEndsAt = plan.trialEndsAt;
      if (plan.currentPeriodStart) next.currentPeriodStart = plan.currentPeriodStart;
      if (plan.currentPeriodEnd) next.currentPeriodEnd = plan.currentPeriodEnd;
      if (plan.cancelAtPeriodEnd !== undefined) next.cancelAtPeriodEnd = Boolean(plan.cancelAtPeriodEnd);
      if (plan.interval) next.interval = plan.interval;
      if (plan.trialsUsed !== undefined) next.trialsUsed = Number(plan.trialsUsed) || 0;
      if (plan.activatedAt) next.planActivatedAt = plan.activatedAt;
      if (plan.cancelledAt) next.planCancelledAt = plan.cancelledAt;
      setBilling(saveBilling(next));
    })();
    return () => { on = false; };
  }, []);

  useEffect(() => {
    let on = true;
    const bookingStatusToSale = (s) => ({ confirmed: 'paid', completed: 'fulfilled', cancelled: 'cancelled', pending: 'pending' })[s] || s;
    (async () => {
      setLoading(true); setError('');
      const [ordersRes, bookingsRes] = await Promise.all([
        listMyStoreOrders(),
        listMyStoreBookings(),
      ]);
      if (!on) return;
      if (!ordersRes.ok) setError(ordersRes.error || 'Failed to load orders.');
      if (!bookingsRes.ok) setError(bookingsRes.error || 'Failed to load bookings.');

      const mappedOrders = (ordersRes.items || []).map((o) => ({
        ...o,
        id: o._id,
        kind: 'order',
        name: o.customer?.name || o.customer?.email || o.storeHandle || 'Customer',
        email: o.customer?.email || '',
        initials: String(o.customer?.name || o.customer?.email || 'C').slice(0, 2).toUpperCase(),
        tint: 'bg-primary-tint text-on-primary-tint',
        product: o.items?.map(i => i.title).join(', ') || 'Order',
        date: o.createdAt ? new Date(o.createdAt).toLocaleDateString() : '',
        amount: `GHS${(Number(o.total || 0) / 100).toFixed(2)}`,
        net: `GHS${(Number(o.total || 0) / 100).toFixed(2)}`,
        fulfillment: 'digital',
      }));

      const mappedBookings = (bookingsRes.items || []).map((b) => {
        const name = String(b.customerName || b.customer?.name || b.customerEmail || 'Customer').trim() || 'Customer';
        const email = String(b.customerEmail || b.customer?.email || '').trim();
        const amountMinor = Number(b.price || 0);
        return {
          ...b,
          id: b._id,
          _id: b._id,
          kind: 'booking',
          total: amountMinor,
          amountMinor,
          currency: b.currency || 'GBP',
          netAmount: amountMinor,
          name,
          email,
          initials: String(name || 'C').slice(0, 2).toUpperCase(),
          tint: 'bg-primary-tint text-on-primary-tint',
          product: b.title || 'Booking',
          date: b.date ? new Date(b.date).toLocaleDateString() : (b.createdAt ? new Date(b.createdAt).toLocaleDateString() : ''),
          amount: `GHS${(amountMinor / 100).toFixed(2)}`,
          net: `GHS${(amountMinor / 100).toFixed(2)}`,
          fulfillment: 'service',
          status: bookingStatusToSale(b.status),
          payment: b.payment || { status: b.status === 'confirmed' ? 'success' : 'pending', amount: amountMinor },
          storeHandle: b.storeHandle,
        };
      });

      setOrders([...mappedOrders, ...mappedBookings]);
      setLoading(false);
    })();
    return () => { on = false; };
  }, []);

  const counts = useMemo(() => ({
    all: orders.length,
    paid: orders.filter((o) => o.status === 'paid').length,
    pending: orders.filter((o) => o.status === 'pending').length,
    fulfilled: orders.filter((o) => o.status === 'fulfilled' || o.status === 'delivered').length,
    cancelled: orders.filter((o) => o.status === 'cancelled' || o.status === 'refunded').length,
  }), [orders]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      const statusOk = filter === 'all' || o.status === filter || (filter === 'fulfilled' && o.status === 'delivered') || (filter === 'cancelled' && o.status === 'refunded');
      const hay = `${o.id} ${o.name} ${o.email} ${o.product}`.toLowerCase();
      return statusOk && (!q || hay.includes(q));
    });
  }, [filter, query, orders]);

  const selected = orders.find((o) => o.id === selectedId) || null;
  const gross = orders.reduce((s, o) => s + Number(o.total || 0), 0);
  const paidCount = orders.filter(o => o.status === 'paid' || o.status === 'fulfilled').length;
  const avg = paidCount ? gross / paidCount : 0;
  const balance = computeBalance(orders, billing);
  const freeTier = isFreeTier(billing);

  const updateOrder = (id, patch) => setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  const updateStatus = async (id, status) => {
    const { updateStoreOrder } = await import('../../lib/ordersApi');
    const r = await updateStoreOrder(id, { status });
    if (r.ok) setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: r.order?.status || status } : o)));
    else setError(r.error || 'Failed to update order.');
  };
  const handleRefund = async (order) => { await updateStatus(order.id, 'refunded'); };
  const handleResend = async (order) => {
    const { resendStoreOrder } = await import('../../lib/ordersApi');
    const r = await resendStoreOrder(order.id);
    if (r.ok) updateOrder(order.id, { resent: true });
    else setError(r.error || 'Failed to resend.');
  };

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col min-w-0 bg-surface-container-low/40">
        <header className="border-b border-outline-variant/60 bg-surface/85 backdrop-blur-md px-4 sm:px-6 lg:px-gutter-xl py-4 sm:min-h-[5rem] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <h1 className="font-headline text-headline-md text-on-surface">Sales</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint/70 text-on-primary-tint px-3 py-1 font-label text-label-sm tabular-nums">{orders.length} orders  ·  {formatMoney(gross / 100, billing.currency)} gross</span>
            {!isPayoutReady(billing) ? (
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-coral-tint text-on-coral-tint px-3 py-1 font-label text-label-sm">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                {payoutStatusMeta(billing.payout?.status).label}
              </span>
            ) : null}
          </div>
          <Link to="/dashboard/settings/billing?from=sales" className="inline-flex items-center justify-center gap-gutter-xs rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-md py-2.5 font-label text-label-lg hover:bg-surface-container-low transition-colors">
            <Landmark className="h-4 w-4" aria-hidden="true" />
            <span>Payout settings</span>
          </Link>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:p-gutter-xl flex flex-col gap-5 lg:gap-gutter-lg max-w-7xl w-full mx-auto">
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-5 flex flex-col gap-1.5 min-w-0">
              <span className="font-label text-label-md text-on-surface-variant">Gross revenue</span>
              <div className="flex items-baseline gap-2"><span className="font-headline text-headline-lg text-on-surface tabular-nums">{formatMoney(gross / 100, billing.currency)}</span><span className="rounded-full bg-surface-container text-on-surface-variant px-2 py-0.5 font-label text-label-sm tabular-nums">Live</span></div>
              <p className="font-body text-label-sm text-on-surface-variant mt-1">Before platform fees and refunds</p>
            </div>
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-5 flex flex-col gap-1.5 min-w-0">
              <span className="font-label text-label-md text-on-surface-variant">Net payouts</span>
              {isPayoutReady(billing) ? (
                <div className="flex items-baseline gap-2"><span className="font-headline text-headline-lg text-on-surface tabular-nums">{formatMoney(balance.available / 100, billing.currency)}</span><span className="font-body text-label-sm text-on-surface-variant">Next: {nextPayoutLabel(billing)}</span></div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="flex items-baseline gap-2"><span className="font-headline text-headline-sm text-on-surface">Payouts not set up</span></div>
                  <p className="font-body text-body-sm text-on-surface-variant">Connect a payout account to receive funds from Sales.</p>
                  <Link to="/dashboard/settings/billing?from=sales" className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary text-on-primary px-3 py-1.5 font-label text-label-sm hover:bg-primary-container">Set up payouts</Link>
                </div>
              )}
              {billing.payout?.accountLabel ? <p className="font-body text-label-sm text-on-surface-variant mt-1">Paystack  ·  {billing.payout.accountLabel}</p> : null}
            </div>
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-5 flex flex-col gap-1.5 min-w-0">
              <span className="font-label text-label-md text-on-surface-variant">Average order value</span>
              <div className="flex items-baseline gap-2"><span className="font-headline text-headline-lg text-on-surface tabular-nums">{formatMoney(avg / 100, billing.currency)}</span><span className="font-body text-label-sm text-on-surface-variant tabular-nums">{paidCount} paid orders</span></div>
            </div>
          </section>

          <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/80 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-outline-variant/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center shrink-0"><Wallet className="h-5 w-5" aria-hidden="true" /></span>
                <div className="min-w-0">
                  <h2 className="font-headline text-title-lg text-on-surface">Balance & sales</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">Track sales, fees, refunds, and what remains available.</p>
                </div>
              </div>
              <div className="inline-flex items-center rounded-full bg-surface-container-low border border-outline-variant/60 p-1 self-start sm:self-auto">
                {[{ key: 'overview', label: 'Overview' }, { key: 'sales', label: 'Sales' }].map((t) => (
                  <button key={t.key} type="button" onClick={() => setBalanceTab(t.key)} className={`rounded-full px-4 py-2 font-label text-label-sm transition-colors ${balanceTab === t.key ? 'bg-surface-container-lowest text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}>{t.label}</button>
                ))}
              </div>
            </div>

            {balanceTab === 'overview' ? (
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low/30 p-4">
                  <p className="font-label text-label-sm text-on-surface-variant">Gross sales</p>
                  <p className="font-headline text-headline-sm text-on-surface tabular-nums mt-1">{formatMoney(balance.gross / 100, billing.currency)}</p>
                  <p className="font-body text-label-sm text-on-surface-variant mt-1">{balance.paidCount + balance.refundedCount} sale{(balance.paidCount + balance.refundedCount) === 1 ? '' : 's'} total</p>
                </div>
                <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low/30 p-4">
                  <p className="font-label text-label-sm text-on-surface-variant">Platform fees</p>
                  <p className="font-headline text-headline-sm text-on-surface tabular-nums mt-1">-{formatMoney(balance.fees / 100, billing.currency)}</p>
                  <p className="font-body text-label-sm text-on-surface-variant mt-1">{freeTier ? '5% applied on free tier' : 'No platform fee on your plan'}</p>
                </div>
                <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low/30 p-4">
                  <p className="font-label text-label-sm text-on-surface-variant">Refunds</p>
                  <p className="font-headline text-headline-sm text-on-surface tabular-nums mt-1">-{formatMoney(balance.refunded / 100, billing.currency)}</p>
                  <p className="font-body text-label-sm text-on-surface-variant mt-1">{balance.refundedCount} refunded order{balance.refundedCount === 1 ? '' : 's'}</p>
                </div>
                <div className="rounded-xl border border-primary/15 bg-primary-tint/20 p-4">
                  <p className="font-label text-label-sm text-on-primary-tint">Available balance</p>
                  <p className="font-headline text-headline-sm text-on-surface tabular-nums mt-1">{formatMoney(balance.available / 100, billing.currency)}</p>
                  <p className="font-body text-label-sm text-on-surface-variant mt-1">After fees and refunds</p>
                </div>
              </div>
            ) : (
              <div className="p-5 flex flex-col gap-4">
                <div className="rounded-xl border border-outline-variant/60 bg-surface-container-low/20 overflow-hidden">
                  <div className="px-4 py-3 flex items-center justify-between gap-3 font-body text-body-sm">
                    <span className="text-on-surface-variant">Gross sales</span>
                    <span className="font-title text-on-surface tabular-nums">{formatMoney(balance.gross / 100, billing.currency)}</span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-3 font-body text-body-sm border-t border-outline-variant/50">
                    <span className="text-on-surface-variant">Platform fee {freeTier ? '(5% free tier)' : '(0%)'}</span>
                    <span className="font-title text-on-surface tabular-nums">-{formatMoney(balance.fees / 100, billing.currency)}</span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-3 font-body text-body-sm border-t border-outline-variant/50">
                    <span className="text-on-surface-variant">Refunds deducted</span>
                    <span className="font-title text-on-surface tabular-nums">-{formatMoney(balance.refunded / 100, billing.currency)}</span>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between gap-3 font-body text-body-sm border-t border-outline-variant/50 bg-primary-tint/10">
                    <span className="font-title text-on-surface">Remaining balance</span>
                    <span className={`font-headline text-title-lg tabular-nums ${balance.available < 0 ? 'text-error' : 'text-on-surface'}`}>{formatMoney(balance.available / 100, billing.currency)}</span>
                  </div>
                </div>
                <p className="font-body text-label-sm text-on-surface-variant">{freeTier ? 'Free tier rule: a 5% platform fee is deducted from every successful payment. Refunded payments are deducted from the remaining balance.' : 'Pro plan: no 5% platform fee is deducted. Refunded payments are deducted from the remaining balance.'}</p>
              </div>
            )}
          </section>

          <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Order status filter">
              {FILTERS.map((f) => (
                <button key={f.key} type="button" onClick={() => setFilter(f.key)} className={`rounded-full px-4 py-2 font-label text-label-md tabular-nums ${filter === f.key ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface'}`}>
                  {f.label} ({counts[f.key] ?? 0})
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-80">
              <Search className="h-4 w-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search buyer, email, or product..." aria-label="Search orders" className="w-full rounded-full border border-outline-variant bg-surface-container-lowest pl-10 pr-4 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-0 outline-none" />
            </div>
          </section>

          <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container-low">
                    {['Order', 'Buyer', 'Product', 'Date', 'Amount', 'Status', 'Details'].map((h, i) => (
                      <th key={h} className={`py-3.5 px-gutter-md font-label text-label-sm text-on-surface-variant ${i === 6 ? 'text-right' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/60">
                  {rows.map((o) => (
                    <tr key={o.id} className="hover:bg-surface-container-low/50 transition-colors">
                      <td className="py-4 px-gutter-md font-mono text-label-md text-on-surface tabular-nums">{String(o.id).slice(-8)}</td>
                      <td className="py-4 px-gutter-md">
                        <div className="flex items-center gap-3">
                          <span className={`w-8 h-8 rounded-full font-label text-label-sm inline-flex items-center justify-center shrink-0 ${o.tint}`}>{o.initials}</span>
                          <div className="flex flex-col">
                            <span className="font-title text-title-md text-on-surface">{o.name}</span>
                            <span className="font-body text-body-sm text-on-surface-variant">{o.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-gutter-md font-body text-body-sm text-on-surface">{o.product}</td>
                      <td className="py-4 px-gutter-md font-body text-body-sm text-on-surface-variant tabular-nums">{o.date}</td>
                      <td className={`py-4 px-gutter-md font-title text-title-md tabular-nums ${o.status === 'refunded' ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>{o.amount}</td>
                      <td className="py-4 px-gutter-md">
                        <span className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 font-label text-label-sm ${statusPill(o.status)}`}>{statusLabel(o.status)}</span>
                      </td>
                      <td className="py-4 px-gutter-md text-right"><button type="button" onClick={() => setSelectedId(o.id)} className="inline-flex items-center gap-1 rounded-full border border-outline-variant px-3 py-1 font-label text-label-sm text-on-surface hover:bg-surface-container-low">View</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {loading ? <div className="p-gutter-xl text-center font-body text-body-md text-on-surface-variant">Loading orders...</div> : null}
            {error ? <div className="p-gutter-xl text-center font-body text-body-md text-error">{error}</div> : null}
            {!loading && !error && rows.length === 0 ? <div className="p-gutter-xl text-center font-body text-body-md text-on-surface-variant">No orders yet.</div> : null}
          </section>
        </main>
      </div>

      <OrderDetailDrawer
        order={selected}
        billing={billing}
        onClose={() => setSelectedId(null)}
        onResend={handleResend}
        onRefund={handleRefund}
        onUpdateStatus={(order, status) => updateStatus(order.id, status)}
      />
    </DashboardLayout>
  );
}



