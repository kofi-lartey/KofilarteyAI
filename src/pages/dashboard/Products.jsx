import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit3, Eye, Package, Plus, Trash2, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { listMyProducts, deleteProduct } from '../../lib/productsApi';

const statusColor = (s) =>
  s === 'active'
    ? 'bg-emerald-50/50 text-emerald-600 border border-emerald-500/30'
    : 'bg-amber-50/50 text-amber-600 border border-amber-500/30';

export default function Products() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    const r = await listMyProducts();
    if (!r.ok) setError(r.error || 'Failed to load products.');
    setItems(r.items || r.data?.items || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const onDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    const r = await deleteProduct(id);
    if (!r.ok) { setError(r.error || 'Failed to delete product.'); return; }
    setItems((prev) => prev.filter((p) => p._id !== id));
  };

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
            <Link key={item.label} to={item.href} className={`flex items-center gap-gutter-sm rounded-lg px-gutter-md py-gutter-sm font-label transition-colors ${item.active ? 'bg-primary/10 text-primary border border-primary/20' : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'}`}>
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex flex-col flex-1 min-w-0">
        <header className="sticky top-0 z-10 border-b border-outline-variant bg-surface/90 backdrop-blur-md">
          <div className="flex items-center justify-between px-gutter-md py-gutter-sm md:px-page-margin md:py-gutter-md">
            <div className="flex items-center gap-gutter-md flex-1 max-w-[600px]"><div className="relative flex-1"><input type="text" placeholder="Search products..." className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest pl-4 pr-4 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-1 focus:ring-primary outline-none" /></div></div>
            <div className="h-9 w-9 rounded-full bg-primary-tint flex items-center justify-center text-on-primary font-label text-label-sm">{(user?.name || user?.handle || 'U').charAt(0).toUpperCase()}</div>
          </div>
          <div className="border-t border-outline-variant/60 px-gutter-md py-gutter-sm md:px-page-margin"><span className="font-label text-label-xs text-on-surface-variant uppercase tracking-wider">Products</span></div>
        </header>
        <main className="flex-1 overflow-y-auto p-gutter-md md:p-page-margin">
          <div className="flex items-center justify-between gap-gutter-lg mb-gutter-lg">
            <div className="flex flex-col gap-1">
              <h1 className="font-display text-display-md-mobile text-on-surface md:text-display-lg">Products</h1>
              <p className="font-body text-body-md text-on-surface-variant">Manage your digital products and coaching services.</p>
            </div>
            <button type="button" onClick={() => navigate('/dashboard/products/new')} className="inline-flex items-center justify-center gap-gutter-sm rounded-lg bg-primary px-gutter-lg py-3 font-label text-label-lg text-on-primary shadow-sm transition-colors hover:bg-primary-container">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add product</span>
            </button>
          </div>
          <div className="rounded-lg border border-outline-variant bg-surface p-gutter-lg shadow-sm overflow-x-auto">
            <table className="w-full min-w-[720px] text-left border-collapse">
              <thead><tr className="border-b border-outline-variant/60">{['Product','Type','Price','Status','Downloads','Actions'].map((h)=>(<th key={h} className="pb-gutter-sm font-label text-label-xs text-on-surface-variant uppercase tracking-wider">{h}</th>))}</tr></thead>
              <tbody className="divide-y divide-outline-variant/60">
                {items.map((p) => (
                  <tr key={p._id} className="group hover:bg-surface-container-low/50">
                    <td className="py-gutter-sm font-body text-body-sm text-on-surface">{p.title}</td>
                    <td className="py-gutter-sm font-body text-body-sm text-on-surface-variant">{p.type}</td>
                    <td className="py-gutter-sm font-mono text-mono-md text-on-surface">GHS{(Number(p.price||0)/100).toFixed(2)}</td>
                    <td className="py-gutter-sm"><span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-body text-body-xs ${statusColor(p.status || (p.isActive ? 'active' : 'draft'))}`}>{p.status || (p.isActive ? 'active' : 'draft')}</span></td>
                    <td className="py-gutter-sm font-mono text-mono-md text-on-surface">-</td>
                    <td className="py-gutter-sm flex items-center gap-gutter-sm">
                      <Link to={`/dashboard/products/${p._id}/edit`} className="rounded-md p-gutter-xs text-on-surface-variant hover:bg-surface-container-low transition-colors" title="Edit"><Edit3 className="h-4 w-4" aria-hidden="true" /></Link>
                      <button type="button" onClick={() => onDelete(p._id)} className="rounded-md p-gutter-xs text-error hover:bg-error-container/20 transition-colors" title="Delete"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading ? <p className="p-4 font-body text-body-sm text-on-surface-variant">Loading products...</p> : null}
            {error ? <p className="p-4 font-body text-body-sm text-error">{error}</p> : null}
            {!loading && !error && items.length === 0 ? <p className="p-4 font-body text-body-sm text-on-surface-variant">No products yet. <button type="button" onClick={() => navigate('/dashboard/products/new')} className="text-primary underline">Create one</button>.</p> : null}
          </div>
        </main>
      </div>
    </div>
  );
}
