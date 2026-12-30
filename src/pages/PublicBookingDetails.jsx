import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BadgeCheck, Calendar, CheckCircle2, Clock, CreditCard, Globe, Lock, Mail, ShieldCheck, Sparkles, User, Video } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';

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

export default function PublicBookingDetails() {
  const { handle = 'kofi' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const booking = useMemo(() => ({
    handle,
    selectedDate: location.state?.selectedDate || 'Thu, 7 Jan 2027',
    selectedTime: location.state?.selectedTime || '14:00',
    endTime: location.state?.endTime || '14:45',
    timezone: location.state?.timezone || 'Europe/London (GMT)',
    service: location.state?.service || '1:1 Coaching Call',
    duration: location.state?.duration || '45 min',
    price: location.state?.price || 60,
    coachName: location.state?.coachName || 'Kofi Lartey',
  }), [handle, location.state]);

  const [name, setName] = useState(location.state?.name || '');
  const [email, setEmail] = useState(location.state?.email || '');
  const [note, setNote] = useState(location.state?.note || '');
  const [marketing, setMarketing] = useState(Boolean(location.state?.marketing));
  const [paying, setPaying] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const nameOk = name.trim().length >= 2;
  const canPay = nameOk && emailOk && !paying;

  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!nameOk || !emailOk || paying) return;
    setPaying(true);
    window.setTimeout(() => {
      navigate(`/store/${handle}/book/confirmed`, {
        state: { ...booking, name: name.trim(), email: email.trim(), note: note.trim(), marketing },
        replace: true,
      });
    }, 900);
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
          <div className="hidden md:block"><Stepper step={2} /></div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint/70 text-on-primary-tint px-3 py-1.5 font-label text-label-sm">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Secure checkout</span>
            <span className="sm:hidden">Secure</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <div className="md:hidden mb-6"><Stepper step={2} /></div>
        <Link to={`/store/${handle}/book`} state={booking} className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors mb-4">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to time selection</span>
        </Link>

        <div className="mb-6">
          <p className="font-label text-label-md text-primary uppercase tracking-wide">Your details</p>
          <h1 className="font-display text-[34px] leading-[40px] sm:text-display-md text-on-surface tracking-tight mt-1">Confirm and book</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2 max-w-2xl">Add your details and complete payment. Your invite arrives instantly.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 rounded-[28px] bg-surface-container-lowest border border-outline-variant/70 shadow-sm p-5 sm:p-7">
            <form className="flex flex-col gap-6" onSubmit={submit}>
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">Contact details</h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">We&apos;ll send your booking confirmation and meeting link here.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">Full name</span>
                    <div className="relative">
                      <User className="h-4 w-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Morgan" autoComplete="name" className={`w-full rounded-xl border bg-surface-container-lowest pl-10 pr-4 py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:ring-0 outline-none transition-colors ${touched && !nameOk ? 'border-error' : 'border-outline-variant focus:border-primary'}`} />
                    </div>
                    {touched && !nameOk ? <span className="font-body text-label-sm text-error">Enter your full name.</span> : null}
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">Email address</span>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" className={`w-full rounded-xl border bg-surface-container-lowest pl-10 pr-4 py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:ring-0 outline-none transition-colors ${touched && !emailOk ? 'border-error' : 'border-outline-variant focus:border-primary'}`} />
                    </div>
                    {touched && !emailOk ? <span className="font-body text-label-sm text-error">Enter a valid email address.</span> : null}
                  </label>
                </div>
              </div>

              <div className="border-t border-outline-variant/60 pt-6">
                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-on-surface">What would you like help with?</span>
                    <span className="font-body text-label-sm text-on-surface-variant">Optional</span>
                  </div>
                  <textarea rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Share your goal, role target, or a link to your CV/LinkedIn..." className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 font-body text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:ring-0 outline-none resize-none" />
                </label>
              </div>

              <div className="border-t border-outline-variant/60 pt-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-headline text-headline-sm text-on-surface">Payment</h2>
                    <p className="font-body text-body-sm text-on-surface-variant mt-1">Secure payment. You won&apos;t be charged until you confirm.</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low border border-outline-variant/60 px-3 py-1.5 font-label text-label-sm text-on-surface-variant"><Lock className="h-3.5 w-3.5" aria-hidden="true" />SSL secure</span>
                </div>
                <div className="rounded-2xl border border-outline-variant bg-surface-container-low/30 overflow-hidden">
                  <div className="flex items-center px-4 py-3.5 border-b border-outline-variant/60 bg-surface-container-lowest">
                    <CreditCard className="h-4 w-4 text-on-surface-variant mr-3" aria-hidden="true" />
                    <input type="text" defaultValue="4242 4242 4242 4242" placeholder="Card number" aria-label="Card number" className="w-full min-w-0 border-0 bg-transparent p-0 font-mono text-[15px] text-on-surface placeholder:text-on-surface-variant/50 focus:ring-0 outline-none" />
                    <span className="ml-3 font-label text-label-sm text-on-surface-variant shrink-0">VISA</span>
                  </div>
                  <div className="grid grid-cols-2 divide-x divide-outline-variant/60 bg-surface-container-lowest">
                    <input type="text" defaultValue="09 / 28" placeholder="MM / YY" aria-label="Expiry date" className="w-full border-0 bg-transparent px-4 py-3.5 font-mono text-[15px] text-on-surface placeholder:text-on-surface-variant/50 focus:ring-0 outline-none" />
                    <input type="text" defaultValue="482" placeholder="CVC" aria-label="Security code" className="w-full border-0 bg-transparent px-4 py-3.5 font-mono text-[15px] text-on-surface placeholder:text-on-surface-variant/50 focus:ring-0 outline-none" />
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-0.5 rounded border-outline-variant text-primary focus:ring-primary" />
                <span className="font-body text-body-sm text-on-surface-variant">Send me occasional career tips and updates from Kofi Lartey. No spam, unsubscribe anytime.</span>
              </label>

              <button type="submit" disabled={!canPay} className="mt-1 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-gutter-lg py-4 font-label text-label-lg hover:bg-primary-container shadow-md shadow-primary/15 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
                {paying ? <span className="inline-flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" aria-hidden="true" />Confirming booking...</span> : <><Lock className="h-4 w-4" aria-hidden="true" /><span>Pay £{booking.price} &amp; confirm booking</span></>}
              </button>
              <p className="text-center font-body text-label-sm text-on-surface-variant flex items-center justify-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />Payments are encrypted and secure</p>
            </form>
          </section>

          <aside className="lg:col-span-5 rounded-[28px] bg-surface-container-lowest border border-outline-variant/70 shadow-sm p-6 flex flex-col gap-5 lg:sticky lg:top-24">
            <h2 className="font-headline text-headline-sm text-on-surface">Booking summary</h2>
            <div className="flex items-center gap-4 pb-5 border-b border-outline-variant/60">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary-container text-on-primary flex items-center justify-center font-label text-label-md shrink-0">KL</div>
              <div className="flex-1 min-w-0">
                <p className="font-title text-title-md text-on-surface">{booking.service}</p>
                <p className="font-body text-body-sm text-on-surface-variant">with {booking.coachName} · {booking.duration}</p>
              </div>
            </div>

            <div className="rounded-2xl bg-surface-container-low/60 border border-outline-variant/60 p-4 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <Calendar className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                <div><p className="font-label text-label-sm text-on-surface-variant">Date</p><p className="font-title text-title-md text-on-surface">{booking.selectedDate}</p></div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                <div><p className="font-label text-label-sm text-on-surface-variant">Time</p><p className="font-title text-title-md text-on-surface tabular-nums">{booking.selectedTime} – {booking.endTime}</p></div>
              </div>
              <div className="flex items-start gap-3">
                <Globe className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                <div><p className="font-label text-label-sm text-on-surface-variant">Timezone</p><p className="font-body text-body-sm text-on-surface">{booking.timezone}</p></div>
              </div>
              <div className="flex items-start gap-3">
                <Video className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                <div><p className="font-label text-label-sm text-on-surface-variant">Location</p><p className="font-body text-body-sm text-on-surface">Google Meet (link sent after booking)</p></div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <div className="flex items-center justify-between font-body text-body-sm"><span className="text-on-surface-variant">Session fee</span><span className="text-on-surface tabular-nums">£{booking.price}.00</span></div>
              <div className="flex items-center justify-between font-body text-body-sm"><span className="text-on-surface-variant">Booking fee</span><span className="text-primary font-label">Free</span></div>
            </div>
            <div className="pt-4 border-t border-outline-variant/60 flex items-center justify-between">
              <span className="font-title text-title-lg text-on-surface">Total</span>
              <span className="font-headline text-headline-md text-on-surface tabular-nums">£{booking.price}.00</span>
            </div>

            <div className="rounded-2xl bg-primary-tint/40 border border-primary/10 p-4 flex items-start gap-3">
              <Sparkles className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-title text-title-md text-on-surface">What happens next</p>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">You&apos;ll receive a confirmation email with your Google Meet link and a calendar invite.</p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="py-8 text-center font-label text-label-sm text-on-surface-variant">
        <span>Powered by <Link to="/" className="text-primary hover:underline">kofiLartey</Link> · Secure booking, no account required</span>
      </footer>
    </div>
  );
}
