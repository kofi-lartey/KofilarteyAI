import { useNavigate } from 'react-router-dom';
import { ArrowRight, Edit3, Mail, Phone, Trash2, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

const CUSTOMERS = [
  { id: 'CU-001', name: 'Sarah Chen', email: 'sarah@example.com', phone: '+1 (555) 014-228', orders: 3, spent: '$163.00', joined: 'Oct 20' },
  { id: 'CU-002', name: 'Marcus Wright', email: 'marcus@example.com', phone: '+1 (555) 019-874', orders: 2, spent: '$130.00', joined: 'Oct 18' },
  { id: 'CU-003', name: 'Priya Sharma', email: 'priya@example.com', phone: '+1 (555) 011-452', orders: 1, spent: '$39.00', joined: 'Oct 15' },
  { id: 'CU-004', name: 'David Okoro', email: 'david@example.com', phone: '+1 (555) 017-331', orders: 4, spent: '$258.00', joined: 'Oct 10' },
];

export default function Customers() {
  const { user } = useAuth();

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
            { label: 'Dashboard', href: '/dashboard', icon: <User className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Products', href: '/dashboard/products', icon: <User className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Bookings', href: '/dashboard/bookings', icon: <User className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Orders', href: '/dashboard/orders', icon: <User className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Customers', href: '/dashboard/customers', icon: <User className="h-4 w-4" aria-hidden="true" />, active: true },
            { label: 'Payments', href: '/dashboard/payments', icon: <User className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Settings', href: '/dashboard/settings', icon: <User className="h-4 w-4" aria-hidden="true" /> },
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
                <input type="text" placeholder="Search customers..." className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest pl-10 pr-4 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-1 focus:ring-primary outline-none" />
              </div>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <div className="h-9 w-9 rounded-full bg-primary-tint flex items-center justify-center text-on-primary font-label text-label-sm">
                {(user?.name || user?.handle || 'U').charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
          <div className="border-t border-outline-variant/60 px-gutter-md py-gutter-sm md:px-page-margin">
            <span className="font-label text-label-xs text-on-surface-variant uppercase tracking-wider">Customers</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 md:p-page-margin">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-gutter-lg">
            <div className="flex flex-col gap-1">
              <h1 className="font-display text-display-md-mobile text-on-surface md:text-display-lg">Customers</h1>
              <p className="font-body text-body-md text-on-surface-variant">Manage your client directory and contact details.</p>
            </div>
          </div>

          <div className="rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-sm overflow-x-auto">
            <table className="w-full min-w-[720px] text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/60">
                  {['Customer', 'Email', 'Phone', 'Orders', 'Spent', 'Joined', 'Actions'].map((h) => (
                    <th key={h} className="pb-gutter-sm font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {CUSTOMERS.map((c) => (
                  <tr key={c.id} className="group hover:bg-surface-container-low/50">
                    <td className="py-gutter-sm font-body text-body-sm text-on-surface">{c.name}</td>
                    <td className="py-gutter-sm font-mono text-mono-md text-on-surface-variant">{c.email}</td>
                    <td className="py-gutter-sm font-mono text-mono-md text-on-surface-variant">{c.phone}</td>
                    <td className="py-gutter-sm font-mono text-mono-md text-on-surface">{c.orders}</td>
                    <td className="py-gutter-sm font-mono text-mono-md text-on-surface">{c.spent}</td>
                    <td className="py-gutter-sm font-mono text-mono-md text-on-surface-variant">{c.joined}</td>
                    <td className="py-gutter-sm flex items-center gap-gutter-sm">
                      <Link to={`/dashboard/customers/${c.id}`} className="rounded-md p-gutter-xs text-on-surface-variant hover:bg-surface-container-low transition-colors" title="View">
                        <User className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link to={`/dashboard/customers/${c.id}/edit`} className="rounded-md p-gutter-xs text-on-surface-variant hover:bg-surface-container-low transition-colors" title="Edit">
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <button type="button" className="rounded-md p-gutter-xs text-error hover:bg-error-container/20 transition-colors" title="Delete">
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}