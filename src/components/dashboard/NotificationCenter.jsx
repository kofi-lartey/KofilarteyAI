import { useEffect, useState } from 'react';
import { Bell, CalendarDays, Check, CreditCard, ShoppingBag, Sparkles, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  getUnreadCount,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../lib/notificationsApi';

const CATEGORY_ICONS = {
  account: Sparkles,
  security: Sparkles,
  order: ShoppingBag,
  booking: CalendarDays,
  earnings: CreditCard,
  update: Sparkles,
  marketing: Bell,
};

function timeLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export default function NotificationCenter({ open, onClose, onCountChange }) {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    setError('');
    const [list, count] = await Promise.all([listNotifications({ limit: 30 }), getUnreadCount()]);
    if (!list.ok) {
      setError(list.error || 'Could not load notifications.');
      setLoading(false);
      return;
    }
    setItems(list.items || []);
    const countValue = Number(count.unread || 0);
    setUnread(countValue);
    onCountChange?.(countValue);
    setLoading(false);
  };

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    if (active) setLoading(true);
    listNotifications({ limit: 30 }).then((list) => {
      if (!active) return;
      if (!list.ok) {
        setError(list.error || 'Could not load notifications.');
        setLoading(false);
        return;
      }
      setItems(list.items || []);
      setUnread(Number(list.unread || 0));
      onCountChange?.(Number(list.unread || 0));
      setLoading(false);
    });
    return () => { active = false; };
  }, [open, onCountChange]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const openItem = async (item) => {
    try {
      if (!item.readAt) {
        const result = await markNotificationRead(item._id);
        if (result.ok) {
          setItems((current) => current.map((entry) => entry._id === item._id ? { ...entry, readAt: new Date() } : entry));
          const next = Math.max(0, unread - 1);
          setUnread(next);
          onCountChange?.(next);
        }
      }
    } catch {
      // Keep the item actionable even if the read-state update fails.
    }
    if (item.data?.href) navigate(item.data.href);
    onClose();
  };

  const markAll = async () => {
    const result = await markAllNotificationsRead();
    if (!result.ok) return;
    setItems((current) => current.map((entry) => (entry.readAt ? entry : { ...entry, readAt: new Date() })));
    setUnread(0);
    onCountChange?.(0);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:flex lg:items-start lg:justify-end lg:p-6">
      <button type="button" aria-label="Close notifications" className="absolute inset-0 bg-on-surface/35 backdrop-blur-[2px] lg:hidden" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label="Notifications" className="relative flex h-full w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl lg:h-auto lg:max-h-[calc(100vh-8rem)] lg:rounded-3xl lg:border lg:border-outline-variant/70">
        <div className="flex items-center justify-between gap-3 border-b border-outline-variant/60 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary-tint text-primary">
              <Bell className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-title text-title-md text-on-surface">Notifications</p>
              <p className="font-body text-label-sm text-on-surface-variant">{unread > 0 ? `${unread} unread` : 'You are all caught up'}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {unread > 0 ? (
              <button type="button" onClick={markAll} className="rounded-full px-3 py-2 font-label text-label-sm text-primary hover:bg-primary-tint/40 transition-colors">
                Mark all read
              </button>
            ) : null}
            <button type="button" onClick={onClose} aria-label="Close notifications" className="inline-flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-low transition-colors">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-6">
              <div className="h-16 animate-pulse rounded-2xl bg-surface-container-low" />
              <div className="mt-3 h-16 animate-pulse rounded-2xl bg-surface-container-low" />
            </div>
          ) : error ? (
            <div className="p-6">
              <p className="font-body text-body-sm text-error">{error}</p>
              <button type="button" onClick={() => load(true)} className="mt-3 rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">
                Try again
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant">
                <Bell className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="font-title text-title-md text-on-surface">No notifications yet</p>
              <p className="font-body text-body-sm text-on-surface-variant">Orders, bookings, and account updates will appear here.</p>
            </div>
          ) : (
            <ul className="divide-y divide-outline-variant/50">
              {items.map((item) => {
                const Icon = CATEGORY_ICONS[item.category] || Bell;
                const unreadItem = !item.readAt;
                return (
                  <li key={item._id}>
                    <button type="button" onClick={() => openItem(item)} className={`flex w-full gap-3 px-5 py-4 text-left transition-colors hover:bg-surface-container-low/60 ${unreadItem ? 'bg-primary-tint/25' : ''}`}>
                      <span className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${unreadItem ? 'bg-white text-primary shadow-sm' : 'bg-surface-container-low text-on-surface-variant'}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="truncate font-title text-sm text-on-surface">{item.title}</span>
                          <span className="shrink-0 font-body text-[11px] text-on-surface-variant">{timeLabel(item.createdAt)}</span>
                        </span>
                        <span className="mt-1 line-clamp-3 block font-body text-body-sm text-on-surface-variant">{item.body}</span>
                        {unreadItem ? <span className="mt-2 inline-flex items-center gap-1.5 font-label text-label-xs text-primary"><span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />New</span> : null}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-outline-variant/60 px-5 py-3">
          <Link to="/dashboard/settings/notifications" onClick={onClose} className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary hover:underline">
            <Check className="h-4 w-4" aria-hidden="true" />
            Notification preferences
          </Link>
        </div>
      </aside>
    </div>
  );
}