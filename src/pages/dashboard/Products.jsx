import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Edit3,
  Package,
  Plus,
  Trash2,
  User,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

const PRODUCTS = [
  { id: 'PD-001', name: 'Executive CV Template Pack', type: 'Digital Product', price: '$29', status: 'Active', downloads: 142 },
  { id: 'PD-002', name: 'Hiring Manager Playbook', type: 'Digital Product', price: '$39', status: 'Active', downloads: 89 },
  { id: 'PD-003', name: '1:1 CV & LinkedIn Audit', type: 'Booking', price: '$95', status: 'Active', downloads: 34 },
  { id: 'PD-004', name: 'Career Switch Guide', type: 'Digital Product', price: '$19', status: 'Draft', downloads: 0 },
];

const statusColor = (s) =>
  s === 'Active'
    ? 'bg-emerald-50/50 text-emerald-600 border border-emerald-500/30'
    : 'bg-amber-50/50 text-amber-600 border border-amber-500/30';

export default function Products() {
  const { user } = useAuth();
  const navigate = useNavigate();
    const [selected, setSelected] = useState([]);

  const handleToggle = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleAdd = () => navigate('/dashboard/products/new');

  return (
    <div className="flex h-screen bg-surface-container-low">
      <aside className="min-w-80 w-80 bg-surface border-r border-outline-variant flex flex-col z-20">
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
            { label: 'Dashboard', href: '/dashboard', icon: <Package className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Products', href: '/dashboard/products', icon: <Package className="h-4 w-4" aria-hidden="true" />, active: true },
            { label: 'Bookings', href: '/dashboard/bookings', icon: <Package className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Orders', href: '/dashboard/orders', icon: <Package className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Customers', href: '/dashboard/customers', icon: <User className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Payments', href: '/dashboard/payments', icon: <Package className="h-4 w-4" aria-hidden="true" /> },
            { label: 'Settings', href: '/dashboard/settings', icon: <Package className="h-4 w-4" aria-hidden="true" /> },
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
                <input type="text" placeholder="Search products..." className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest pl-10 pr-4 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-1 focus:ring-primary outline-none" />
              </div>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <div className="h-9 w-9 rounded-full bg-primary-tint flex items-center justify-center text-on-primary font-label text-label-sm">
                {(user?.name || user?.handle || 'U').charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
          <div className="border-t border-outline-variant/60 px-gutter-md py-gutter-sm md:px-page-margin">
            <span className="font-label text-label-xs text-on-surface-variant uppercase tracking-wider">Products</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-gutter-md md:p-page-margin">
          <div className="flex items-center justify-between gap-gutter-lg mb-gutter-lg">
            <div className="flex flex-col gap-1">
              <h1 className="font-display text-display-md-mobile text-on-surface md:text-display-lg">Products</h1>
              <p className="font-body text-body-md text-on-surface-variant">Manage your digital products and coaching services.</p>
            </div>
            <button type="button" onClick={handleAdd} className="inline-flex items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary shadow-sm transition-colors hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add product</span>
            </button>
          </div>

          <div className="rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-sm overflow-x-auto">
            <table className="w-full min-w-[720px] text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant/60">
                  {[
                    { label: 'Select', width: 'w-12' },
                    { label: 'Product', width: '' },
                    { label: 'Type', width: 'w-48' },
                    { label: 'Price', width: 'w-32' },
                    { label: 'Status', width: 'w-32' },
                    { label: 'Downloads', width: 'w-32' },
                    { label: 'Actions', width: 'w-48' },
                  ].map((col) => (
                    <th key={col.label} className={`pb-gutter-sm font-label text-label-xs text-on-surface-variant uppercase tracking-wider ${col.width}`}>
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {PRODUCTS.map((p) => (
                  <tr key={p.id} className="group hover:bg-surface-container-low/50">
                    <td className="py-gutter-sm">
                      <input
                        type="checkbox"
                        checked={selected.includes(p.id)}
                        onChange={() => handleToggle(p.id)}
                        className="rounded border-outline-variant text-primary focus:ring-primary"
                      />
                    </td>
                    <td className="py-gutter-sm font-body text-body-sm text-on-surface">{p.name}</td>
                    <td className="py-gutter-sm font-body text-body-sm text-on-surface-variant">{p.type}</td>
                    <td className="py-gutter-sm font-mono text-mono-md text-on-surface">{p.price}</td>
                    <td className="py-gutter-sm">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-body text-body-xs ${statusColor(p.status)}`}>
                        {p.status === 'Active' ? <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" /> : <Eye className="h-2.5 w-2.5" aria-hidden="true" />}
                        {p.status}
                      </span>
                    </td>
                    <td className="py-gutter-sm font-mono text-mono-md text-on-surface">{p.downloads}</td>
                    <td className="py-gutter-sm flex items-center gap-gutter-sm">
                      <Link to={`/dashboard/products/${p.id}`} className="rounded-md p-gutter-xs text-on-surface-variant hover:bg-surface-container-low transition-colors" title="View">
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link to={`/dashboard/products/${p.id}/edit`} className="rounded-md p-gutter-xs text-on-surface-variant hover:bg-surface-container-low transition-colors" title="Edit">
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

          {selected.length > 0 && (
            <div className="mt-gutter-md flex items-center justify-between gap-gutter-md p-gutter-md rounded-lg border border-outline-variant bg-error-container/50 text-on-error-container">
              <span className="font-body text-body-sm">{selected.length} item(s) selected</span>
              <div className="flex gap-gutter-sm">
                <button type="button" className="flex items-center gap-gutter-sm rounded-md border border-error px-gutter-sm py-2 font-label text-label-sm text-error hover:bg-error-container/50 transition-colors">
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete selected</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}