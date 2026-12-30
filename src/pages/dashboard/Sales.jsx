import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Landmark, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import OrderDetailDrawer from '../../components/dashboard/OrderDetailDrawer';
import { formatMoney, isPayoutReady, loadBilling, nextPayoutLabel, payoutStatusMeta } from '../../settings/billingStore';

const INITIAL_ORDERS = [
  { id: '#KL-1084', initials: 'AO', tint: 'bg-primary-tint text-on-primary-tint', name: 'Amara Okafor', email: 'amara.okafor@gmail.com', product: 'Executive CV Template Pack', date: '27 Dec 2026', amount: '£29.00', net: '£28.26', status: 'paid', fulfillment: 'digital', resent: false },
  { id: '#KL-1083', initials: 'DM', tint: 'bg-surface-container text-on-surface', name: 'Daniel Mensah', email: 'd.mensah@outlook.com', product: '1:1 Coaching Call (45 min)', date: '26 Dec 2026', amount: '£60.00', net: '£58.20', status: 'paid', fulfillment: 'service', resent: false },
  { id: '#KL-1082', initials: 'SP', tint: 'bg-coral-tint text-on-coral-tint', name: 'Sophie Patel', email: 'sophie.patel@yahoo.co.uk', product: 'Hiring Manager Playbook', date: '25 Dec 2026', amount: '£39.00', net: '£37.83', status: 'paid', fulfillment: 'digital', resent: false },
  { id: '#KL-1081', initials: 'CN', tint: 'bg-surface-container text-on-surface', name: 'Chidi Nwosu', email: 'chidi.nwosu@gmail.com', product: 'Career Hoodie (M, Black)', date: '24 Dec 2026', amount: '£45.00', net: '£43.65', status: 'paid', fulfillment: 'physical', deliveryStatus: 'processing', resent: false },
  { id: '#KL-1080', initials: 'HC', tint: 'bg-primary-tint text-on-primary-tint', name: 'Hannah Clarke', email: 'hannah.c@icloud.com', product: 'Hiring Manager Playbook', date: '23 Dec 2026', amount: '£39.00', net: '£37.83', status: 'paid', fulfillment: 'digital', resent: false },
  { id: '#KL-1079', initials: 'MR', tint: 'bg-coral-tint text-on-coral-tint', name: 'Marcus Reed', email: 'marcus.reed@proton.me', product: 'Career Hoodie (L, Sand)', date: '21 Dec 2026', amount: '£45.00', net: '£43.65', status: 'shipped', fulfillment: 'physical', deliveryStatus: 'shipped', resent: false },
];

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'paid', label: 'Paid' },
  { key: 'pending', label: 'Pending' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'refunded', label: 'Refunded' },
];

function statusPill(status) {
  if (status === 'paid' || status === 'delivered') return 'bg-primary-tint text-on-primary-tint';
  if (status === 'pending' || status === 'processing') return 'bg-surface-container text-on-surface-variant';
  if (status === 'shipped') return 'bg-violet-100 text-violet-700';
  return 'bg-coral-tint text-on-coral-tint';
}
function statusLabel(status) {
  return ({ paid: 'Paid', pending: 'Pending', shipped: 'Shipped', delivered: 'Delivered', refunded: 'Refunded', processing: 'Processing' })[status] || status;
}

