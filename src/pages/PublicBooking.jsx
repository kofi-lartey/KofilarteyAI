import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BadgeCheck, CalendarCheck, CheckCircle2, Clock, ShieldCheck, Sparkles, Video } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getPublicStore } from '../lib/profileApi';
import { getPublicAvailability } from '../lib/bookingsApi';
import { DEFAULT_TIMEZONE, generateAvailableDays, defaultAvailability, dateKey, formatTime, zonedTimeToUtc, bookedKeys } from '../lib/bookingAvailability';

function addMinutes(timeStr, mins) {
  const [h, m] = timeStr.split(':').map(Number);
  const total = h * 60 + m + mins;
  const hh = Math.floor((total % (24 * 60)) / 60);
  const mm = total % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function startIsoFor({ dateKey: key, time, timeZone }) {
  const [y, m, d] = key.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  return zonedTimeToUtc(y, m, d, h, mi, timeZone).toISOString();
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
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [availability, setAvailability] = useState(defaultAvailability());
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [booked, setBooked] = useState(new Set());
  const [days, setDays] = useState([]);
  const [selected, setSelected] = useState(null); // { dateKey, time, startISO, label }

  useEffect(() => {
    let on = true;
    (async () => {
      try {
        setLoading(true);
        const r = await getPublicStore(handle);
        if (!on) return;
        if (!r.ok) { setError(r.error || 'Store not found.'); setLoading(false); return; }
        const s = r.data?.store || r.store || null;
        const ps = r.data?.products || r.products || [];
        const av = r.data?.store?.availability || r.data?.availability || r.availability || defaultAvailability();
        setStore(s);
        const bookingProducts = Array.isArray(ps) ? ps.filter((p) => p.type === 'booking') : [];
        setProducts(bookingProducts);
        setAvailability(av || defaultAvailability());

        const requested = searchParams.get('product');
        let pick = bookingProducts.find((p) => String(p._id) === String(requested));
        if (!pick && bookingProducts.length === 1) pick = bookingProducts[0];
        setSelectedProduct(pick);
      } catch (err) {
        setError(err.message || 'Failed to load store.');
      } finally {
        if (on) setLoading(false);
      }
    })();
    return () => { on = false; };
  }, [handle, searchParams]);

  useEffect(() => {
    if (!store || !selectedProduct) { setDays([]); setBooked(new Set()); return; }
    let on = true;
    (async () => {
      try {
        const tz = (store?.availability?.timezone) || DEFAULT_TIMEZONE;
        const from = new Date();
        const to = new Date(Date.now() + 60 * 24 * 3600 * 1000);
        const r = await getPublicAvailability(selectedProduct._id, { from: from.toISOString(), to: to.toISOString() });
        if (!on) return;
        const bookings = r.ok ? (r.data?.bookings || []) : [];
        const bookedSet = bookedKeys(bookings, tz, selectedProduct.duration || 60, (store?.availability?.bufferMinutes) || 15);
        const generated = generateAvailableDays({
          availability: store?.availability || defaultAvailability(),
          fromDate: from,
          daysAhead: 30,
        });
        const filtered = generated.map((day) => ({
          ...day,
          slots: day.slots.filter((s) => !bookedSet.has(`${day.dateKey}|${s}`)),
        })).filter((day) => day.slots.length);
        if (on) { setBooked(bookedSet); setDays(filtered); }
      } catch {
        if (on) setDays([]);
      }
    })();
    return () => { on = false; };
  }, [store, selectedProduct]);

  const tz = (store?.availability?.timezone) || DEFAULT_TIMEZONE;
  const coachName = store?.displayName || store?.name || handle;
  const coachAvatar = store?.avatar || store?.store?.avatar || null;
  const currency = store?.currency || "GBP";
  const fmtPrice = (p) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: currency }).format(Number(p || 0) / 100);

  const pickService = (p) => {
    setSelectedProduct(p);
    setSelected(null);
  };

  const pickSlot = (dateKeyStr, time, label) => {
    if (!selectedProduct) return;
    const next = { dateKey: dateKeyStr, time, startISO: startIsoFor({ dateKey: dateKeyStr, time, timeZone: tz }), label };
    setSelected(next);
    // Auto-advance to details after choosing a time slot.
    navigate(`/store/${handle}/book/details`, {
      state: {
        handle,
        product: {
          id: selectedProduct._id,
          title: selectedProduct.title,
          price: Number(selectedProduct.price || 0) / 100,
          priceMinor: Number(selectedProduct.price || 0),
          duration: selectedProduct.duration || 60,
          durationLabel: `${selectedProduct.duration || 60} min`,
          coachName,
          coachAvatar,
        },
        selectedDate: next.label,
        selectedTime: next.time,
        endTime: addMinutes(next.time, selectedProduct?.duration || 60),
        timezone: tz,
        startISO: next.startISO,
        service: selectedProduct.title,
        price: Number(selectedProduct.price || 0) / 100,
        priceMinor: Number(selectedProduct.price || 0),
        coachName,
        coachAvatar,
      },
    });
  };

  const canContinue = Boolean(selected);
  const endTime = selected ? addMinutes(selected.time, selectedProduct?.duration || 45) : '';
  const price = selectedProduct ? Number(selectedProduct.price || 0) / 100 : 0;

  const continueToDetails = () => {
    if (!canContinue || !selectedProduct) return;
    navigate(`/store/${handle}/book/details`, {
      state: {
        handle,
        product: {
          id: selectedProduct._id,
          title: selectedProduct.title,
          price,
          duration: selectedProduct.duration || 60,
          durationLabel: `${selectedProduct.duration || 60} min`,
          coachName,
          coachAvatar,
        },
        selectedDate: selected.label,
        selectedTime: selected.time,
        endTime,
        timezone: tz,
        startISO: selected.startISO,
        service: selectedProduct.title,
        price,
        coachName,
        coachAvatar,
      },
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] flex items-center justify-center">
        <p className="font-body text-body-md text-on-surface-variant">Loading booking page…</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] flex flex-col items-center justify-center p-6 text-center">
        <p className="font-body text-body-md text-error">{error}</p>
        <Link to={`/store/${handle}`} className="mt-4 inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 font-label text-label-md text-on-surface hover:bg-surface-container-low">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to store
        </Link>
      </div>
    );
  }
  if (!store) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] flex flex-col items-center justify-center p-6 text-center">
        <p className="font-body text-body-md text-on-surface-variant">Store not found.</p>
      </div>
    );
  }

  const bookingProducts = products;
  const noServices = bookingProducts.length === 0;

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body antialiased">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-40 right-[-120px] w-[360px] h-[360px] rounded-full bg-coral-tint blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-outline-variant/50 bg-[#FCFAFF]/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to={`/store/${handle}`} className="inline-flex items-center gap-2.5 min-w-0">
            {coachAvatar ? (
              <img src={coachAvatar} alt={coachName} className="w-8 h-8 rounded-lg object-cover border border-outline-variant/60 shadow-sm shrink-0" />
            ) : (
              <span className="w-8 h-8 rounded-lg bg-primary text-on-primary inline-flex items-center justify-center shadow-sm shrink-0 font-label text-label-sm">
                {(coachName || handle || 'S').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
              </span>
            )}
            <span className="font-headline text-title-lg text-on-surface tracking-tight truncate">{store.displayName || store.name || handle}</span>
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
            <p className="font-body text-body-md text-on-surface-variant mt-2 max-w-2xl">Pick a slot for your session. You&apos;ll confirm details and payment next.</p>
          </div>
        </div>

        {noServices ? (
          <div className="rounded-[28px] bg-surface-container-lowest border border-outline-variant/70 shadow-sm p-10 text-center">
            <p className="font-body text-body-md text-on-surface-variant">This store doesn&apos;t have any bookable services yet.</p>
            <Link to={`/store/${handle}`} className="mt-4 inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 font-label text-label-md text-on-surface hover:bg-surface-container-low">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to store
            </Link>
          </div>
        ) : null}

        {!noServices && !selectedProduct ? (
          <section className="rounded-[28px] bg-surface-container-lowest border border-outline-variant/70 shadow-sm p-8">
            <p className="font-body text-body-sm text-on-surface-variant mb-6">Choose the service you&apos;d like to book.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {bookingProducts.map((p) => (
                <button key={p._id} type="button" onClick={() => pickService(p)} className={`rounded-xl border p-5 flex flex-col gap-3 text-left transition-all ${selectedProduct?.id === p._id ? 'border-primary bg-primary-tint/20' : 'border-outline-variant bg-surface-container-lowest hover:border-primary/50'}`}>
                  <div>
                    <p className="font-title text-title-md text-on-surface">{p.title}</p>
                    <p className="font-label text-label-sm text-on-surface-variant">{p.description || 'Booking session'}</p>
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <span className="font-headline text-headline-md text-on-surface tabular-nums">{fmtPrice(p.price)}</span>
                    <span className="font-label text-label-sm text-on-surface-variant">{p.duration || 60} min</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {!noServices && selectedProduct ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-4 rounded-[28px] bg-surface-container-lowest border border-outline-variant/70 shadow-sm p-6 flex flex-col gap-6 lg:sticky lg:top-24">
              <div className="flex items-center gap-4">
                {coachAvatar ? (
                  <img src={coachAvatar} alt={coachName} className="w-14 h-14 rounded-2xl object-cover border border-outline-variant/60 shrink-0 shadow-md" />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary-container text-on-primary flex items-center justify-center font-headline text-title-md shrink-0 shadow-md">
                    {(coachName || 'S').split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-title text-title-lg text-on-surface truncate">{coachName}</p>
                    <BadgeCheck className="h-4 w-4 text-primary shrink-0" aria-label="Verified" />
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant">{store?.bio || store?.store?.bio || 'Service provider'}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-primary-tint/60 to-surface-container-low border border-primary/10 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-label text-label-sm text-primary uppercase tracking-wide">Session</p>
                    <h2 className="font-headline text-headline-sm text-on-surface mt-1">{selectedProduct.title}</h2>
                  </div>
                  <p className="font-headline text-headline-md text-on-surface tabular-nums">{fmtPrice(selectedProduct.price)}</p>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant mt-3">{selectedProduct.description || ''}</p>
                <div className="mt-4 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2.5 font-body text-body-sm text-on-surface"><Clock className="h-4 w-4 text-primary" aria-hidden="true" />{selectedProduct.duration || 60} minutes</div>
                  <div className="flex items-center gap-2.5 font-body text-body-sm text-on-surface"><Video className="h-4 w-4 text-primary" aria-hidden="true" />Google Meet link after confirmation</div>
                  <div className="flex items-center gap-2.5 font-body text-body-sm text-on-surface"><CalendarCheck className="h-4 w-4 text-primary" aria-hidden="true" />Free reschedule up to 24h before</div>
                </div>
              </div>

              <div className="rounded-2xl border border-outline-variant/70 bg-surface-container-low/50 p-4">
                <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Your selection</p>
                {selected ? (
                  <div className="mt-2">
                    <p className="font-title text-title-lg text-on-surface">{selected.label}</p>
                    <p className="font-headline text-headline-sm text-primary tabular-nums mt-0.5">{selected.time} – {endTime}</p>
                    <p className="font-body text-body-sm text-on-surface-variant mt-1">{tz}</p>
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
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-title text-title-lg text-on-surface">Available dates</p>
                  <p className="font-body text-label-sm text-on-surface-variant">Slots shown in {tz}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {days.map((day) => (
                  <div key={day.dateKey} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <p className="font-title text-title-sm text-on-surface">{day.label}</p>
                      <span className="font-label text-label-xs text-on-surface-variant">{day.slots.length} slots</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {day.slots.map((time) => (
                        <button key={time} type="button" onClick={() => pickSlot(day.dateKey, time, day.label)} aria-pressed={selected?.dateKey === day.dateKey && selected?.time === time} className={`px-3 py-2 rounded-lg text-xs font-label transition-all ${selected?.dateKey === day.dateKey && selected?.time === time ? 'bg-primary text-on-primary' : 'border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary/50 hover:bg-primary-tint/20'}`}>
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                {days.length === 0 && (
                  <p className="col-span-full font-body text-body-sm text-on-surface-variant text-center py-8">No available slots in the next 30 days. Try another date or service.</p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2 border-t border-outline-variant/60">
                <p className="font-body text-body-sm text-on-surface-variant">
                  {selected ? `Selected: ${selected.label} at ${selected.time} (${tz})` : 'Select a date and time, then continue.'}
                </p>
                <button
                  type="button"
                  onClick={continueToDetails}
                  disabled={!canContinue}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-md hover:bg-primary-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                >
                  <span>Continue to details</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </section>
          </div>
          ) : null}
        </main>

      <footer className="py-8 text-center font-label text-label-sm text-on-surface-variant">
        <span>Powered by <Link to="/" className="text-primary hover:underline">kofiLartey</Link> · Secure booking, no account required</span>
      </footer>
    </div>
  );
}
