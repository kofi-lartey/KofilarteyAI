import { Link, useLocation } from 'react-router-dom';
import { Bell, Search, User } from 'lucide-react';

const BREADCRUMBS = {
  '/admin/dashboard': 'Dashboard',
  '/admin/analytics': 'Analytics',
  '/admin/products': 'Products',
  '/admin/orders': 'Orders',
  '/admin/customers': 'Customers',
  '/admin/settings': 'Settings',
  '/admin/billing': 'Billing',
};

export default function TopBar({ onNotificationClick, onProfileClick }) {
  const location = useLocation();
  const crumb = BREADCRUMBS[location.pathname] || 'Dashboard';

  return (
    <header className="sticky top-0 z-10 border-b border-outline-variant bg-surface/90 backdrop-blur-md">
      <div className="flex items-center justify-between px-gutter-md py-gutter-sm md:px-page-margin md:py-gutter-md">
        <div className="flex items-center gap-gutter-md flex-1 max-w-[600px]">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search orders, products, customers..."
              className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest pl-10 pr-4 py-2 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <div className="relative">
              <Bell className="h-5 w-5 text-on-surface-variant cursor-pointer hover:text-primary transition-colors" />
              <span className="absolute top-1 right-1 inline-flex h-2 w-2 items-center justify-center rounded-full bg-error text-on-error text-[10px] font-bold">
                4
              </span>
            </div>
            <button
              type="button"
              onClick={onNotificationClick}
              className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4"
            >
              Notifications
            </button>
          </div>
          <button
            type="button"
            onClick={onProfileClick}
            className="inline-flex items-center gap-gutter-sm rounded-lg p-gutter-sm text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-label="User profile"
          >
            <div className="h-9 w-9 rounded-full bg-primary-tint flex items-center justify-center text-on-primary font-label text-label-sm">
              <User className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="hidden sm:block flex flex-col">
              <span className="font-label text-label-sm text-on-surface">Alex Rivera</span>
              <span className="font-body text-body-xs text-on-surface-variant">Admin</span>
            </div>
          </button>
        </div>
      </div>

      <div className="border-t border-outline-variant/60 px-gutter-md py-gutter-sm md:px-page-margin">
        <span className="font-label text-label-xs text-on-surface-variant uppercase tracking-wider">
          {crumb}
        </span>
      </div>
    </header>
  );
}