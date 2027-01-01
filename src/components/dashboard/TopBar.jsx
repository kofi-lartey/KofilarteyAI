import { useMemo, useState } from 'react';
import { Bell, ChevronRight, Menu, Search } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';

const BREADCRUMBS = {
  '/dashboard': 'Overview',
  '/dashboard/home': 'Overview',
  '/dashboard/store-editor': 'Store editor',
  '/dashboard/store-editor/product/new': 'New product',
  '/dashboard/bookings': 'Bookings',
  '/dashboard/bookings/availability': 'Availability',
  '/dashboard/sales/orders': 'Orders',
  '/dashboard/sales/payouts': 'Payouts',
  '/dashboard/audience/customers': 'Audience',
  '/dashboard/audience/subscribers': 'Subscribers',
  '/dashboard/ai/drafts': 'AI suggestions',
  '/dashboard/ai/recommendations': 'Recommendations',
  '/dashboard/settings/profile': 'Settings',
  '/dashboard/settings/billing': 'Settings',
  '/dashboard/store/products': 'Store',
  '/dashboard/store/orders': 'Store orders',
  '/dashboard/store/payments': 'Payments',
  '/dashboard/products': 'Products',
  '/dashboard/orders': 'Orders',
  '/dashboard/customers': 'Customers',
  '/dashboard/payments': 'Payments',
  '/dashboard/settings': 'Settings',
};

function getInitials(name, email) {
  const src = (name || '').trim() || (email || '').split('@')[0] || 'K L';
  const parts = src.split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] || 'K') + (parts[1]?.[0] || parts[0]?.[1] || 'L')).toUpperCase();
}

export default function TopBar({ onMenuClick, title, action, notificationCount = 0, onNotificationsClick }) {
  const location = useLocation();
  const { user } = useAuth();
  const [query, setQuery] = useState('');

  const crumb = BREADCRUMBS[location.pathname] || (location.pathname.includes('/store-editor/product') ? 'Product' : 'Overview');
  const name = user?.fullName || 'Store Owner';
  const email = user?.email || 'Admin';
  const initials = useMemo(() => getInitials(user?.fullName, user?.email), [user]);

  return (
    <header className="sticky top-0 z-20 border-b border-outline-variant/50 bg-white/70 backdrop-blur-2xl">
      <div className="px-4 sm:px-6 lg:px-gutter-xl py-3.5 flex items-center justify-between gap-3 sm:gap-gutter-md">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {onMenuClick ? (
            <button type="button" onClick={onMenuClick} className="lg:hidden inline-flex items-center justify-center rounded-xl border border-outline-variant/70 bg-white/80 p-2.5 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low shadow-sm" aria-label="Open menu">
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}

          <div className="min-w-0 flex-1">
            <div className="hidden md:flex items-center gap-1.5 font-body text-[12px] text-on-surface-variant">
              <span className="tracking-wide">Workspace</span>
              <ChevronRight className="h-3.5 w-3.5 text-outline" aria-hidden="true" />
              <span className="text-on-surface font-medium truncate">{crumb}</span>
            </div>
            <div className="relative mt-1.5 max-w-[560px] group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant/70 pointer-events-none group-focus-within:text-primary transition-colors" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, orders, customers..."
                aria-label="Search workspace"
                className="w-full rounded-2xl border border-outline-variant/70 bg-surface-container-low/50 pl-10 pr-4 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary/50 focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none transition-all shadow-[inset_0_1px_2px_rgba(17,24,39,0.03)]"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {action ? <div className="hidden sm:block">{action}</div> : null}

<button type="button" onClick={onNotificationsClick} className="relative inline-flex items-center justify-center w-10 h-10 rounded-2xl border border-outline-variant/70 bg-white/80 text-on-surface-variant hover:text-primary hover:border-primary/20 hover:bg-primary-tint/30 transition-all shadow-sm" aria-label={notificationCount > 0 ? `Notifications, ${notificationCount} unread` : "Notifications"} aria-expanded={Boolean(onNotificationsClick)}>
            <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
            {notificationCount > 0 ? (
              <span className="absolute -top-1 -right-1 inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-coral px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {notificationCount > 9 ? "9+" : notificationCount}
              </span>
            ) : (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-coral ring-2 ring-white" aria-hidden="true" />
            )}
          </button>

          <Link to="/dashboard/settings/profile" className="inline-flex items-center gap-3 rounded-2xl border border-outline-variant/70 bg-white/80 pl-1 pr-1 sm:pr-3.5 py-1 hover:bg-surface-container-low hover:border-primary/20 transition-all shadow-sm" aria-label="Open profile settings">
{user?.avatar ? (
              <img src={user.avatar} alt={name} className="w-8 h-8 rounded-xl object-cover ring-1 ring-black/[0.06] shadow-sm" />
            ) : (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary via-violetBrand-600 to-primary-container text-on-primary inline-flex items-center justify-center font-label text-label-sm shadow-sm">
                {initials}
              </div>
            )}
            <div className="hidden md:flex flex-col items-start min-w-0">
              <span className="font-label text-label-sm text-on-surface truncate max-w-[140px]">{name}</span>
              <span className="font-body text-[11px] leading-4 text-on-surface-variant truncate max-w-[140px]">{email}</span>
            </div>
          </Link>
        </div>
      </div>

      {title ? (
        <div className="px-4 sm:px-6 lg:px-gutter-xl pb-4 flex items-end justify-between gap-4">
          <div>
            <p className="font-body text-[11px] uppercase tracking-[0.14em] text-on-surface-variant/80 mb-1">Overview</p>
            <h1 className="font-headline text-[1.6rem] sm:text-headline-sm text-on-surface tracking-tight">{title}</h1>
          </div>
        </div>
      ) : null}
    </header>
  );
}
