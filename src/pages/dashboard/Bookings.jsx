import { useEffect, useState } from 'react';
import { CalendarDays, List, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { listMyStoreBookings, updateStoreBooking } from '../../lib/bookingsApi';

const CALENDAR_DAYS = [
  { label: 'Mon', note: 'No calls booked' },
  { label: 'Tue', note: 'No calls booked' },
  { label: 'Wed', note: 'No calls booked' },
  { label: 'Thu', note: 'No calls booked' },
  { label: 'Fri', note: 'No calls booked' },
];

export default function Bookings() {
  const [view, setView] = useState('list');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    const r = await listMyStoreBookings();
    if (!r.ok) setError(r.error || 'Failed to load bookings.');
    setItems(r.items || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    const r = await updateStoreBooking(id, { status });
    if (!r.ok) { setError(r.error || 'Failed to update booking.'); return; }
    setItems((prev) => prev.map((b) => b._id === id ? { ...b, status } : b));
  };

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-outline-variant/60 bg-surface/85 backdrop-blur-md px-4 sm:px-6 lg:px-gutter-xl py-4 sm:min-h-[5rem] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-gutter-md">
            <h1 className="font-headline text-headline-md text-on-surface">Bookings</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint text-on-primary-tint px-3 py-1 font-label text-label-sm tabular-nums">{items.filter((b) => b.status !== 'cancelled').length} total</span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <Link to="/dashboard/bookings/availability" className="inline-flex items-center justify-center gap-gutter-xs rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-md py-2.5 font-label text-label-lg hover:bg-surface-container-low">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Edit availability</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:p-gutter-xl flex flex-col gap-5 lg:gap-gutter-lg max-w-7xl w-full mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/60 pb-3">
            <div className="flex items-center gap-2">
              <button type="button" className="rounded-full bg-primary-tint text-on-primary-tint px-4 py-1.5 font-label text-label-md">Bookings</button>
              <Link to="/dashboard/bookings/availability" className="rounded-full px-4 py-1.5 font-label text-label-md text-on-surface-variant hover:bg-surface-container">Availability &amp; rules</Link>
            </div>
            <div className="inline-flex rounded-full bg-surface-container p-1 self-start sm:self-auto" role="tablist" aria-label="Booking view">
              <button type="button" role="tab" aria-selected={view === 'list'} onClick={() => setView('list')} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-md ${view === 'list' ? 'bg-surface-container-lowest text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}><List className="h-4 w-4" aria-hidden="true" /><span>List</span></button>
              <button type="button" role="tab" aria-selected={view === 'calendar'} onClick={() => setView('calendar')} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-md ${view === 'calendar' ? 'bg-surface-container-lowest text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}><CalendarDays className="h-4 w-4" aria-hidden="true" /><span>Calendar</span></button>
            </div>
          </div>

          {loading ? <p className="font-body text-body-sm text-on-surface-variant">Loading bookings…</p> : null}
          {error ? <p className="font-body text-body-sm text-error">{error}</p> : null}
          {!loading && !error && view === 'list' ? (
            <section className="flex flex-col gap-gutter-md">
              {items.map((b) => {
                const dt = b.date ? new Date(b.date) : null;
                const name = b.customer?.name || b.title || 'Booking';
                const email = b.customer?.email || '';
                return (
                <article key={b._id} className={`rounded-md bg-surface-container-lowest border border-outline-variant shadow-sm p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg ${b.status === 'cancelled' ? 'opacity-50' : ''}`}>
                  <div className="flex items-start gap-gutter-md min-w-0">
                    <div className="w-16 rounded py-2.5 px-2 flex flex-col items-center justify-center shrink-0 tabular-nums bg-surface-container-low border border-outline-variant">
                      <span className="font-label text-label-sm uppercase text-on-surface-variant">{dt ? dt.toLocaleDateString(undefined,{weekday:'short'}) : '—'}</span>
                      <span className="font-headline text-headline-md leading-tight text-on-surface">{dt ? dt.getDate() : '—'}</span>
                      <span className="font-label text-label-sm text-on-surface-variant">{dt ? dt.toLocaleDateString(undefined,{month:'short'}) : ''}</span>
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-title text-title-lg text-on-surface">{name}</h2>
                        {email ? <span className="font-mono text-label-sm text-on-surface-variant">{email}</span> : null}
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary-tint text-on-primary-tint px-2.5 py-0.5 font-label text-label-sm tabular-nums">{b.status}</span>
                      </div>
                      <div className="flex items-center gap-3 font-label text-label-md tabular-nums text-on-surface">
                        <span>{b.time || ''}</span>
                        <span className="text-on-surface-variant font-body text-body-sm">· {b.duration || 0} min</span>
                        <span className="text-on-surface-variant font-body text-body-sm">· {b.title || ''}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {b.status !== 'cancelled' ? <button type="button" onClick={() => setStatus(b._id, 'cancelled')} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-label text-label-md text-error hover:bg-error-container/40">Cancel</button> : null}
                    {b.status === 'pending' ? <button type="button" onClick={() => setStatus(b._id, 'confirmed')} className="inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-3.5 py-2 font-label text-label-md hover:bg-primary-container">Confirm</button> : null}
                  </div>
                </article>
              );})}
              {items.length === 0 ? <p className="font-body text-body-sm text-on-surface-variant">No bookings yet.</p> : null}
            </section>
          ) : null}
          {!loading && !error && view === 'calendar' ? (
            <section className="rounded-md bg-surface-container-lowest border border-outline-variant shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-md"><h2 className="font-headline text-headline-sm text-on-surface">This week</h2><span className="font-label text-label-sm text-on-surface-variant">Local time</span></div>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {CALENDAR_DAYS.map((day) => (
                  <div key={day.label} className="rounded border p-3 min-h-[180px] flex flex-col gap-2 border-outline-variant/70 bg-surface-container-low/40">
                    <span className="font-label text-label-md text-on-surface-variant">{day.label}</span>
                    <span className="font-body text-body-sm text-outline">{day.note}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </main>
      </div>
    </DashboardLayout>
  );
}
