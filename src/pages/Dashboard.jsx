import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarDays, Clock3, ExternalLink, Eye, MousePointerClick, PlusCircle, Sparkles, TrendingUp, Video, Wallet } from 'lucide-react';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import { apiRequest } from '../lib/api';
import { getMyStore } from '../lib/profileApi';

const ZERO = { subtitle: 'No data yet.', revenue: 'GHS0', revenueBadge: '0%', revenueSub: '0 orders', views: '0', viewsBadge: '0%', clicks: '0', clicksBadge: '0% CTR', bookings: '0', bookingsBadge: 'GHS0', peak: 'No data yet' };

function KpiCard({ label, value, badge, sub, icon: Icon, iconClass }) {
  return (
    <div className="group relative overflow-hidden rounded-[22px] bg-white border border-outline-variant/60 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-18px_rgba(15,23,42,0.18)] p-5 flex flex-col gap-3 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-[12px] tracking-[0.01em] text-on-surface-variant">{label}</span>
        <span className={`w-10 h-10 rounded-2xl inline-flex items-center justify-center shrink-0 ring-1 ring-inset ring-black/[0.03] ${iconClass}`}><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
      </div>
      <div className="flex flex-col gap-1.5 min-w-0">
        <span className="font-headline text-[1.9rem] leading-none tracking-tight text-on-surface tabular-nums">{value}</span>
        <span className="inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1 font-label text-[11px] tabular-nums ring-1 ring-emerald-600/10"><TrendingUp className="h-3 w-3" aria-hidden="true" />{badge}</span>
      </div>
      <p className="font-body text-[12px] text-on-surface-variant tabular-nums pt-3 border-t border-outline-variant/50">{sub}</p>
    </div>
  );
}

