import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  Mail,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { PRODUCTS, downloadText, formatMoney } from '../data/storeProducts';

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-outline-variant/70 rounded-2xl bg-surface-container-lowest overflow-hidden">
      <button type="button" onClick={() => setOpen((v) => !v)} className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-surface-container-low/50 transition-colors">
        <span className="font-title text-title-md text-on-surface">{q}</span>
        <ChevronDown className={`h-5 w-5 text-on-surface-variant shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open ? <div className="px-5 pb-5 -mt-1"><p className="font-body text-body-md text-on-surface-variant leading-7">{a}</p></div> : null}
    </div>
  );
}

function DeliveryPill({ icon: Icon, title, text }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-outline-variant/60 bg-surface-container-lowest/80 p-4">
      <div className="w-10 h-10 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </div>
      <div>
        <p className="font-title text-title-md text-on-surface">{title}</p>
        <p className="font-body text-body-sm text-on-surface-variant mt-0.5">{text}</p>
      </div>
    </div>
  );
}

export default function PublicProductLanding() {
  // shared data
  const { handle = 'kofi', slug } = useParams();
  const navigate = useNavigate();
  const product = PRODUCTS[slug];
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadConsent, setLeadConsent] = useState(false);
  const [leadTouched, setLeadTouched] = useState(false);
  const [leadSubmitting, setLeadSubmitting] = useState(false);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [slug]);
  useEffect(() => {
    if (product) document.title = `${product.title} | kofiLartey`;
  }, [product]);

  const related = useMemo(() => Object.values(PRODUCTS).filter((p) => p.slug !== slug).slice(0, 2), [slug]);

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[28px] border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm">
          <h1 className="font-headline text-headline-md text-on-surface">Product not found</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2">This product page isn't available.</p>
          <Link to={`/store/${handle}`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-label text-label-md hover:bg-primary-container">Back to store</Link>
        </div>
      </div>
    );
  }

  const Icon = product.icon || FileText;
  const leadEmailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(leadEmail.trim());
  const leadNameOk = leadName.trim().length >= 2;
  const canGetFree = leadNameOk && leadEmailOk && !leadSubmitting;


  const handleFreeSubmit = (e) => {
    e.preventDefault();
    setLeadTouched(true);
    if (!leadNameOk || !leadEmailOk || leadSubmitting) return;
    setLeadSubmitting(true);
    window.setTimeout(() => {
      setLeadSubmitting(false);
      setSuccess({ name: leadName.trim(), email: leadEmail.trim(), mode: 'free' });
      downloadText(product.downloadName, product.downloadContent);
      window.setTimeout(() => document.getElementById('delivery-success')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
    }, 700);
  };

  const scrollToBuy = () => {
    if (product.type === 'free') {
      document.getElementById('get-free')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate(`/store/${handle}/products/${product.slug}/checkout`);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body antialiased selection:bg-primary-tint selection:text-on-primary-tint">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-48 right-[-120px] w-[360px] h-[360px] rounded-full bg-coral-tint blur-3xl" />
        <div className="absolute bottom-40 left-1/4 w-[280px] h-[280px] rounded-full bg-primary-tint/60 blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-outline-variant/50 bg-[#FCFAFF]/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to={`/store/${handle}`} className="inline-flex items-center min-w-0" aria-label="kofiLartey home">
            <img src="/kofilartey-logo.png" alt="kofiLartey" className="h-8 w-auto" draggable="false" />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to={`/store/${handle}`} className="hidden sm:inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />Store
            </Link>
            <button type="button" onClick={scrollToBuy} className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-4 sm:px-5 py-2.5 font-label text-label-md hover:bg-primary-container transition-colors shadow-sm">
              <span>{product.type === 'free' ? 'Get it free' : `${product.cta} — ${formatMoney(product.price)}`}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-8 sm:pt-14 pb-10">
          <Link to={`/store/${handle}`} className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors mb-6">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to store</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 self-start rounded-full bg-surface-container-lowest border border-outline-variant/70 px-3 py-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
                <span className="font-label text-label-sm text-on-surface-variant">{product.eyebrow}</span>
              </div>

              <div className="flex flex-col gap-4">
                <h1 className="font-display text-[38px] leading-[44px] sm:text-display-lg text-on-surface tracking-tight">{product.headline}</h1>
                <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">{product.subhead}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={scrollToBuy} className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-7 py-3.5 font-label text-label-lg hover:bg-primary-container transition-colors shadow-md shadow-primary/15">
                  <span>{product.type === 'free' ? product.cta : `${product.cta} — ${formatMoney(product.price)}`}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a href="#included" className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-6 py-3.5 font-label text-label-lg text-on-surface hover:bg-surface-container-low transition-colors">
                  {product.secondaryCta}
                </a>
              </div>

              <div className="flex flex-col gap-3">
                <p className="font-body text-body-sm text-on-surface-variant flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <span>{product.deliveryHero}</span>
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                  <div className="flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
                    <Star className="h-4 w-4 fill-primary text-primary" aria-hidden="true" />
                    <span className="font-title text-on-surface">{product.rating}</span>
                    <span>{product.ratingCount}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
                    <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>{product.type === 'free' ? 'No account needed' : 'Secure checkout'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
                    <Download className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>{product.type === 'free' ? 'Instant free access' : 'Instant digital delivery'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-[30px] border border-outline-variant/70 bg-surface-container-lowest/90 backdrop-blur-sm p-6 sm:p-7 shadow-[0_24px_70px_-24px_rgba(124,58,237,0.30)]">
                <div className="absolute -top-3 right-6 inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-3 py-1.5 font-label text-label-sm shadow-md">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {product.badge}
                </div>

                <div className={`rounded-[24px] bg-gradient-to-br ${product.accent} border border-outline-variant/50 p-6 mb-6`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-surface-container-lowest/85 border border-white/70 text-primary inline-flex items-center justify-center shadow-sm">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-surface-container-lowest/90 border border-outline-variant/50 px-3 py-1 font-label text-label-sm text-on-surface">{product.type === 'free' ? 'FREE' : 'DIGITAL'}</span>
                  </div>
                  <p className="mt-8 font-label text-label-sm text-primary tracking-[0.12em] uppercase">{product.mockup.label}</p>
                  <p className="font-display text-[34px] leading-[38px] text-on-surface tracking-tight mt-1">{product.mockup.title}</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-3 max-w-[260px]">{product.mockup.subtitle}</p>
                </div>

                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">{product.type === 'free' ? 'Price' : 'One-time price'}</p>
                    <div className="flex items-baseline gap-2">
                      <p className="font-headline text-headline-lg text-on-surface tabular-nums">{product.price === 0 ? 'Free' : formatMoney(product.price)}</p>
                      {product.originalPrice ? <p className="font-body text-body-md text-on-surface-variant line-through tabular-nums">{formatMoney(product.originalPrice)}</p> : null}
                    </div>
                  </div>
                  <button type="button" onClick={scrollToBuy} className="inline-flex items-center gap-2 rounded-full bg-on-surface text-surface px-5 py-3 font-label text-label-md hover:bg-on-surface/90 transition-colors">
                    <span>{product.type === 'free' ? 'Get free access' : 'Buy now'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-6 pt-5 border-t border-outline-variant/60 flex flex-col gap-2.5">
                  {['Instant access after ' + (product.type === 'free' ? 'signup' : 'successful payment'), 'Copy delivered to your email', product.type === 'free' ? 'No credit card required' : 'One-time purchase, no subscription'].map((t) => (
                    <div key={t} className="flex items-center gap-2.5 font-body text-body-sm text-on-surface-variant">
                      <Check className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <p className="font-label text-label-md text-primary uppercase tracking-wide">The problem</p>
              <h2 className="font-display text-display-md-mobile sm:text-display-md text-on-surface tracking-tight mt-2">{product.problemTitle}</h2>
            </div>
            <div className="lg:col-span-7">
              <p className="font-body text-[18px] leading-8 text-on-surface-variant">{product.problemBody}</p>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {product.outcomes.map((o) => (
                  <div key={o} className="flex items-start gap-3 rounded-2xl bg-surface-container-lowest border border-outline-variant/60 p-4">
                    <div className="w-8 h-8 rounded-full bg-primary-tint text-primary inline-flex items-center justify-center shrink-0 mt-0.5"><Check className="h-4 w-4" aria-hidden="true" /></div>
                    <p className="font-body text-body-md text-on-surface">{o}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="included" className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-14">
          <div className="flex flex-col gap-2 mb-8 max-w-2xl">
            <p className="font-label text-label-md text-primary uppercase tracking-wide">What’s included</p>
            <h2 className="font-display text-display-md-mobile sm:text-display-md text-on-surface tracking-tight">{product.includesTitle}</h2>
            <p className="font-body text-body-md text-on-surface-variant">Everything you need, packaged clearly so you can use it right away.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {product.includes.map((item) => (
              <div key={item.title} className="rounded-[24px] border border-outline-variant/70 bg-surface-container-lowest p-6 shadow-sm">
                <div className="w-11 h-11 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-title text-title-lg text-on-surface mt-4">{item.title}</h3>
                <p className="font-body text-body-sm text-on-surface-variant mt-2 leading-6">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-14">
          <div className="rounded-[32px] bg-surface-container-lowest border border-outline-variant/70 shadow-sm p-6 sm:p-10">
            <div className="max-w-2xl mb-8">
              <p className="font-label text-label-md text-primary uppercase tracking-wide">How it works</p>
              <h2 className="font-display text-display-md-mobile sm:text-display-md text-on-surface tracking-tight mt-2">{product.howTitle}</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {product.steps.map((step, i) => (
                <div key={step.title} className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-primary text-on-primary inline-flex items-center justify-center font-label text-label-md shadow-sm">{i + 1}</span>
                    {i < product.steps.length - 1 ? <div className="hidden md:block h-px flex-1 bg-outline-variant/70" aria-hidden="true" /> : null}
                  </div>
                  <div>
                    <h3 className="font-title text-title-lg text-on-surface">{step.title}</h3>
                    <p className="font-body text-body-md text-on-surface-variant mt-2 leading-7">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
              <DeliveryPill icon={Download} title="Immediate system download" text={product.type === 'free' ? 'As soon as you submit the form, your file is available to download on-screen.' : 'As soon as payment succeeds, your file is available to download on-screen.'} />
              <DeliveryPill icon={Mail} title="Copy sent to your email" text={product.type === 'free' ? 'We also send the checklist/link to your inbox so you can access it later.' : 'We also send a copy/access to your email so you never lose your files.'} />
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <p className="font-label text-label-md text-primary uppercase tracking-wide">Who this is for</p>
              <h2 className="font-display text-display-md-mobile sm:text-display-md text-on-surface tracking-tight mt-2">{product.forTitle}</h2>
              <p className="font-body text-body-md text-on-surface-variant mt-3">A good fit matters. Here’s who will get the most value.</p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="rounded-[24px] border border-primary/15 bg-primary-tint/25 p-6">
                <p className="font-title text-title-lg text-on-surface">This is for you if…</p>
                <div className="mt-4 flex flex-col gap-3">
                  {product.forItems.map((t) => (
                    <div key={t} className="flex items-start gap-3 font-body text-body-sm text-on-surface">
                      <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-[24px] border border-outline-variant/70 bg-surface-container-lowest p-6">
                <p className="font-title text-title-lg text-on-surface">This may not be for you if…</p>
                <div className="mt-4 flex flex-col gap-3">
                  {product.notForItems.map((t) => (
                    <div key={t} className="flex items-start gap-3 font-body text-body-sm text-on-surface-variant">
                      <X className="h-4 w-4 text-on-surface-variant mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4 rounded-[28px] bg-gradient-to-br from-primary to-primary-container p-7 text-on-primary shadow-[0_24px_60px_-20px_rgba(124,58,237,0.45)]">
              <p className="font-label text-label-md text-white/75 uppercase tracking-wide">Why trust it</p>
              <h2 className="font-display text-display-md-mobile text-white tracking-tight mt-2">{product.proofTitle}</h2>
              <div className="mt-8">
                <p className="font-display text-[48px] leading-none text-white">{product.proofStat}</p>
                <p className="font-body text-body-md text-white/80 mt-2">{product.proofStatLabel}</p>
              </div>
              <div className="mt-8 flex items-center gap-2 text-white/90">
                {[0,1,2,3,4].map((i) => <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />)}
                <span className="font-label text-label-sm ml-1">Loved by professionals</span>
              </div>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-5">
              {product.testimonials.map((t) => (
                <figure key={t.name} className="rounded-[24px] border border-outline-variant/70 bg-surface-container-lowest p-6 shadow-sm flex flex-col gap-4">
                  <div className="flex gap-1 text-primary" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />)}
                  </div>
                  <blockquote className="font-body text-body-md text-on-surface leading-7">“{t.quote}”</blockquote>
                  <figcaption className="flex items-center gap-3 pt-1 mt-auto">
                    <span className="w-9 h-9 rounded-full bg-primary-tint text-on-primary-tint inline-flex items-center justify-center font-label text-label-sm">
                      {t.name.split(' ').filter(Boolean).slice(0,2).map((p)=>p[0]).join('')}
                    </span>
                    <div>
                      <p className="font-title text-title-md text-on-surface">{t.name}</p>
                      <p className="font-body text-label-sm text-on-surface-variant">{t.role}</p>
                    </div>
                  </figcaption>
                </figure>
              ))}
              <div className="md:col-span-2 rounded-[24px] border border-outline-variant/70 bg-surface-container-low/40 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <BadgeCheck className="h-5 w-5 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-title text-title-md text-on-surface">Created by Kofi Lartey</p>
                    <p className="font-body text-body-sm text-on-surface-variant">Ex-tech recruiter &amp; career coach helping professionals present their value clearly.</p>
                  </div>
                </div>
                <Link to={`/store/${handle}`} className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline shrink-0">Visit store <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </section>

        {product.type === 'free' ? (
          <section id="get-free" className="max-w-6xl mx-auto px-5 sm:px-8 py-12 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <p className="font-label text-label-md text-primary uppercase tracking-wide">Free download</p>
                <h2 className="font-display text-display-md-mobile sm:text-display-md text-on-surface tracking-tight mt-2">Get the checklist — free</h2>
                <p className="font-body text-body-md text-on-surface-variant mt-3">Enter your details and get instant access. We’ll also email you a copy so you can come back to it anytime.</p>
                <div className="mt-6 flex flex-col gap-3">
                  {['Instant on-screen download', 'Email copy/link delivered to your inbox', 'No account or credit card required'].map((t) => (
                    <div key={t} className="flex items-center gap-2.5 font-body text-body-sm text-on-surface"><CheckCircle2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />{t}</div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-7">
                <form onSubmit={handleFreeSubmit} className="rounded-[28px] border border-outline-variant/70 bg-surface-container-lowest p-6 sm:p-8 shadow-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-on-surface">First name</span>
                      <input value={leadName} onChange={(e) => setLeadName(e.target.value)} autoComplete="given-name" placeholder="Alex" className={`w-full rounded-xl border bg-surface-container-lowest px-4 py-3 font-body text-body-md text-on-surface outline-none focus:ring-0 ${leadTouched && !leadNameOk ? 'border-error' : 'border-outline-variant focus:border-primary'}`} />
                      {leadTouched && !leadNameOk ? <span className="font-body text-label-sm text-error">Enter your first name.</span> : null}
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-on-surface">Email address</span>
                      <input type="email" value={leadEmail} onChange={(e) => setLeadEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" className={`w-full rounded-xl border bg-surface-container-lowest px-4 py-3 font-body text-body-md text-on-surface outline-none focus:ring-0 ${leadTouched && !leadEmailOk ? 'border-error' : 'border-outline-variant focus:border-primary'}`} />
                      {leadTouched && !leadEmailOk ? <span className="font-body text-label-sm text-error">Enter a valid email address.</span> : null}
                    </label>
                  </div>
                  <label className="flex items-start gap-3 mt-5 cursor-pointer">
                    <input type="checkbox" checked={leadConsent} onChange={(e) => setLeadConsent(e.target.checked)} className="mt-0.5 rounded border-outline-variant text-primary focus:ring-primary" />
                    <span className="font-body text-body-sm text-on-surface-variant">Send me occasional career tips and updates. Unsubscribe anytime. <span className="text-on-surface-variant/80">(Optional)</span></span>
                  </label>

                  <div className="mt-5 rounded-xl bg-primary-tint/40 border border-primary/10 px-4 py-3 flex items-start gap-2.5">
                    <Mail className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <p className="font-body text-body-sm text-on-surface-variant"><span className="font-title text-on-surface">Delivery:</span> instant on-screen download + a copy/link sent to your email.</p>
                  </div>

                  <button type="submit" disabled={!canGetFree} className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-gutter-lg py-4 font-label text-label-lg hover:bg-primary-container shadow-md shadow-primary/15 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
                    {leadSubmitting ? <span className="inline-flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" aria-hidden="true" />Unlocking your checklist...</span> : <><Download className="h-4 w-4" aria-hidden="true" /><span>Send me the free checklist</span></>}
                  </button>
                  <p className="text-center font-body text-label-sm text-on-surface-variant mt-3">Free forever. No spam. Unsubscribe anytime.</p>
                </form>
              </div>
            </div>
          </section>
        ) : null}

        <section className="max-w-4xl mx-auto px-5 sm:px-8 py-12 sm:py-14">
          <div className="text-center mb-8">
            <p className="font-label text-label-md text-primary uppercase tracking-wide">FAQ</p>
            <h2 className="font-display text-display-md-mobile sm:text-display-md text-on-surface tracking-tight mt-2">Questions, answered</h2>
          </div>
          <div className="flex flex-col gap-3">
            {product.faqs.map((f) => <FaqItem key={f.q} q={f.q} a={f.a} />)}
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
          <div className="rounded-[32px] bg-gradient-to-br from-primary to-primary-container p-8 sm:p-12 text-on-primary flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-[0_24px_70px_-20px_rgba(124,58,237,0.55)]">
            <div className="flex flex-col gap-3 max-w-2xl">
              <p className="font-label text-label-md text-white/75 uppercase tracking-wide">Ready?</p>
              <h2 className="font-display text-display-md-mobile sm:text-display-md text-white tracking-tight">{product.finalTitle}</h2>
              <p className="font-body text-body-lg text-white/80">{product.finalBody}</p>
              <p className="font-body text-body-sm text-white/75 mt-1 flex items-center gap-2"><ShieldCheck className="h-4 w-4" aria-hidden="true" />{product.finalNote}</p>
            </div>
            <div className="flex flex-col items-start gap-3 shrink-0">
              <button type="button" onClick={scrollToBuy} className="inline-flex items-center gap-2 rounded-full bg-white text-primary px-7 py-3.5 font-label text-label-lg hover:bg-white/90 transition-colors shadow-sm">
                <span>{product.type === 'free' ? product.cta : `${product.cta} — ${formatMoney(product.price)}`}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="font-body text-label-sm text-white/75">{product.type === 'free' ? 'Free • No spam • Unsubscribe anytime' : 'One-time payment • Instant delivery'}</span>
            </div>
          </div>
        </section>

        {related.length ? (
          <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-14">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <p className="font-label text-label-md text-primary uppercase tracking-wide">More from this store</p>
                <h2 className="font-headline text-headline-md text-on-surface mt-1">You might also like</h2>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {related.map((r) => {
                const RIcon = r.icon || FileText;
                return (
                  <Link key={r.slug} to={`/store/${handle}/products/${r.slug}`} className="group rounded-[24px] border border-outline-variant/70 bg-surface-container-lowest p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-5">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${r.accent} border border-outline-variant/50 text-primary inline-flex items-center justify-center shrink-0`}>
                      <RIcon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-title text-title-lg text-on-surface group-hover:text-primary transition-colors">{r.title}</p>
                      <p className="font-body text-body-sm text-on-surface-variant mt-0.5 truncate">{r.subhead}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-headline text-title-md text-on-surface tabular-nums">{r.price === 0 ? 'Free' : formatMoney(r.price)}</p>
                      <span className="font-label text-label-sm text-primary inline-flex items-center gap-1 mt-1">View <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}
      </main>

      <footer className="border-t border-outline-variant/60 bg-surface-container-lowest/60">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-primary text-on-primary inline-flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="7" height="16" rx="2" fill="currentColor" /><path d="M13 11.5L19.5 4.5C20.1 3.9 21 4.3 21 5.1V18.9C21 19.7 20.1 20.1 19.5 19.5L13 12.5C12.7 12.2 12.7 11.8 13 11.5Z" fill="#DDD6FE" /></svg>
            </span>
            <div>
              <p className="font-headline text-title-lg text-on-surface">Kofi Lartey</p>
              <p className="font-body text-label-sm text-on-surface-variant">Career coach &amp; creator</p>
            </div>
          </div>
          <p className="font-body text-label-sm text-on-surface-variant">Powered by <span className="font-title text-on-surface">kofiLartey</span> · Secure digital delivery</p>
        </div>
      </footer>

    </div>
  );
}
