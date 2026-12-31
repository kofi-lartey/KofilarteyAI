import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Calendar, CalendarDays, CheckCircle2, Clock, Copy, Globe, Mail, ShieldCheck, Video, X } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { createPublicBooking } from '../lib/bookingsApi';
import { initializeBookingCheckout } from '../lib/paymentsApi';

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

function fmtPrice(p, currency = 'GBP') {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(Number(p || 0) / 100);
}

export default function PublicBookingDetails() {
  const { handle = 'kofi' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', note: '' });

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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!booking) navigate(`/store/${handle}/book`, { replace: true });
  }, [booking, navigate, handle]);

  const start = useMemo(() => {
    if (!booking) return null;
    if (booking.startISO) return new Date(booking.startISO);
    return new Date(`${booking.selectedDate} ${booking.selectedTime} ${booking.timezone.includes('GMT') ? 'GMT' : ''}`);
  }, [booking]);

  const end = useMemo(() => {
    if (!start) return null;
    return new Date(start.getTime() + (booking?.durationMinutes || booking?.duration || 60) * 60000);
  }, [start, booking]);

  const meetingLink = `https://meet.kofilartey.com/${handle}-${booking?._id || 'session'}`;

  const handleChange = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!booking) return;
    if (!form.name || form.name.trim().length < 2) { setError('Please enter your name.'); return; }
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setError('Please enter a valid email.'); return; }
    const amountMinor = Math.round(Number(booking.product?.priceMinor ?? (booking.product?.price != null ? booking.product.price * 100 : (booking.price || 0) * 100)) || 0);
    setSubmitting(true);
    try {
      if (amountMinor > 0) {
        const pending = {
          handle,
          coachName: booking.product?.coachName || booking.coachName || 'Provider',
          coachAvatar: booking.product?.coachAvatar || booking.coachAvatar || null,
          timezone: booking.timezone,
          selectedDate: booking.selectedDate,
          selectedTime: booking.selectedTime,
          endTime: booking.endTime,
          service: booking.product?.title || booking.service || 'Session',
          price: amountMinor,
          duration: booking.product?.durationLabel || booking.duration,
          startISO: booking.startISO,
          product: { ...booking.product, priceMinor: amountMinor },
          customerEmail: form.email.trim(),
          customerName: form.name.trim(),
        };
        try { sessionStorage.setItem('kl:last-booking-pending', JSON.stringify(pending)); } catch {}
        const r = await initializeBookingCheckout({
          storeHandle: handle,
          productId: booking.product?.id,
          date: booking.startISO,
          time: booking.selectedTime,
          name: form.name.trim(),
          email: form.email.trim(),
          note: form.note.trim(),
        });
        const authUrl = r?.data?.authorizationUrl || r?.authorizationUrl;
        if (!r.ok || !authUrl) { setError(r.error || 'Could not start Paystack payment.'); setSubmitting(false); return; }
        window.location.assign(authUrl);
        return;
      }

      const r = await createPublicBooking({
        storeHandle: handle,
        productId: booking.product?.id,
        date: booking.startISO,
        time: booking.selectedTime,
        name: form.name.trim(),
        email: form.email.trim(),
        note: form.note.trim(),
      });
      if (!r.ok) { setError(r.error || 'Booking failed.'); setSubmitting(false); return; }
      const created = r.data?.booking || {};
      const confirmed = {
        ...created,
        handle,
        coachName: booking.product?.coachName || booking.coachName || 'Provider',
        coachAvatar: booking.product?.coachAvatar || booking.coachAvatar || null,
        timezone: booking.timezone,
        selectedDate: booking.selectedDate,
        selectedTime: booking.selectedTime,
        endTime: booking.endTime,
        service: booking.product?.title || booking.service || 'Session',
        price: amountMinor,
        duration: booking.product?.durationLabel || booking.duration,
        startISO: booking.startISO,
      };
      try { sessionStorage.setItem('kl:last-booking', JSON.stringify(confirmed)); } catch {}
      setSaved(true);
      navigate(`/store/${handle}/book/confirmed`, { state: confirmed, replace: true });
    } catch (err) {
      setError(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!booking) return null;

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body antialiased">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-56 right-[-120px] w-[320px] h-[320px] rounded-full bg-coral-tint blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-outline-variant/50 bg-[#FCFAFF]/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to={`/store/${handle}`} className="inline-flex items-center gap-2.5 min-w-0">
            {(booking.coachAvatar || booking.product?.coachAvatar) ? (
              <img src={booking.coachAvatar || booking.product?.coachAvatar} alt={booking.coachName} className="w-8 h-8 rounded-lg object-cover border border-outline-variant/60 shadow-sm shrink-0" />
            ) : (
              <span className="w-8 h-8 rounded-lg bg-primary text-on-primary inline-flex items-center justify-center shadow-sm shrink-0 font-label text-label-sm">
                {(booking.coachName || handle || 'S').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
              </span>
            )}
            <span className="font-headline text-title-lg text-on-surface tracking-tight truncate">{booking.coachName || booking.product?.coachName || handle}</span>
          </Link>
          <div className="hidden md:block"><Stepper step={2} /></div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint/70 text-on-primary-tint px-3 py-1.5 font-label text-label-sm">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Your details</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <div className="md:hidden mb-8"><Stepper step={2} /></div>

        <div className="flex flex-col items-center text-center mb-8">
          <p className="font-label text-label-md text-primary uppercase tracking-wide mt-5">Step 2 of 3</p>
          <h1 className="font-display text-[36px] leading-[42px] sm:text-display-md text-on-surface tracking-tight mt-2">Confirm your session</h1>
          <p className="font-body text-body-lg text-on-surface-variant mt-3 max-w-xl">
            Enter your details to confirm <span className="font-title text-on-surface">{booking.service || booking.product?.title}</span> with <span className="font-title text-on-surface">{booking.coachName}</span>.
          </p>
        </div>

        <section className="rounded-[28px] bg-surface-container-lowest border border-outline-variant/70 shadow-sm p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center shrink-0"><Calendar className="h-4 w-4" aria-hidden="true" /></div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Date</p>
                  <p className="font-title text-title-md text-on-surface">{booking.selectedDate}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center shrink-0"><Clock className="h-4 w-4" aria-hidden="true" /></div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Time</p>
                  <p className="font-title text-title-md text-on-surface tabular-nums">{booking.selectedTime} – {booking.endTime}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center shrink-0"><Globe className="h-4 w-4" aria-hidden="true" /></div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Time zone</p>
                  <p className="font-title text-title-md text-on-surface">{booking.timezone}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center shrink-0"><Video className="h-4 w-4" aria-hidden="true" /></div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Where</p>
                  <p className="font-title text-title-md text-on-surface">Google Meet</p>
                  <p className="font-body text-body-sm text-on-surface-variant">Link included below and in your email</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center shrink-0"><ShieldCheck className="h-4 w-4" aria-hidden="true" /></div>
                <div>
                  <p className="font-label text-label-sm text-on-surface-variant">Amount</p>
                  <p className="font-title text-title-md text-on-surface">{fmtPrice(booking.price)}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-[28px] bg-surface-container-lowest border border-outline-variant/70 shadow-sm p-6 sm:p-8">
          <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide mb-4">Your details</p>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2">
              <label className="font-label text-label-sm text-on-surface">Full name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange('name')}
                placeholder="e.g. Alex Rivera"
                className="rounded border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <label className="font-label text-label-sm text-on-surface">Email address</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                placeholder="e.g. alex@example.com"
                className="rounded border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <label className="font-label text-label-sm text-on-surface">Anything to prepare?</label>
              <textarea
                name="note"
                value={form.note}
                onChange={handleChange('note')}
                rows={3}
                placeholder="e.g. Focus on interview questions for product manager roles"
                className="rounded border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="sm:col-span-2 flex items-end">
              <button
                type="submit"
                disabled={submitting}
                onClick={() => setError('')}
                className={`inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 font-label text-label-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${submitting ? 'bg-surface-container-high text-on-surface-variant/50' : 'bg-primary text-on-primary hover:bg-primary-container shadow-md shadow-primary/15'}`}
              >
                {submitting ? 'Confirming…' : `Confirm &amp; pay ${fmtPrice(booking.price)}`}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
          {error && <p className="mt-3 font-body text-body-sm text-error">{error}</p>}
        </section>

        {!saved && (
          <div className="mt-8 rounded-xl border border-outline-variant/60 bg-surface-container-low/40 p-5 text-center">
            <p className="font-body text-body-sm text-on-surface-variant">Payments are processed securely. Your session is held once you confirm.</p>
          </div>
        )}
      </main>

      <footer className="py-8 text-center font-label text-label-sm text-on-surface-variant">
        <span>Powered by <Link to="/" className="text-primary hover:underline">kofiLartey</Link> · Secure booking, no account required</span>
      </footer>
    </div>
  );
}
