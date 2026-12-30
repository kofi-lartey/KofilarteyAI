import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Banknote, CreditCard, Link2, ShieldCheck, Wallet } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

export default function Payments() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [connected, setConnected] = useState(true);

  return (
    <div className="flex min-h-screen lg:h-screen lg:overflow-hidden bg-surface-container-low flex-col lg:flex-row">
      <aside className="w-full lg:min-w-80 lg:w-80 bg-surface border-b lg:border-b-0 lg:border-r border-outline-variant flex flex-col z-20">
        <div className="flex items-center justify-between px-gutter-md py-gutter-lg shrink-0">
          <Link to="/" className="flex items-center gap-gutter-sm">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary text-on-primary shadow-sm">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="4" width="7" height="16" rx="2" fill="currentColor" />
                <path d="M13 11.5L19.5 4.5C20.1 3.9 21 4.3 21 5.1V18.9C21 19.7 20.1 20.1 19.5 19.5L13 12.5C12.7 12.2 12.7 11.8 13 11.5Z" fill="#DDD6FE" />
              </svg>
            </span>
            <span className="font-headline text-headline-sm text-on-surface">kofiLartey</span>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto px-gutter-sm py-gutter-md space-y-gutter-xs">
          {[
            { label: 'Dashboard', href: '/dashboard', icon: <Wallet className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Products', href: '/dashboard/products', icon: <Wallet className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Bookings', href: '/dashboard/bookings', icon: <Wallet className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Orders', href: '/dashboard/orders', icon: <Wallet className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Customers', href: '/dashboard/customers', icon: <Wallet className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Payments', href: '/dashboard/payments', icon: <Wallet className="h-4 w-4" aria-hidden="true" />, active: true },
            { label: 'Settings', href: '/dashboard/settings', icon: <Wallet className="h-4 w-4" aria-hidden="true" /> },
          ].map((item) => (
            <Link
              key={item.label}
              to={item.href}
              className={`flex items-center gap-gutter-sm rounded-lg px-gutter-md py-gutter-sm font-label transition-colors ${
                item.active ? 'bg-primary/10 text-primary border border-primary/20' : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="shrink-0 p-gutter-lg border-t border-outline-variant">
          <button type="button" className="flex w-full items-center gap-gutter-sm rounded-lg border border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm text-sm font-label text-on-surface transition-colors hover:bg-surface-container-low">
            <span className="h-4 w-4" aria-hidden="true" /> Sign out
          </button>
        </div>
      </aside>
      <div className="flex flex-col flex-1 min-w-0">
        <header className="sticky top-0 z-10 border-b border-outline-variant bg-surface/90 backdrop-blur-md">
          <div className="flex items-center justify-between px-gutter-md py-gutter-sm md:px-page-margin md:py-gutter-md">
            <div className="flex items-center gap-gutter-md flex-1 max-w-[600px]">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant" aria-hidden="true" />
                <input type="text" placeholder="Search transactions..." className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest pl-10 pr-4 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-1 focus:ring-primary outline-none" />
              </div>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <div className="h-9 w-9 rounded-full bg-primary-tint flex items-center justify-center text-on-primary font-label text-label-sm">
                {(user?.name || user?.handle || 'U').charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
          <div className="border-t border-outline-variant/60 px-gutter-md py-gutter-sm md:px-page-margin">
            <span className="font-label text-label-xs text-on-surface-variant uppercase tracking-wider">Payments</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 md:p-page-margin">
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-display text-display-md-mobile text-on-surface md:text-display-lg">Connect Payments</h1>
              <p className="font-body text-body-md text-on-surface-variant">Accept cards, bank transfers, and mobile money from buyers.</p>
            </div>

            <div className="rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-sm">
              <div className="flex items-center justify-between gap-gutter-md mb-gutter-lg">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface-variant">Payment provider</span>
                  <span className="font-body text-body-md text-on-surface">Paystack</span>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-label text-label-sm ${connected ? 'bg-emerald-50/50 text-emerald-600 border border-emerald-500/30' : 'bg-error-container/50 text-error border border-error/30'}`}>
                  {connected ? 'Connected' : 'Disconnected'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
                <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg">
                  <div className="flex items-center gap-gutter-sm mb-gutter-md">
                    <div className="h-10 w-10 rounded-full bg-primary-tint text-primary inline-flex items-center justify-center">
                      <Banknote className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-label text-label-md text-on-surface-variant">Total earnings</span>
                  </div>
                  <p className="font-display text-display-md text-on-surface">$1,240.00</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-gutter-sm">This month</p>
                </div>
                <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg">
                  <div className="flex items-center gap-gutter-sm mb-gutter-md">
                    <div className="h-10 w-10 rounded-full bg-coral-tint text-on-coral-tint inline-flex items-center justify-center">
                      <CreditCard className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-label text-label-md text-on-surface-variant">Pending payouts</span>
                  </div>
                  <p className="font-display text-display-md text-on-surface">$420.00</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-gutter-sm">Settles in T+2</p>
                </div>
                <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg">
                  <div className="flex items-center gap-gutter-sm mb-gutter-md">
                    <div className="h-10 w-10 rounded-full bg-primary-tint text-primary inline-flex items-center justify-center">
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-label text-label-md text-on-surface-variant">Platform fee</span>
                  </div>
                  <p className="font-display text-display-md text-on-surface">5.0%</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-gutter-sm">Starter plan</p>
                </div>
              </div>

              <div className="mt-gutter-lg flex flex-col gap-gutter-sm">
                {connected ? (
                  <button type="button" className="inline-flex items-center justify-center gap-gutter-sm rounded-lg border border-error bg-surface-container-lowest px-gutter-lg py-3 font-label text-label-lg text-error transition-colors hover:bg-error-container/50">
                    <Banknote className="h-4 w-4" aria-hidden="true" />
                    <span>Disconnect Paystack</span>
                  </button>
                ) : (
                  <button type="button" onClick={() => setConnected(true)} className="inline-flex items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary shadow-sm transition-colors hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                    <Link2 className="h-4 w-4" aria-hidden="true" />
                    <span>Connect Paystack</span>
                  </button>
                )}
                <a href="/dashboard/settings" className="text-sm font-label text-primary underline underline-offset-4 hover:text-primary-container">View payout schedule</a>
              </div>
            </div>

            <div className="mt-gutter-lg rounded-2xl border border-outline-variant bg-surface p-4 sm:p-gutter-lg shadow-sm">
              <div className="flex items-center justify-between gap-gutter-md mb-gutter-md">
                <h2 className="font-title text-title-lg text-on-surface">Recent payouts</h2>
                <a href="#" className="font-label text-label-sm text-primary underline underline-offset-4">View all</a>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant/60">
                      {['Date', 'Amount', 'Status', 'Method'].map((h) => (
                        <th key={h} className="pb-gutter-sm font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/60">
                    {[
                      { date: 'Oct 28', amount: '$420.00', status: 'Paid', method: 'Bank transfer' },
                      { date: 'Oct 21', amount: '$290.00', status: 'Paid', method: 'Bank transfer' },
                      { date: 'Oct 14', amount: '$530.00', status: 'Pending', method: 'Bank transfer' },
                    ].map((p) => (
                      <tr key={p.date} className="group hover:bg-surface-container-low/50">
                        <td className="py-gutter-sm font-mono text-mono-md text-on-surface">{p.date}</td>
                        <td className="py-gutter-sm font-mono text-mono-md text-on-surface">{p.amount}</td>
                        <td className="py-gutter-sm">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-body text-body-xs ${p.status === 'Paid' ? 'bg-emerald-50/50 text-emerald-600 border border-emerald-500/30' : 'bg-amber-50/50 text-amber-600 border border-amber-500/30'}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="py-gutter-sm font-body text-body-sm text-on-surface-variant">{p.method}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}