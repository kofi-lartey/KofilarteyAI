import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BadgeCheck, CalendarCheck, CheckCircle2, ChevronLeft, ChevronRight, Clock, Globe, ShieldCheck, Sparkles, Video } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

const DAYS = [
  null, null, null, null,
  { day: 1, disabled: true }, { day: 2, disabled: true }, { day: 3, disabled: true },
  { day: 4, date: 'Mon, 4 Jan 2027', slots: ['09:30', '11:00', '15:30'] },
  { day: 5, date: 'Tue, 5 Jan 2027', slots: ['10:00', '13:30', '16:00'] },
  { day: 6, disabled: true },
  { day: 7, date: 'Thu, 7 Jan 2027', slots: ['09:30', '11:00', '14:00', '15:30', '17:00'] },
  { day: 8, date: 'Fri, 8 Jan 2027', slots: ['10:30', '14:00'] },
  { day: 9, disabled: true }, { day: 10, disabled: true },
  { day: 11, date: 'Mon, 11 Jan 2027', slots: ['09:30', '11:00', '14:00', '16:30'] },
  { day: 12, date: 'Tue, 12 Jan 2027', slots: ['11:30', '15:00'] },
  { day: 13, date: 'Wed, 13 Jan 2027', slots: ['09:30', '13:00', '15:30'] },
  { day: 14, date: 'Thu, 14 Jan 2027', slots: ['10:00', '14:00', '16:00'] },
  { day: 15, disabled: true }, { day: 16, disabled: true }, { day: 17, disabled: true },
  { day: 18, date: 'Mon, 18 Jan 2027', slots: ['09:30', '11:00', '14:00'] },
  { day: 19, date: 'Tue, 19 Jan 2027', slots: ['10:00', '13:30', '17:00'] },
  { day: 20, date: 'Wed, 20 Jan 2027', slots: ['11:00', '15:30'] },
  { day: 21, date: 'Thu, 21 Jan 2027', slots: ['09:30', '14:00', '16:00'] },
  { day: 22, disabled: true }, { day: 23, disabled: true }, { day: 24, disabled: true },
  { day: 25, date: 'Mon, 25 Jan 2027', slots: ['09:30', '11:00', '15:00'] },
  { day: 26, date: 'Tue, 26 Jan 2027', slots: ['10:30', '14:00'] },
  { day: 27, date: 'Wed, 27 Jan 2027', slots: ['09:30', '13:00', '16:30'] },
  { day: 28, date: 'Thu, 28 Jan 2027', slots: ['11:00', '14:30'] },
  { day: 29, date: 'Fri, 29 Jan 2027', slots: ['10:00', '15:00'] },
  { day: 30, disabled: true }, { day: 31, disabled: true },
];

const TIMEZONES = [
  { value: 'Europe/London (GMT)', offset: 0 },
  { value: 'Europe/Berlin (CET)', offset: 1 },
  { value: 'America/New_York (EST)', offset: -5 },
  { value: 'Africa/Accra (GMT)', offset: 0 },
];

