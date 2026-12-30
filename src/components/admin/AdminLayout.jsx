import { useCallback, useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BrandMark } from '../onboarding/BrandMark';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { key: 'dashboard', label: 'Dashboard', href: '/admin/dashboard', icon: 'LayoutDashboard' },
      { key: 'analytics', label: 'Analytics', href: '/admin/analytics', icon: 'BarChart3' },
    ],
  },
  {
    label: 'Store',
    items: [
      { key: 'products', label: 'Products', href: '/admin/products', icon: 'Package' },
      { key: 'orders', label: 'Orders', href: '/admin/orders', icon: 'ShoppingCart' },
      { key: 'customers', label: 'Customers', href: '/admin/customers', icon: 'Users' },
    ],
  },
  {
    label: 'Settings',
    items: [
      { key: 'settings', label: 'Settings', href: '/admin/settings', icon: 'Settings' },
      { key: 'billing', label: 'Billing', href: '/admin/billing', icon: 'CreditCard' },
    ],
  },
];

function IconMap({ name }) {
  const icons = {
    LayoutDashboard: () => <svg className="h-4 w-4" aria-hidden="true"><path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    BarChart3: () => <svg className="h-4 w-4" aria-hidden="true"><line x1="12" y1="20" x2="12" y2="10" stroke="currentColor" strokeWidth="2"/><line x1="18" y1="20" x2="18" y2="4" stroke="currentColor" strokeWidth="2"/><line x1="22" y1="20" x2="22" y2="14" stroke="currentColor" strokeWidth="2"/><line x1="16" y1="20" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/><line x1="8" y1="20" x2="8" y2="16" stroke="currentColor" strokeWidth="2"/></svg>,
    Package: () => <svg className="h-4 w-4" aria-hidden="true"><path d="M16 5V1l-6-1.273M6 15.273L19 18v-1.273M13 3l6 2M6 8L3 9.725M3 14l3.5 1.786M5 20l4-2M4 5l3 .375" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    ShoppingCart: () => <svg className="h-4 w-4" aria-hidden="true"><circle cx="8" cy="21" r="1" stroke="currentColor" strokeWidth="2"/><circle cx="19" cy="21" r="1" stroke="currentColor" strokeWidth="2"/><path d="M2.05 2.05h2l1.66 1.66h3.11l1.66-1.66h3.49l1.66 1.66h2l1.66-1.66L15.55 11l-1.66 1.66H9.89l-1.66-1.66L3.39 11z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 11h20l-1.05 1.05L19 14l-2.37-2.37-0.64-0.64L14.48 11H6.52L4.94 11z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    Users: () => <svg className="h-4 w-4" aria-hidden="true"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    Settings: () => <svg className="h-4 w-4" aria-hidden="true"><path d="M12.22 9.22a4.44 4.44 0 11-7.78 0 4.44 4.44 0 017.78 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M18.48 5.14a6 6 0 01-3.42 0 6 6 0 00-3.42 0M12.22 16.22a4.44 4.44 0 11-7.78 0 4.44 4.44 0 017.78 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M18.48 20.36a6 6 0 01-3.42 0 6 6 0 00-3.42 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M20.54 15.34a4.44 4.44 0 01-7.78 0 4.44 4.44 0 00-7.78 0M12.45 7.32a6 6 0 01-3.17 0 6 6 0 00-3.17 0M8.14 19.16a6 6 0 01-3.17 0 6 6 0 00-3.17 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
    CreditCard: () => <svg className="h-4 w-4" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/><line x1="1" y1="10" x2="23" y2="10" stroke="currentColor" strokeWidth="2"/></svg>,
  };
  const Comp = icons[name] || icons.LayoutDashboard;
  return <Comp />;
}

export default function AdminLayout({ children }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('kl_admin_collapsed') === 'true');
  const location = useLocation();

  useEffect(() => {
    localStorage.setItem('kl_admin_collapsed', String(collapsed));
  }, [collapsed]);

  const isActive = (href) => location.pathname === href || location.pathname.startsWith(`${href}/`);

  const renderGroup = (group) => (
    <div key={group.label} className="mb-gutter-lg">
      <span className="mb-gutter-sm block font-label text-label-xs text-on-surface-variant uppercase tracking-wider">
        {group.label}
      </span>
      <div className="flex flex-col gap-gutter-xs">
        {group.items.map((item) => {
          const active = isActive(item.href);
          return (
            <NavLink
              key={item.key}
              to={item.href}
              className={({ isActive }) => `flex items-center gap-gutter-sm rounded-lg px-gutter-md py-gutter-sm text-sm font-label transition-colors duration-state-change ${
                isActive
                  ? 'bg-primary/10 text-primary border border-primary/20'
                  : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
              }`}
            >
              <IconMap name={item.icon} />
              <span className={`min-w-0 truncate ${collapsed ? 'hidden' : ''}`}>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </div>
  );

  const drawerWidth = collapsed ? 'w-16' : 'w-80';
  const drawerMinWidth = collapsed ? 'min-w-16' : 'min-w-80';

  return (
    <div className="flex h-screen bg-surface-container-low">
      {/* Sidebar */}
      <aside
        className={`${drawerMinWidth} ${drawerWidth} bg-surface border-r border-outline-variant flex flex-col transition-all duration-state-change z-20 lg:static`}
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between px-gutter-md py-gutter-lg shrink-0">
          <Link to="/" className="flex items-center gap-gutter-sm min-w-0 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" aria-label="Go to homepage">
            {collapsed ? <BrandMark className="h-8 w-8" /> : <img src="/kofilartey-logo.png" alt="kofiLartey" className="h-7 w-auto" draggable="false" />}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="inline-flex items-center justify-center rounded-md p-gutter-sm text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
          >
            {collapsed ? (
              <svg className="h-4 w-4" aria-hidden="true"><path d="M15 19l-7-7 7-7M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            ) : (
              <svg className="h-4 w-4" aria-hidden="true"><path d="M9 5l7 7-7 7M19 12H5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-gutter-sm py-gutter-md space-y-gutter-xs">
          {NAV_GROUPS.map(renderGroup)}
        </nav>

        <div className="shrink-0 p-gutter-lg border-t border-outline-variant">
          <button
            type="button"
            className="flex w-full items-center gap-gutter-sm rounded-lg border border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm text-sm font-label text-on-surface transition-colors hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            onClick={() => {}}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span className={collapsed ? 'hidden' : 'block'}>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0">
        {children}
      </div>
    </div>
  );
}