export default function Sales() {
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [billing, setBilling] = useState(() => loadBilling());

  useEffect(() => {
    const sync = () => setBilling(loadBilling());
    window.addEventListener('storage', sync);
    window.addEventListener('kl:billing-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('kl:billing-updated', sync);
    };
  }, []);

  const counts = useMemo(() => ({
    all: orders.length,
    paid: orders.filter((o) => o.status === 'paid').length,
    pending: orders.filter((o) => o.status === 'pending').length,
    shipped: orders.filter((o) => o.status === 'shipped').length,
    delivered: orders.filter((o) => o.status === 'delivered').length,
    refunded: orders.filter((o) => o.status === 'refunded').length,
  }), [orders]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      const statusOk = filter === 'all' || o.status === filter;
      const hay = `${o.id} ${o.name} ${o.email} ${o.product}`.toLowerCase();
      return statusOk && (!q || hay.includes(q));
    });
  }, [filter, query, orders]);

  const selected = orders.find((o) => o.id === selectedId) || null;

  const updateOrder = (id, patch) => setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  const updateStatus = (id, status) => setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status, deliveryStatus: (status === 'shipped' || status === 'delivered' || status === 'processing') ? status : o.deliveryStatus } : o)));

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col min-w-0 bg-surface-container-low/40">
        <header className="border-b border-outline-variant/60 bg-surface/85 backdrop-blur-md px-4 sm:px-6 lg:px-gutter-xl py-4 sm:min-h-[5rem] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <h1 className="font-headline text-headline-md text-on-surface">Sales</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint/70 text-on-primary-tint px-3 py-1 font-label text-label-sm tabular-nums">84 orders · {formatMoney(2840, billing.currency)} gross</span>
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
              <span className="font-label text-label-md text-on-surface-variant">Gross revenue (30d)</span>
              <div className="flex items-baseline gap-2"><span className="font-headline text-headline-lg text-on-surface tabular-nums">{formatMoney(2840, billing.currency)}</span><span className="rounded-full bg-primary-tint text-on-primary-tint px-2 py-0.5 font-label text-label-sm tabular-nums">+18.4%</span></div>
            </div>
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-5 flex flex-col gap-1.5 min-w-0">
              <span className="font-label text-label-md text-on-surface-variant">Net payouts</span>
              {isPayoutReady(billing) ? (
                <div className="flex items-baseline gap-2"><span className="font-headline text-headline-lg text-on-surface tabular-nums">{formatMoney(2712.4, billing.currency)}</span><span className="font-body text-label-sm text-on-surface-variant">Next: {nextPayoutLabel(billing)}</span></div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="flex items-baseline gap-2"><span className="font-headline text-headline-sm text-on-surface">Payouts not set up</span></div>
                  <p className="font-body text-body-sm text-on-surface-variant">Connect a payout account to receive funds from Sales.</p>
                  <Link to="/dashboard/settings/billing?from=sales" className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary text-on-primary px-3 py-1.5 font-label text-label-sm hover:bg-primary-container">Set up payouts</Link>
                </div>
              )}
              {billing.payout?.accountLabel ? <p className="font-body text-label-sm text-on-surface-variant mt-1">Paystack · {billing.payout.accountLabel}</p> : null}
            </div>
            <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-5 flex flex-col gap-1.5 min-w-0">
              <span className="font-label text-label-md text-on-surface-variant">Average order value</span>
              <div className="flex items-baseline gap-2"><span className="font-headline text-headline-lg text-on-surface tabular-nums">{formatMoney(33.81, billing.currency)}</span><span className="font-body text-label-sm text-on-surface-variant tabular-nums">84 paid orders</span></div>
            </div>
          </section>

          <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Order status filter">
              {FILTERS.map((f) => (
                <button key={f.key} type="button" onClick={() => setFilter(f.key)} className={`rounded-full px-4 py-2 font-label text-label-md tabular-nums ${filter === f.key ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface'}`}>
                  {f.label} ({counts[f.key]})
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
                      <td className="py-4 px-gutter-md font-mono text-label-md text-on-surface tabular-nums">{o.id}</td>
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
                        <div className="flex flex-col gap-1">
                          <span className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 font-label text-label-sm ${statusPill(o.status)}`}>{statusLabel(o.status)}</span>
                          {o.fulfillment === 'physical' ? <span className="font-body text-[11px] text-on-surface-variant">Physical order</span> : null}
                        </div>
                      </td>
                      <td className="py-4 px-gutter-md text-right"><button type="button" onClick={() => setSelectedId(o.id)} className="inline-flex items-center gap-1 rounded-full border border-outline-variant px-3 py-1 font-label text-label-sm text-on-surface hover:bg-surface-container-low">View</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.length === 0 ? <div className="p-gutter-xl text-center font-body text-body-md text-on-surface-variant">No orders match your current filter or search.</div> : null}
          </section>
        </main>
      </div>

      <OrderDetailDrawer
        order={selected}
        billing={billing}
        onClose={() => setSelectedId(null)}
        onResend={(order) => updateOrder(order.id, { resent: true })}
        onRefund={(order) => updateOrder(order.id, { status: 'refunded' })}
        onUpdateStatus={(order, status) => updateStatus(order.id, status)}
      />
    </DashboardLayout>
  );
}