export default function Dashboard() {
  const [range, setRange] = useState('30d');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [products, setProducts] = useState([]);
  const [storeHandle, setStoreHandle] = useState('');

  useEffect(() => {
    let on = true;
    (async () => {
      setLoading(true); setError('');
      const [o, b, p, s] = await Promise.all([
        apiRequest('/orders/store/mine'),
        apiRequest('/bookings/store/mine'),
        apiRequest('/products/mine'),
        getMyStore(),
      ]);
      if (!on) return;
      if (s.ok) setStoreHandle(s.handle || '');
      const errs = [o,b,p,s].filter(r => !r.ok).map(r => r.error).filter(Boolean);
      if (errs.length) setError(errs[0]);
      setOrders(o.items || []);
      setBookings(b.items || []);
      setProducts(p.items || []);
      setLoading(false);
    })();
    return () => { on = false; };
  }, []);

const revenue = orders.reduce((s, o) => s + Number(o.total || 0), 0) + bookings.reduce((s, b) => s + Number(b.price || 0), 0);
  const storeUrl = storeHandle ? `${window.location.origin}/store/${storeHandle}` : '';
  const d = { ...ZERO, revenue: `GHS${(revenue/100).toFixed(2)}`, revenueSub: `${orders.length + bookings.length} sales`, bookings: String(bookings.length), bookingsBadge: `${bookings.length}` , subtitle: loading ? 'Loading your store data...' : (error ? `Could not load data: ${error}` : `You have ${orders.length} orders and ${bookings.length} bookings.`) };

  return (
    <DashboardLayout title="Home">
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:p-gutter-xl flex flex-col gap-5 lg:gap-6 w-full max-w-[1400px] mx-auto">
          <section className="relative overflow-hidden rounded-[28px] border border-outline-variant/60 bg-white/90 p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_18px_40px_-24px_rgba(15,23,42,0.2)]">
            <div className="relative flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
              <div className="flex flex-col gap-3 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="font-body text-[12px] uppercase tracking-[0.14em] text-on-surface-variant/80">Creator workspace</p>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 font-label text-[11px] ring-1 ring-emerald-600/10"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Store live</span>
                </div>
                <div>
                  <h2 className="font-headline text-[1.8rem] sm:text-[2.1rem] leading-tight tracking-tight text-on-surface">Welcome back</h2>
                  <p className="mt-2 font-body text-body-sm sm:text-[15px] text-on-surface-variant max-w-2xl leading-relaxed">{d.subtitle}</p>
                </div>
                <div role="group" aria-label="Timeframe" className="inline-flex items-center self-start rounded-2xl bg-surface-container-low/80 p-1 border border-outline-variant/50 shadow-inner">
                  {['7d', '30d', '90d'].map((r) => (
                    <button key={r} type="button" onClick={() => setRange(r)} className={`rounded-xl px-4 py-2 font-label text-[12px] transition-all ${range === r ? 'bg-white text-on-surface shadow-sm ring-1 ring-black/[0.04]' : 'text-on-surface-variant hover:text-on-surface'}`}>{r.toUpperCase()}</button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
{storeUrl ? <Link to={storeUrl} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-outline-variant/80 bg-white text-on-surface px-4 py-3 font-label text-label-md hover:bg-surface-container-low hover:border-primary/20 transition-all shadow-sm">
                  <ExternalLink className="h-4 w-4 text-on-surface-variant" aria-hidden="true" /><span>View store</span>
                </Link> : <span className="inline-flex items-center justify-center gap-2 rounded-2xl border border-outline-variant/80 bg-white text-on-surface-variant px-4 py-3 font-label text-label-md shadow-sm">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" /><span>View store</span>
                </span>}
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
            <KpiCard label="Total revenue" value={d.revenue} badge={d.revenueBadge} sub={d.revenueSub} icon={Wallet} iconClass="bg-violet-100 text-violet-700" />
            <KpiCard label="Products" value={String(products.length)} badge={`${products.length}`} sub="Products in your store" icon={Eye} iconClass="bg-sky-100 text-sky-700" />
            <KpiCard label="Orders" value={String(orders.length)} badge={`${orders.length}`} sub="Orders received" icon={MousePointerClick} iconClass="bg-amber-100 text-amber-700" />
            <KpiCard label="Bookings" value={d.bookings} badge={d.bookingsBadge} sub="Booking requests" icon={Video} iconClass="bg-rose-100 text-rose-700" />
          </section>

          <section className="rounded-[24px] bg-white border border-outline-variant/60 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_28px_-18px_rgba(15,23,42,0.16)] p-5 sm:p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-[1.15rem] text-on-surface tracking-tight">Recent orders</h2>
                <p className="font-body text-[12px] text-on-surface-variant mt-1">Latest purchases from your storefront</p>
              </div>
              <Link to="/dashboard/sales/orders" className="inline-flex items-center gap-1 font-label text-[12px] text-primary hover:text-primary-container">View all sales <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
            </div>
            {error ? <p className="font-body text-body-sm text-error">{error}</p> : null}
            <div className="divide-y divide-outline-variant/50">
              {orders.slice(0, 5).map((o) => (
                <Link key={o._id} to="/dashboard/sales/orders" className="group py-4 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-surface-container-low/40 sm:-mx-2 sm:px-3 rounded-2xl transition-colors">
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="w-10 h-10 rounded-2xl font-label text-[12px] inline-flex items-center justify-center shrink-0 ring-1 ring-black/[0.03] bg-primary-tint text-on-primary-tint">{String(o.storeHandle || 'S').slice(0,2).toUpperCase()}</span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-title text-[14px] text-on-surface truncate group-hover:text-primary transition-colors">{o.items?.[0]?.title || 'Order'}</span>
                      <span className="font-body text-[12px] text-on-surface-variant truncate mt-0.5">{new Date(o.createdAt).toLocaleDateString()}  ·  {o.status}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-14 sm:pl-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-1 font-label text-[11px] ring-1 ring-emerald-600/10"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />{o.status}</span>
                    <span className="font-title text-[15px] text-on-surface tabular-nums">GHS{(Number(o.total || 0)/100).toFixed(2)}</span>
                    <ArrowUpRight className="h-4 w-4 text-outline group-hover:text-primary transition-colors hidden sm:block" aria-hidden="true" />
                  </div>
                </Link>
              ))}
              {!loading && orders.length === 0 && !error ? <p className="font-body text-body-sm text-on-surface-variant py-4">No orders yet.</p> : null}
              {loading ? <p className="font-body text-body-sm text-on-surface-variant py-4">Loading...</p> : null}
            </div>
          </section>
        </main>
      </div>
    </DashboardLayout>
  );
}
