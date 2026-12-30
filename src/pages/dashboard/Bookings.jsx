import { useState } from 'react';
import { CalendarDays, ExternalLink, List, SlidersHorizontal, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

const BOOKINGS = [
  { id: 'bk1', day: 'Thu', date: '7', month: 'Jan', name: 'Alex Morgan', email: 'alex.morgan@email.com', paid: '£60', time: '14:00 – 14:45 GMT (45 min)', type: '1:1 Coaching Call', topic: 'Transitioning from Senior Operations Manager to Head of Operations at a Series B tech company. CV positioning & salary range.', featured: true },
  { id: 'bk2', day: 'Fri', date: '8', month: 'Jan', name: 'Priya Nair', email: 'priya.nair@outlook.com', paid: '£60', time: '10:30 – 11:15 GMT (45 min)', type: '1:1 Coaching Call', topic: 'Mock final-round interview for Principal Product Manager role and executive presence coaching.' },
  { id: 'bk3', day: 'Mon', date: '11', month: 'Jan', name: 'Daniel Osei', email: 'd.osei@gmail.com', paid: '£60', time: '11:00 – 11:45 GMT (45 min)', type: '1:1 Coaching Call', topic: 'Reviewing two competing job offers and structuring a counter-offer email.' },
  { id: 'bk4', day: 'Tue', date: '12', month: 'Jan', name: 'Hannah Brooks', email: 'hannah.brooks@me.com', paid: '£60', time: '15:00 – 15:45 GMT (45 min)', type: '1:1 Coaching Call', topic: 'LinkedIn headline & About section rewrite after returning from a 1-year career break.' },
];

const CALENDAR_DAYS = [
  { label: 'Mon 4 Jan', note: 'No calls booked' },
  { label: 'Tue 5 Jan', note: 'No calls booked' },
  { label: 'Wed 6 Jan', note: 'Unavailable' },
  { label: 'Thu 7 Jan', booking: { time: '14:00 – 14:45', name: 'Alex Morgan', topic: 'Ops CV & salary' }, primary: true },
  { label: 'Fri 8 Jan', booking: { time: '10:30 – 11:15', name: 'Priya Nair', topic: 'Mock PM interview' } },
];

export default function Bookings() {
  const [view, setView] = useState('list');
  const [items, setItems] = useState(BOOKINGS);

  const cancel = (id) => setItems((prev) => prev.map((b) => b.id === id ? { ...b, cancelled: true } : b));

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-outline-variant/60 bg-surface/85 backdrop-blur-md px-4 sm:px-6 lg:px-gutter-xl py-4 sm:min-h-[5rem] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-gutter-md">
            <h1 className="font-headline text-headline-md text-on-surface">Bookings</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint text-on-primary-tint px-3 py-1 font-label text-label-sm tabular-nums">{items.filter((b) => !b.cancelled).length} upcoming</span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <Link to="/dashboard/bookings/availability" className="inline-flex items-center justify-center gap-gutter-xs rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-md py-2.5 font-label text-label-lg hover:bg-surface-container-low">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Edit availability</span>
            </Link>
            <a href="/store/kofi" target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-primary text-on-primary px-gutter-lg py-2.5 font-label text-label-lg hover:bg-primary-container">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>Booking page</span>
            </a>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:p-gutter-xl flex flex-col gap-5 lg:gap-gutter-lg max-w-7xl w-full mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/60 pb-3">
            <div className="flex items-center gap-2">
              <button type="button" className="rounded-full bg-primary-tint text-on-primary-tint px-4 py-1.5 font-label text-label-md">Upcoming bookings</button>
              <Link to="/dashboard/bookings/availability" className="rounded-full px-4 py-1.5 font-label text-label-md text-on-surface-variant hover:bg-surface-container">Availability &amp; rules</Link>
            </div>
            <div className="inline-flex rounded-full bg-surface-container p-1 self-start sm:self-auto" role="tablist" aria-label="Booking view">
              <button type="button" role="tab" aria-selected={view === 'list'} onClick={() => setView('list')} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-md ${view === 'list' ? 'bg-surface-container-lowest text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}>
                <List className="h-4 w-4" aria-hidden="true" />
                <span>List</span>
              </button>
              <button type="button" role="tab" aria-selected={view === 'calendar'} onClick={() => setView('calendar')} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-md ${view === 'calendar' ? 'bg-surface-container-lowest text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}>
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                <span>Calendar</span>
              </button>
            </div>
          </div>

          {view === 'list' ? (
            <section className="flex flex-col gap-gutter-md">
              {items.map((b) => (
                <article key={b.id} className={`rounded-md bg-surface-container-lowest border border-outline-variant shadow-sm p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg ${b.cancelled ? 'opacity-50' : ''}`}>
                  <div className="flex items-start gap-gutter-md min-w-0">
                    <div className={`w-16 rounded py-2.5 px-2 flex flex-col items-center justify-center shrink-0 tabular-nums ${b.featured ? 'bg-primary-tint/60 border border-primary/15' : 'bg-surface-container-low border border-outline-variant'}`}>
                      <span className={`font-label text-label-sm uppercase ${b.featured ? 'text-primary' : 'text-on-surface-variant'}`}>{b.day}</span>
                      <span className={`font-headline text-headline-md leading-tight ${b.featured ? 'text-primary' : 'text-on-surface'}`}>{b.date}</span>
                      <span className={`font-label text-label-sm ${b.featured ? 'text-primary' : 'text-on-surface-variant'}`}>{b.month}</span>
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-title text-title-lg text-on-surface">{b.name}</h2>
                        <span className="font-mono text-label-sm text-on-surface-variant">{b.email}</span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary-tint text-on-primary-tint px-2.5 py-0.5 font-label text-label-sm tabular-nums">Paid {b.paid}</span>
                      </div>
                      <div className={`flex items-center gap-3 font-label text-label-md tabular-nums ${b.featured ? 'text-primary' : 'text-on-surface'}`}>
                        <span>{b.time}</span>
                        <span className="text-on-surface-variant font-body text-body-sm">· {b.type}</span>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant mt-1 line-clamp-2"><strong className="font-medium text-on-surface">Topic:</strong> {b.topic}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a href="/store/kofi" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-md hover:bg-primary-container">
                      <Video className="h-4 w-4" aria-hidden="true" />
                      <span>Join call</span>
                    </a>
                    <button type="button" className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-label text-label-md text-on-surface hover:bg-surface-container-low">Reschedule</button>
                    <button type="button" onClick={() => cancel(b.id)} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-label text-label-md text-error hover:bg-error-container/40">Cancel</button>
                  </div>
                </article>
              ))}
            </section>
          ) : (
            <section className="rounded-md bg-surface-container-lowest border border-outline-variant shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-md">
                <h2 className="font-headline text-headline-sm text-on-surface">Week of 4 – 10 January 2027</h2>
                <span className="font-label text-label-sm text-on-surface-variant">Europe/London (GMT)</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {CALENDAR_DAYS.map((day) => (
                  <div key={day.label} className={`rounded border p-3 min-h-[180px] flex flex-col gap-2 ${day.primary ? 'border-primary/30 bg-primary-tint/20' : 'border-outline-variant/70 bg-surface-container-low/40'}`}>
                    <span className={`font-label text-label-md ${day.primary ? 'text-primary' : day.booking ? 'text-on-surface' : 'text-on-surface-variant'}`}>{day.label}</span>
                    {day.booking ? (
                      <div className={`rounded p-2.5 flex flex-col gap-1 ${day.primary ? 'bg-primary text-on-primary shadow-sm' : 'bg-primary-tint text-on-primary-tint border border-primary/20'}`}>
                        <span className="font-mono text-label-sm tabular-nums">{day.booking.time}</span>
                        <span className="font-title text-label-md">{day.booking.name}</span>
                        <span className={`font-body text-label-sm truncate ${day.primary ? 'text-on-primary/80' : 'text-on-primary-tint/80'}`}>{day.booking.topic}</span>
                      </div>
                    ) : (
                      <span className="font-body text-body-sm text-outline">{day.note}</span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </DashboardLayout>
  );
}
