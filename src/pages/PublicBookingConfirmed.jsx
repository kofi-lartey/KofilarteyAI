import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Calendar, CalendarDays, CheckCircle2, Clock, Copy, Globe, Mail, ShieldCheck, Video, X } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { cancelPublicBooking } from '../lib/bookingsApi';
import { verifyBookingCheckout } from '../lib/paymentsApi';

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

function buildGoogleCalendarUrl({ title, details, location, start, end }) {
  const fmt = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const params = new URLSearchParams({ action: 'TEMPLATE', text: title, details, location, dates: `${fmt(start)}/${fmt(end)}` });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function downloadIcs({ title, details, location, start, end }) {
  const fmt = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kofiLartey//Booking//EN', 'BEGIN:VEVENT',
    `UID:${Date.now()}@kofilartey`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
    `SUMMARY:${title}`, `DESCRIPTION:${details}`, `LOCATION:${location}`, 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'kofi-booking.ics'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

function fmtPrice(p, currency = 'GBP') {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(Number(p || 0) / 100);
}

export default function PublicBookingConfirmed() {
  const { handle = 'kofi' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [cancelError, setCancelError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [searchParams] = useSearchParams();

  const state = location.state || {};
  const stored = (() => {
    try { return JSON.parse(sessionStorage.getItem('kl:last-booking') || 'null'); } catch { return null; }
  })();

  const booking = useMemo(() => {
    const b = state || stored || {};
    if (!b.selectedDate) return null;
    return {
      ...b,
      coachName: b.coachName || 'Provider',
      duration: b.durationLabel || `${b.duration || 60} min`,
      price: Number(b.price || 0),
    };
  }, [state, stored]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);
  useEffect(() => {
    if (!booking) navigate(`/store/${handle}/book`, { replace: true });
  }, [booking, navigate, handle]);

  const start = useMemo(() => {
    if (!booking) return null;
    if (booking.startISO) return new Date(booking.startISO);
    return new Date(`${booking.selectedDate} ${booking.selectedTime} ${booking.timezone.includes('GMT') ? 'GMT' : ''}`);
  }, [booking]);

  const durationMinutes = useMemo(() => {
    if (!booking) return 45;
    const m = Number(booking.durationMinutes ?? booking.duration?.match(/\d+/)?.[0] ?? 60);
    return Number.isFinite(m) ? m : 60;
  }, [booking]);

  const end = useMemo(() => (start ? new Date(start.getTime() + durationMinutes * 60000) : null), [start, durationMinutes]);

  const meetingLink = `https://meet.kofilartey.com/${handle}-${booking?._id || 'session'}`;

  const copyLink = async () => {
    try { await navigator.clipboard.writeText(meetingLink); } catch {
      const ta = document.createElement('textarea'); ta.value = meetingLink; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleCancel = async () => {
    if (!booking || !booking._id || !booking.customerEmail) return;
    setCancelError('');
    try {
      await cancelPublicBooking(booking._id, booking.customerEmail);
      setCancelled(true);
      setCancelOpen(false);
      try {
        const updated = { ...booking, status: 'cancelled' };
        sessionStorage.setItem('kl:last-booking', JSON.stringify(updated));
      } catch {}
    } catch (err) {
      setCancelError(err.message || 'Could not cancel. Please try again.');
    }
  };

  if (!booking) return null;

  const calEvent = {
    title: `${booking.service} with ${booking.coachName}`,
    details: `Meeting link: ${meetingLink}\nTime: ${booking.selectedDate} ${booking.selectedTime} (${booking.timezone})`,
    location: meetingLink,
    start: start || new Date(),
    end: end || new Date(),
  };

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body antialiased">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-56 right-[-120px] w-[320px] h-[320px] rounded-full bg-coral-tint blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-outline-variant/50 bg-[#FCFAFF]/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to={`/store/${handle}`} className="inline-flex items-center gap-2.5 min-w-0">
            {booking.coachAvatar ? (
              <img src={booking.coachAvatar} alt={booking.coachName} className="w-8 h-8 rounded-lg object-cover border border-outline-variant/60 shadow-sm shrink-0" />
            ) : (
              <span className="w-8 h-8 rounded-lg bg-primary text-on-primary inline-flex items-center justify-center shadow-sm shrink-0 font-label text-label-sm">
                {(booking.coachName || handle || 'S').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
              </span>
            )}
            <span className="font-headline text-title-lg text-on-surface tracking-tight truncate">{booking.coachName}</span>
          </Link>
          <div className="hidden md:block"><Stepper step={3} /></div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint/70 text-on-primary-tint px-3 py-1.5 font-label text-label-sm">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span className={cancelled ? 'hidden' : undefined}>Confirmed</span>
            <span className={cancelled ? undefined : 'hidden text-error'}>Updated</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <div className="md:hidden mb-8"><Stepper step={3} /></div>

        <div className="flex flex-col items-center text-center mb-8">
          <div className={`w-16 h-16 rounded-full inline-flex items-center justify-center shadow-sm ${cancelled ? 'bg-surface-container text-on-surface-variant' : 'bg-primary-tint text-primary'}`}>
            {cancelled ? <X className="h-8 w-8" aria-hidden="true" /> : <CheckCircle2 className="h-9 w-9" aria-hidden="true" />}
          </div>
          <p className="font-label text-label-md text-primary uppercase tracking-wide mt-5">{cancelled ? 'Booking updated' : 'Booking confirmed'}</p>
          <h1 className="font-display text-[36px] leading-[42px] sm:text-display-md text-on-surface tracking-tight mt-2">{cancelled ? 'Your session was cancelled' : "You're all set!"}</h1>
          <p className="font-body text-body-lg text-on-surface-variant mt-3 max-w-xl">
            {cancelled
              ? `A refund of ${fmtPrice(booking.price)} will be issued to your original payment method.`
              : <>We&apos;ve sent a confirmation and calendar invite to <span className="font-title text-on-surface">{booking.customerEmail || booking.email || 'your email'}</span>.</>}
          </p>
        </div>

        <section className="rounded-[28px] bg-surface-container-lowest border border-outline-variant/70 shadow-[0_20px_60px_-24px_rgba(124,58,237,0.25)] overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-outline-variant/60 bg-gradient-to-br from-primary-tint/30 via-surface-container-lowest to-coral-tint/20">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
              <div className="flex items-center gap-4">
                {booking.coachAvatar ? (
                  <img src={booking.coachAvatar} alt={booking.coachName} className="w-14 h-14 rounded-2xl object-cover border border-outline-variant/60 shrink-0" />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary-container text-on-primary flex items-center justify-center font-headline text-title-md shrink-0">
                    {booking.coachName ? booking.coachName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2) : 'KL'}
                  </div>
                )}
                <div>
                  <p className="font-headline text-headline-sm text-on-surface">{booking.service}</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-0.5">with {booking.coachName} · {booking.duration}</p>
                </div>
              </div>
              <span className={`inline-flex items-center self-start gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-sm ${cancelled ? 'bg-surface-container text-on-surface-variant' : 'bg-primary-tint text-on-primary-tint'}`}>
                {cancelled ? 'Refunded' : <><CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />Paid {fmtPrice(booking.price)}</>}
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center shrink-0"><Calendar className="h-4 w-4" aria-hidden="true" /></div>
                <div><p className="font-label text-label-sm text-on-surface-variant">Date</p><p className="font-title text-title-md text-on-surface">{booking.selectedDate}</p></div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center shrink-0"><Clock className="h-4 w-4" aria-hidden="true" /></div>
                <div><p className="font-label text-label-sm text-on-surface-variant">Time</p><p className="font-title text-title-md text-on-surface tabular-nums">{booking.selectedTime} – {booking.endTime} <span className="font-body text-body-sm text-on-surface-variant">({booking.timezone})</span></p></div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center shrink-0"><Globe className="h-4 w-4" aria-hidden="true" /></div>
                <div><p className="font-label text-label-sm text-on-surface-variant">Where</p><p className="font-title text-title-md text-on-surface">Google Meet</p><p className="font-body text-body-sm text-on-surface-variant">Link included below and in your email</p></div>
              </div>
            </div>

            {!cancelled ? (
              <div className="rounded-2xl border border-outline-variant/70 bg-surface-container-low/50 p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-surface-container-lowest border border-outline-variant/60 text-primary inline-flex items-center justify-center shrink-0"><Video className="h-4 w-4" aria-hidden="true" /></div>
                  <div className="min-w-0">
                    <p className="font-label text-label-sm text-on-surface-variant">Meeting link</p>
                    <p className="font-mono text-[13px] leading-5 text-primary break-all mt-0.5">{meetingLink}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={copyLink} className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>{copied ? 'Copied!' : 'Copy link'}</span>
                  </button>
                  <a href={meetingLink} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-4 py-2.5 font-label text-label-md hover:bg-primary-container transition-colors">
                    Open Meet
                  </a>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-outline-variant/70 bg-surface-container-low/50 p-5 flex items-center">
                <p className="font-body text-body-sm text-on-surface-variant">This session has been cancelled. You can pick a new time whenever you&apos;re ready.</p>
              </div>
            )}
          </div>

          {!cancelled ? (
            <div className="px-6 sm:px-8 pb-6 sm:pb-8">
              <div className="rounded-2xl border border-outline-variant/60 bg-surface-container-low/30 p-5">
                <p className="font-title text-title-md text-on-surface">Add to your calendar</p>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">Don&apos;t miss it — save the session to your calendar.</p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <a href={buildGoogleCalendarUrl(calEvent)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
                    <Calendar className="h-4 w-4 text-primary" aria-hidden="true" />Google Calendar
                  </a>
                  <button type="button" onClick={() => downloadIcs(calEvent)} className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
                    <CalendarDays className="h-4 w-4 text-primary" aria-hidden="true" />Apple / Outlook (.ics)
                  </button>
                  <a href={`mailto:?subject=${encodeURIComponent(calEvent.title)}&body=${encodeURIComponent(`${booking.selectedDate} ${booking.selectedTime} (${booking.timezone})\n${meetingLink}`)}`} className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
                    <Mail className="h-4 w-4 text-primary" aria-hidden="true" />Email reminder
                  </a>
                </div>
              </div>
            </div>
          ) : null}

          <div className="px-6 sm:px-8 py-5 border-t border-outline-variant/60 bg-surface-container-low/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-title text-title-md text-on-surface">Need to make a change?</p>
              <p className="font-body text-body-sm text-on-surface-variant">Reschedule or cancel up to 24 hours before the session.</p>
            </div>
            {!cancelled ? (
              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/store/${handle}/book?product=${booking.product?.id || ''}`} state={location.state} className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
                  <Clock className="h-4 w-4" aria-hidden="true" />Reschedule
                </Link>
                <button type="button" onClick={() => setCancelOpen((v) => !v)} className="inline-flex items-center justify-center gap-2 rounded-full border border-error/25 bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-error hover:bg-error-container/30 transition-colors">
                  Cancel booking
                </button>
              </div>
            ) : (
              <Link to={`/store/${handle}/book`} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-md hover:bg-primary-container transition-colors">Book a new time</Link>
            )}
          </div>

          {cancelOpen && !cancelled ? (
            <div className="mx-6 sm:mx-8 mb-6 rounded-2xl bg-error-container/30 border border-error/20 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="font-body text-body-sm text-on-error-container">Cancel this booking and issue a full <span className="font-title">{fmtPrice(booking.price)}</span> refund?{cancelError ? <><br /><span className="font-label text-label-sm text-error mt-1">{cancelError}</span></> : null}</p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setCancelOpen(false)} className="rounded-full px-4 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">Keep booking</button>
                <button type="button" onClick={handleCancel} className="rounded-full bg-error text-on-error px-4 py-2 font-label text-label-sm hover:opacity-90">Confirm cancel</button>
              </div>
            </div>
          ) : null}
        </section>

        <div className="mt-8 text-center">
          <Link to={`/store/${handle}`} className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to {booking.coachName}&apos;s store</span>
          </Link>
        </div>
      </main>

      <footer className="py-8 text-center font-label text-label-sm text-on-surface-variant">
        <span>Powered by <Link to="/" className="text-primary hover:underline">kofiLartey</Link> · Secure booking, no account required</span>
      </footer>
    </div>
  );
}