function shiftTime(timeStr, offsetHours) {
  const [h, m] = timeStr.split(':').map(Number);
  const total = (h + offsetHours + 24) % 24;
  return `${String(total).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function addMinutes(timeStr, mins) {
  const [h, m] = timeStr.split(':').map(Number);
  const total = h * 60 + m + mins;
  const hh = Math.floor((total % (24 * 60)) / 60);
  const mm = total % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function Stepper({ step }) {
  const steps = ['Choose a time', 'Your details', 'Confirmation'];
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {steps.map((label, i) => {
        const n = i + 1;
        const active = step === n;
        const done = step > n;
        return (
          <div key={label} className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className={`flex items-center gap-2 min-w-0 ${active ? 'text-on-surface' : done ? 'text-primary' : 'text-on-surface-variant/70'}`}>
              <span className={`w-7 h-7 rounded-full inline-flex items-center justify-center text-label-sm font-label shrink-0 border ${active ? 'bg-primary text-on-primary border-primary shadow-sm' : done ? 'bg-primary-tint text-primary border-primary/20' : 'bg-surface-container-lowest border-outline-variant text-on-surface-variant'}`}>
                {done ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : n}
              </span>
              <span className={`hidden sm:block font-label text-label-sm truncate ${active ? 'text-on-surface' : ''}`}>{label}</span>
            </div>
            {i < steps.length - 1 ? <div className={`h-px w-5 sm:w-10 shrink-0 ${done ? 'bg-primary/40' : 'bg-outline-variant'}`} aria-hidden="true" /> : null}
          </div>
        );
      })}
    </div>
  );
}

export default function PublicBooking() {
  const { handle = 'kofi' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state || {};

  const initialTz = TIMEZONES.find((t) => t.value === state.timezone) || TIMEZONES[0];
  const initialDate = state.selectedDate || 'Thu, 7 Jan 2027';
  const initialDay = DAYS.find((d) => d && d.date === initialDate) || DAYS.find((d) => d && d.date === 'Thu, 7 Jan 2027');
  const [selectedDate, setSelectedDate] = useState(initialDay?.date || 'Thu, 7 Jan 2027');
  const [activeSlots, setActiveSlots] = useState(initialDay?.slots || ['09:30', '11:00', '14:00', '15:30', '17:00']);
  const [selectedTime, setSelectedTime] = useState(state.selectedTime || shiftTime('14:00', initialTz.offset));
  const [tz, setTz] = useState(initialTz);

  const displaySlots = useMemo(() => activeSlots.map((s) => shiftTime(s, tz.offset)), [activeSlots, tz]);

  useEffect(() => {
    if (!displaySlots.includes(selectedTime) && displaySlots.length) setSelectedTime(displaySlots[0]);
  }, [displaySlots, selectedTime]);

  const pickDay = (d) => {
    if (!d || d.disabled) return;
    setSelectedDate(d.date);
    setActiveSlots(d.slots);
    const shifted = d.slots.map((s) => shiftTime(s, tz.offset));
    setSelectedTime(shifted[0]);
  };

  const onTzChange = (value) => {
    const next = TIMEZONES.find((t) => t.value === value) || TIMEZONES[0];
    const nextSlots = activeSlots.map((s) => shiftTime(s, next.offset));
    setTz(next);
    if (!nextSlots.includes(selectedTime)) setSelectedTime(nextSlots[0] || '');
  };

  const endTime = selectedTime ? addMinutes(selectedTime, 45) : '';
  const canContinue = Boolean(selectedDate && selectedTime);

  const continueToDetails = () => {
    if (!canContinue) return;
    navigate(`/store/${handle}/book/details`, {
      state: {
        handle,
        selectedDate,
        selectedTime,
        endTime,
        timezone: tz.value,
        timezoneOffset: tz.offset,
        service: '1:1 Coaching Call',
        duration: '45 min',
        price: 60,
        coachName: 'Kofi Lartey',
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body antialiased">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-40 right-[-120px] w-[360px] h-[360px] rounded-full bg-coral-tint blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-outline-variant/50 bg-[#FCFAFF]/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to={`/store/${handle}`} className="inline-flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-primary text-on-primary inline-flex items-center justify-center shadow-sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="7" height="16" rx="2" fill="currentColor" /><path d="M13 11.5L19.5 4.5C20.1 3.9 21 4.3 21 5.1V18.9C21 19.7 20.1 20.1 19.5 19.5L13 12.5C12.7 12.2 12.7 11.8 13 11.5Z" fill="#DDD6FE" /></svg>
            </span>
            <span className="font-headline text-title-lg text-on-surface tracking-tight">kofiLartey</span>
          </Link>
          <div className="hidden md:block"><Stepper step={1} /></div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint/70 text-on-primary-tint px-3 py-1.5 font-label text-label-sm">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Secure booking</span>
            <span className="sm:hidden">Secure</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <div className="md:hidden mb-6"><Stepper step={1} /></div>

        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <Link to={`/store/${handle}`} className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors mb-3">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to store</span>
            </Link>
            <p className="font-label text-label-md text-primary uppercase tracking-wide">Book a session</p>
            <h1 className="font-display text-[34px] leading-[40px] sm:text-display-md text-on-surface tracking-tight mt-1">Choose a time that works</h1>
            <p className="font-body text-body-md text-on-surface-variant mt-2 max-w-2xl">Pick a slot for your 1:1 coaching call. You&apos;ll confirm details and payment next.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 rounded-[28px] bg-surface-container-lowest border border-outline-variant/70 shadow-sm p-6 flex flex-col gap-6 lg:sticky lg:top-24">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary-container text-on-primary flex items-center justify-center font-headline text-title-md shrink-0 shadow-md">KL</div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="font-title text-title-lg text-on-surface truncate">Kofi Lartey</p>
                  <BadgeCheck className="h-4 w-4 text-primary shrink-0" aria-label="Verified coach" />
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">Ex-Tech Recruiter &amp; Career Coach</p>
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-primary-tint/60 to-surface-container-low border border-primary/10 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-label text-label-sm text-primary uppercase tracking-wide">1:1 Session</p>
                  <h2 className="font-headline text-headline-sm text-on-surface mt-1">Career Coaching Call</h2>
                </div>
                <p className="font-headline text-headline-md text-on-surface tabular-nums">£60</p>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant mt-3">Focused strategy, CV/LinkedIn feedback, or mock interview prep tailored to your next role.</p>
              <div className="mt-4 flex flex-col gap-2.5">
                <div className="flex items-center gap-2.5 font-body text-body-sm text-on-surface"><Clock className="h-4 w-4 text-primary" aria-hidden="true" />45 minutes</div>
                <div className="flex items-center gap-2.5 font-body text-body-sm text-on-surface"><Video className="h-4 w-4 text-primary" aria-hidden="true" />Google Meet link after confirmation</div>
                <div className="flex items-center gap-2.5 font-body text-body-sm text-on-surface"><CalendarCheck className="h-4 w-4 text-primary" aria-hidden="true" />Free reschedule up to 24h before</div>
              </div>
            </div>

            <div className="rounded-2xl border border-outline-variant/70 bg-surface-container-low/50 p-4">
              <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Your selection</p>
              {selectedTime ? (
                <div className="mt-2">
                  <p className="font-title text-title-lg text-on-surface">{selectedDate}</p>
                  <p className="font-headline text-headline-sm text-primary tabular-nums mt-0.5">{selectedTime} – {endTime}</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">{tz.value}</p>
                </div>
              ) : (
                <p className="font-body text-body-sm text-on-surface-variant mt-2">Select a date and time to continue.</p>
              )}
            </div>

            <div className="flex items-start gap-3 rounded-2xl bg-surface-container-low px-4 py-3">
              <Sparkles className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <p className="font-body text-body-sm text-on-surface-variant">You&apos;ll get a calendar invite and meeting link instantly after booking.</p>
            </div>
          </aside>

          <section className="lg:col-span-8 rounded-[28px] bg-surface-container-lowest border border-outline-variant/70 shadow-sm p-5 sm:p-7 flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">Select a date &amp; time</h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">All times shown in your selected timezone.</p>
              </div>
              <label className="flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-low/70 px-3.5 py-2.5 shrink-0">
                <Globe className="h-4 w-4 text-primary" aria-hidden="true" />
                <select aria-label="Time zone" value={tz.value} onChange={(e) => onTzChange(e.target.value)} className="border-0 bg-transparent p-0 pr-7 font-label text-label-md text-on-surface focus:ring-0 cursor-pointer">
                  {TIMEZONES.map((t) => <option key={t.value} value={t.value}>{t.value}</option>)}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <div className="md:col-span-7 rounded-2xl border border-outline-variant/70 bg-surface-container-low/30 p-4 sm:p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-title text-title-lg text-on-surface">January 2027</p>
                    <p className="font-body text-label-sm text-on-surface-variant">Pick an available day</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" aria-label="Previous month" className="w-9 h-9 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low inline-flex items-center justify-center"><ChevronLeft className="h-4 w-4" aria-hidden="true" /></button>
                    <button type="button" aria-label="Next month" className="w-9 h-9 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low inline-flex items-center justify-center"><ChevronRight className="h-4 w-4" aria-hidden="true" /></button>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center font-label text-label-sm text-on-surface-variant pb-2">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d} className="py-1">{d}</span>)}
                </div>
                <div className="grid grid-cols-7 gap-1.5 text-center">
                  {DAYS.map((d, i) => {
                    if (!d) return <span key={`e-${i}`} className="h-10" />;
                    if (d.disabled) return <button key={d.day} type="button" disabled className="h-10 rounded-xl text-on-surface-variant/35 cursor-not-allowed font-label text-label-md">{d.day}</button>;
                    const active = selectedDate === d.date;
                    return (
                      <button key={d.day} type="button" onClick={() => pickDay(d)} aria-pressed={active} className={`h-10 rounded-xl font-label text-label-md font-semibold transition-all ${active ? 'bg-primary text-on-primary shadow-md shadow-primary/20 scale-[1.02]' : 'bg-primary-tint/50 text-primary hover:bg-primary hover:text-on-primary'}`}>{d.day}</button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-4 mt-4 border-t border-outline-variant/50 font-label text-label-sm text-on-surface-variant">
                  <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-primary-tint border border-primary/20" />Available</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-primary" />Selected</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-surface-container-high" />Unavailable</span>
                </div>
              </div>

              <div className="md:col-span-5 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-title text-title-md text-on-surface">{selectedDate}</p>
                    <p className="font-body text-label-sm text-on-surface-variant">Available slots</p>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-primary-tint/70 text-on-primary-tint px-2.5 py-1 font-label text-label-sm">{displaySlots.length} slots</span>
                </div>
                <div className="flex flex-col gap-2.5 max-h-[360px] overflow-y-auto pr-1">
                  {displaySlots.map((time) => {
                    const active = selectedTime === time;
                    return (
                      <button key={time} type="button" onClick={() => setSelectedTime(time)} aria-pressed={active} className={`w-full rounded-xl px-4 py-3.5 flex items-center justify-between font-label text-label-lg tabular-nums transition-all ${active ? 'border-2 border-primary bg-primary text-on-primary shadow-md shadow-primary/15' : 'border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary/50 hover:bg-primary-tint/20'}`}>
                        <span>{time}</span>
                        {active ? <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-on-primary/95"><CheckCircle2 className="h-4 w-4" aria-hidden="true" />Selected</span> : <span className="font-body text-body-sm text-on-surface-variant">45 min</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-5 border-t border-outline-variant/60">
              <p className="font-body text-body-sm text-on-surface-variant">Free cancellation and reschedule up to <span className="font-title text-on-surface">24 hours</span> before.</p>
              <button type="button" onClick={continueToDetails} disabled={!canContinue} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-7 py-3.5 font-label text-label-lg hover:bg-primary-container shadow-md shadow-primary/15 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>
      </main>

      <footer className="py-8 text-center font-label text-label-sm text-on-surface-variant">
        <span>Powered by <Link to="/" className="text-primary hover:underline">kofiLartey</Link> · Secure booking, no account required</span>
      </footer>
    </div>
  );
}
