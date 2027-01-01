import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BrandMark } from '../onboarding/BrandMark';
import { useAuth } from '../../auth/AuthContext';
import NotificationCenter from './NotificationCenter';
import TopBar from './TopBar';

const NAV = [
  { label: 'Overview', href: '/dashboard/home', icon: LayoutDashboard },
  { label: 'Store Editor', href: '/dashboard/store-editor', icon: Store },
  { label: 'Bookings', href: '/dashboard/bookings', icon: CalendarDays },
  { label: 'Sales', href: '/dashboard/sales/orders', icon: ShoppingBag },
  { label: 'Audience', href: '/dashboard/audience/customers', icon: Users },
  { label: 'AI Suggestions', href: '/dashboard/ai/drafts', icon: Sparkles },
  { label: 'Settings', href: '/dashboard/settings/profile', icon: Settings },
];

function getInitials(name, email) {
  const src = (name || '').trim() || (email || '').split('@')[0] || 'K L';
  const parts = src.split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] || 'K') + (parts[1]?.[0] || parts[0]?.[1] || 'L')).toUpperCase();
}

function SidebarContent({ collapsed, onCollapse, onNavigate, showCollapse }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const name = user?.fullName || 'Kofi Lartey';
  const email = user?.email || 'kofiLartey.com/kofi';
  const initials = useMemo(() => getInitials(user?.fullName, user?.email), [user]);

  const handleSignOut = () => {
    logout();
    onNavigate?.();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <div className={`flex items-center ${collapsed ? 'justify-center px-3' : 'justify-between px-5'} py-5 shrink-0`}>
        <Link to="/" onClick={onNavigate} className="flex items-center gap-3 min-w-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" aria-label="Go to homepage">
          {collapsed ? (
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-50 to-violet-100 border border-primary/10 inline-flex items-center justify-center shrink-0 shadow-sm">
              <BrandMark className="h-6 w-6" />
            </div>
          ) : (
            <div className="min-w-0">
              <img src="/kofilartey-logo.png" alt="kofiLartey" className="h-8 w-auto" draggable="false" />
              <div className="mt-2 inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                <p className="font-body text-[11px] tracking-[0.04em] text-on-surface-variant truncate">Creator workspace</p>
              </div>
            </div>
          )}
        </Link>
        {showCollapse && !collapsed ? (
          <button
            type="button"
            onClick={() => onCollapse(true)}
            aria-label="Collapse sidebar"
            className="hidden lg:inline-flex items-center justify-center rounded-lg p-2 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
        {!showCollapse && !collapsed ? (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close menu"
            className="inline-flex lg:hidden items-center justify-center rounded-lg p-2 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {showCollapse && collapsed ? (
        <div className="px-3 pb-2 hidden lg:block">
          <button
            type="button"
            onClick={() => onCollapse(false)}
            aria-label="Expand sidebar"
            className="w-full inline-flex items-center justify-center rounded-lg p-2.5 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      <nav className={`flex-1 ${collapsed ? 'px-3' : 'px-4'} py-2`}>
        {!collapsed ? <p className="px-3 pb-3 font-label text-[11px] tracking-[0.12em] uppercase text-on-surface-variant/70">Workspace</p> : null}
        <div className="flex flex-col gap-1.5">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.href || location.pathname.startsWith(`${item.href}/`) || (item.href === '/dashboard/home' && (location.pathname === '/dashboard' || location.pathname === '/dashboard/'));
            return (
              <NavLink
                key={item.href}
                to={item.href}
                title={collapsed ? item.label : undefined}
                onClick={onNavigate}
                className={`group relative flex items-center ${collapsed ? 'justify-center px-0' : 'gap-3 px-3.5'} py-3 rounded-2xl font-label text-[13px] transition-all duration-200 ${active ? 'bg-primary text-on-primary shadow-[0_10px_20px_-10px_rgba(124,58,237,0.7)]' : 'text-on-surface-variant hover:bg-surface-container-low/80 hover:text-on-surface'}`}
              >
                <span className={`inline-flex items-center justify-center ${collapsed ? '' : ''} ${active ? 'text-on-primary' : 'text-on-surface-variant group-hover:text-primary'} transition-colors`}>
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                </span>
                {!collapsed ? <span className="min-w-0 truncate">{item.label}</span> : null}
                {!collapsed && active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white/80 shadow-[0_0_0_3px_rgba(255,255,255,0.12)]" aria-hidden="true" /> : null}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <div className={`${collapsed ? 'p-3' : 'p-4'} mt-auto shrink-0`}>
        <div className={`rounded-[20px] border border-outline-variant/60 bg-gradient-to-b from-white to-surface-container-low/50 shadow-sm ${collapsed ? 'p-2' : 'p-3'}`}>
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
            <div className="shrink-0">
              {user?.avatar ? (
                <img src={user.avatar} alt={name} className="w-10 h-10 rounded-2xl object-cover ring-1 ring-black/[0.06] shadow-sm" />
              ) : (
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary via-violetBrand-600 to-primary-container text-on-primary inline-flex items-center justify-center font-label text-label-sm shadow-sm ring-1 ring-white/30">
                  {initials}
                </div>
              )}
            </div>
            {!collapsed ? (
              <div className="min-w-0 flex-1">
                <p className="font-title text-title-md text-on-surface truncate">{name}</p>
                <p className="font-body text-label-sm text-on-surface-variant truncate">{email}</p>
              </div>
            ) : null}
          </div>
          {!collapsed ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out"
              aria-label="Sign out"
              className="mt-2 flex w-full items-center justify-center rounded-xl border border-outline-variant bg-surface-container-lowest p-2.5 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </>
  );
}

export default function DashboardLayout({ children, title, action }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('kl_dash_collapsed') === 'true');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();

  const closeNotifications = useCallback(() => setNotificationsOpen(false), []);

  useEffect(() => {
    localStorage.setItem('kl_dash_collapsed', String(collapsed));
  }, [collapsed]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMobileOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen bg-[#F7F7FB] lg:h-screen lg:overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-violetBrand-200/30 blur-3xl" />
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-[#FDECEF]/60 blur-3xl" />
      </div>
      <aside
        className={`${collapsed ? 'w-[84px] min-w-[84px]' : 'w-[288px] min-w-[288px]'} hidden lg:flex h-screen shrink-0 overflow-y-auto border-r border-outline-variant/60 bg-white/80 backdrop-blur-xl flex-col transition-all duration-200 z-20`}
        aria-label="Main navigation"
      >
        <SidebarContent collapsed={collapsed} onCollapse={setCollapsed} showCollapse />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-on-surface/35 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[min(86vw,320px)] flex-col overflow-y-auto border-r border-outline-variant/60 bg-white/95 backdrop-blur-xl shadow-2xl">
            <SidebarContent collapsed={false} onNavigate={() => setMobileOpen(false)} showCollapse={false} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 min-h-0 flex-1 flex-col lg:overflow-y-auto">
        <TopBar title={title} action={action} onMenuClick={() => setMobileOpen(true)} notificationCount={unreadCount} onNotificationsClick={() => setNotificationsOpen(true)} />
        <NotificationCenter open={notificationsOpen} onClose={closeNotifications} onCountChange={setUnreadCount} />
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}
