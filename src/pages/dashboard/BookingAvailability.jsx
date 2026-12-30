import { useState } from 'react';
import { CalendarPlus2, CalendarX2, Clock3, Globe, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/dashboard/DashboardLayout';

const DAYS = [
  { key: 'mon', label: 'Monday', enabled: true, start: '09:30', end: '17:30' },
  { key: 'tue', label: 'Tuesday', enabled: true, start: '10:00', end: '17:00' },
  { key: 'wed', label: 'Wednesday', enabled: true, start: '09:30', end: '16:30' },
  { key: 'thu', label: 'Thursday', enabled: true, start: '09:30', end: '17:30' },
  { key: 'fri', label: 'Friday', enabled: true, start: '10:00', end: '15:00' },
  { key: 'sat', label: 'Saturday', enabled: false, start: '09:00', end: '13:00' },
  { key: 'sun', label: 'Sunday', enabled: false, start: '09:00', end: '13:00' },
];
const TIME_OPTIONS = ['09:00', '09:30', '10:00', '10:30', '11:00', '12:00', '13:00', '14:00', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'];
const INITIAL_BLOCKED = [
  { id: 'b1', date: 'Friday, 15 Jan 2027', note: 'All day · Out of office' },
  { id: 'b2', date: 'Friday, 22 Jan 2027', note: 'All day · HR Summit speaking' },
];

export default function BookingAvailability() {
  const [days, setDays] = useState(DAYS);
  const [blocked, setBlocked] = useState(INITIAL_BLOCKED);
  const [callLength, setCallLength] = useState('45 minutes');
  const [buffer, setBuffer] = useState('15 minutes');
  const [notice, setNotice] = useState('24 hours before call');
  const [saved, setSaved] = useState(false);
  const [gcalConnected, setGcalConnected] = useState(false);

  const updateDay = (key, patch) => setDays((prev) => prev.map((d) => d.key === key ? { ...d, ...patch } : d));
  const removeBlocked = (id) => setBlocked((prev) => prev.filter((b) => b.id !== id));
  const addBlocked = () => setBlocked((prev) => [...prev, { id: `b-${Date.now()}`, date: 'Monday, 1 Feb 2027', note: 'All day · Personal day' }]);
  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-outline-variant/60 bg-surface/85 backdrop-blur-md px-4 sm:px-6 lg:px-gutter-xl py-4 sm:min-h-[5rem] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <h1 className="font-headline text-headline-md text-on-surface">Availability</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container text-on-surface-variant px-3 py-1 font-label text-label-sm">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              Europe/London (GMT)
            </span>
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <Link to="/dashboard/store-editor" className="inline-flex items-center justify-center gap-gutter-xs rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-md py-2.5 font-label text-label-lg hover:bg-surface-container-low">Preview booking page</Link>
            <button type="button" onClick={save} className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-primary text-on-primary px-gutter-lg py-2.5 font-label text-label-lg hover:bg-primary-container">{saved ? 'Saved!' : 'Save changes'}</button>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:p-gutter-xl flex flex-col gap-6 lg:gap-gutter-xl max-w-7xl w-full mx-auto">
          <div className="flex items-center gap-2 border-b border-outline-variant/60 pb-3">
            <Link to="/dashboard/bookings" className="rounded-full px-4 py-1.5 font-label text-label-md text-on-surface-variant hover:bg-surface-container">Upcoming bookings</Link>
            <span className="rounded-full bg-primary-tint text-on-primary-tint px-4 py-1.5 font-label text-label-md">Availability &amp; rules</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
            <div className="lg:col-span-7 flex flex-col gap-gutter-xl">
              <section className="rounded-md bg-surface-container-lowest border border-outline-variant shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">Weekly hours</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">Set the hours buyers can book 1:1 calls each day.</p>
                </div>
                <div className="divide-y divide-outline-variant/50">
                  {days.map((day) => (
                    <div key={day.key} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <label className="flex items-center gap-3 w-full sm:w-36 cursor-pointer">
                        <input type="checkbox" checked={day.enabled} onChange={(e) => updateDay(day.key, { enabled: e.target.checked })} className="rounded border-outline-variant text-primary focus:ring-primary" />
                        <span className={`font-title text-title-md ${day.enabled ? 'text-on-surface' : 'text-on-surface-variant'}`}>{day.label}</span>
                      </label>
                      {day.enabled ? (
                        <div className="flex flex-wrap items-center gap-2 font-mono text-body-sm tabular-nums pl-7 sm:pl-0">
                          <select aria-label={`${day.label} start`} value={day.start} onChange={(e) => updateDay(day.key, { start: e.target.value })} className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
                            {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                          </select>
                          <span className="text-on-surface-variant">–</span>
                          <select aria-label={`${day.label} end`} value={day.end} onChange={(e) => updateDay(day.key, { end: e.target.value })} className="rounded border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
                            {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </div>
                      ) : (
                        <span className="font-body text-body-sm text-on-surface-variant">Unavailable</span>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-md bg-surface-container-lowest border border-outline-variant shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-headline text-headline-sm text-on-surface">Blocked dates</h2>
                    <p className="font-body text-body-sm text-on-surface-variant">Override your weekly hours for holidays or off-days.</p>
                  </div>
                  <button type="button" onClick={addBlocked} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 py-1.5 font-label text-label-md text-on-surface hover:bg-surface-container-low shrink-0">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Block a date</span>
                  </button>
                </div>
                <div className="flex flex-col gap-2.5">
                  {blocked.map((item) => (
                    <div key={item.id} className="rounded border border-outline-variant bg-surface-container-low/60 px-4 py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <CalendarX2 className="h-5 w-5 text-secondary shrink-0" aria-hidden="true" />
                        <div className="flex flex-col">
                          <span className="font-title text-title-md text-on-surface tabular-nums">{item.date}</span>
                          <span className="font-body text-body-sm text-on-surface-variant">{item.note}</span>
                        </div>
                      </div>
                      <button type="button" aria-label="Remove blocked date" onClick={() => removeBlocked(item.id)} className="text-on-surface-variant hover:text-error p-1">
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="lg:col-span-5 flex flex-col gap-gutter-xl">
              <section className="rounded-md bg-surface-container-lowest border border-outline-variant shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-sm text-on-surface">Call settings</h2>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Call length</span>
                  <select value={callLength} onChange={(e) => setCallLength(e.target.value)} className="w-full rounded border border-outline-variant bg-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
                    <option>30 minutes</option><option>45 minutes</option><option>60 minutes</option>
                  </select>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Buffer between calls</span>
                  <select value={buffer} onChange={(e) => setBuffer(e.target.value)} className="w-full rounded border border-outline-variant bg-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
                    <option>No buffer</option><option>15 minutes</option><option>30 minutes</option>
                  </select>
                  <span className="font-body text-body-sm text-on-surface-variant">Gives you breathing room before the next client call.</span>
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface">Minimum notice</span>
                  <select value={notice} onChange={(e) => setNotice(e.target.value)} className="w-full rounded border border-outline-variant bg-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
                    <option>4 hours before call</option><option>24 hours before call</option><option>48 hours before call</option>
                  </select>
                  <span className="font-body text-body-sm text-on-surface-variant">Prevents last-minute bookings without prep time.</span>
                </label>
              </section>

              <section className="rounded-md bg-surface-container-lowest border border-outline-variant shadow-sm p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-md bg-primary-tint text-primary inline-flex items-center justify-center shrink-0">
                      <CalendarPlus2 className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col">
                      <h2 className="font-headline text-headline-sm text-on-surface">Google Calendar</h2>
                      <span className={`font-label text-label-sm ${gcalConnected ? 'text-primary' : 'text-on-surface-variant'}`}>{gcalConnected ? 'Connected · kofi@kofilartey.com' : 'Not connected'}</span>
                    </div>
                  </div>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant leading-relaxed">Sync your personal calendar to hide busy times automatically and add new coaching calls with a video link.</p>
                <button type="button" onClick={() => setGcalConnected((v) => !v)} className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-lg text-on-surface hover:bg-surface-container-low transition-colors">
                  <Clock3 className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{gcalConnected ? 'Disconnect Google Calendar' : 'Connect Google Calendar'}</span>
                </button>
              </section>
            </div>
          </div>
        </main>
      </div>
    </DashboardLayout>
  );
}
