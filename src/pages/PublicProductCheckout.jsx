import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { getPublicProduct } from '../lib/productsApi';
import { getPublicStore } from '../lib/profileApi';
import { loadCart, clearCart } from '../store/cartStore';

const inputCls = 'w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3.5 font-body text-body-md text-on-surface outline-none focus:ring-0 focus:border-primary transition-colors placeholder:text-on-surface-variant/60';
const labelCls = 'font-label text-label-md text-on-surface';

function formatMoney(amount, currency = 'GBP') {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(Number(amount || 0));
}

export default function PublicProductCheckout() {
  const { handle = 'kofi', slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const cartRoute = !slug || window.location.pathname.endsWith('/checkout') && !slug;

  const [product, setProduct] = useState(null);
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(!!slug);
  const [error, setError] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [cartLoaded, setCartLoaded] = useState(false);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [slug]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const items = await loadCart();
        if (mounted) setCartItems(Array.isArray(items) ? items.filter((i) => (i.handle || handle) === handle) : []);
      } catch {
        if (mounted) setCartItems([]);
      } finally {
        if (mounted) setCartLoaded(true);
      }
    };
    load();
    return () => { mounted = false; };
  }, [handle]);

  useEffect(() => {
    let on = true;
    (async () => {
      try {
        const r = await getPublicStore(handle);
        if (on && r.ok) setStore(r.data?.store || r.store || null);
      } catch {}
    })();
    return () => { on = false; };
  }, [handle]);

  useEffect(() => {
    if (!slug) { setLoading(false); return; }
    let on = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const r = await getPublicProduct(handle, slug);
        if (!on) return;
        const p = r.data?.product || r.product;
        if (!r.ok || !p) { setError(r.error || 'Product not found.'); setProduct(null); }
        else setProduct(p);
      } catch (e) {
        if (on) { setError(e.message || 'Failed to load product.'); setProduct(null); }
      } finally {
        if (on) setLoading(false);
      }
    })();
    return () => { on = false; };
  }, [handle, slug]);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [card, setCard] = useState('4242 4242 4242 4242');
  const [exp, setExp] = useState('09 / 28');
  const [cvc, setCvc] = useState('482');
  const [nameOnCard, setNameOnCard] = useState('');
  const [touched, setTouched] = useState(false);
  const [paying, setPaying] = useState(false);

  const isCartMode = !slug && cartLoaded && cartItems.length > 0;
  const lineItems = slug
    ? (product ? [{ title: product.title, subtitle: product.subtitle || product.description || 'Product', price: Number(product.price || 0) / 100, qty: 1, image: product.images?.[0]?.url || product.image || '', slug: product.slug, type: product.type, productId: product._id }] : [])
    : (cartItems || []).map((i) => ({ title: i.title, subtitle: i.subtitle || 'Product', price: Number(i.price || 0), qty: Number(i.qty || 1), image: i.image || '', slug: i.slug || '', type: i.type || '', productId: i.product || i.id }));
  const total = lineItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const isSingle = lineItems.length === 1;
  const currency = 'GBP';

  useEffect(() => {
    if (product && slug) document.title = `Checkout — ${product.title} | kofiLartey`;
    else document.title = `Checkout | kofiLartey`;
  }, [product, slug]);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const firstOk = firstName.trim().length >= 2;
  const lastOk = lastName.trim().length >= 2;
  const cardOk = card.replace(/\s/g, '').length >= 12;
  const expOk = exp.trim().length >= 4;
  const cvcOk = cvc.trim().length >= 3;
  const nameOnCardOk = nameOnCard.trim().length >= 2;
  const canPay = firstOk && lastOk && emailOk && cardOk && expOk && cvcOk && nameOnCardOk && !paying && lineItems.length > 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body flex items-center justify-center p-6">
        <p className="font-body text-body-md text-on-surface-variant">Loading checkout…</p>
      </div>
    );
  }

  if (slug && (error || !product)) {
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

  if (!slug && cartLoaded && !lineItems.length) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[28px] border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm">
          <h1 className="font-headline text-headline-md text-on-surface">Your cart is empty</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2">Add a product before checking out.</p>
          <Link to={`/store/${handle}`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-label text-label-md hover:bg-primary-container">Back to store</Link>
        </div>
      </div>
    );
  }

  const submit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!canPay) return;
    setPaying(true);
    const payload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      productSlug: isSingle ? (lineItems[0].slug || '') : '',
      productTitle: isSingle ? lineItems[0].title : `${lineItems.length} items`,
      amount: total,
      currency,
      items: lineItems,
      purchasedAt: new Date().toISOString(),
      orderId: `KL-${Date.now().toString().slice(-8)}`,
    };
    window.setTimeout(() => {
      try { clearCart(); window.dispatchEvent(new CustomEvent('kl:cart-updated')); } catch {}
      const singleSlug = isSingle ? lineItems[0].slug : '';
      if (isSingle && singleSlug) {
        navigate(`/store/${handle}/products/${singleSlug}/success`, { state: payload, replace: true });
      } else {
        navigate(`/store/${handle}/checkout/success`, { state: payload, replace: true });
      }
    }, 900);
  };

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body antialiased">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-48 right-[-120px] w-[360px] h-[360px] rounded-full bg-coral-tint blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-outline-variant/50 bg-[#FCFAFF]/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to={`/store/${handle}`} className="inline-flex items-center min-w-0 gap-2.5" aria-label="Store home">
            {store?.avatar ? (
              <img src={store.avatar} alt={store?.displayName || store?.name || handle} className="w-8 h-8 rounded-lg object-cover shadow-sm" />
            ) : (
              <span className="w-8 h-8 rounded-lg bg-primary text-on-primary inline-flex items-center justify-center shadow-sm font-label text-label-sm">
                {(store?.displayName || store?.name || handle || 'S').split(' ').filter(Boolean).slice(0,2).map((w) => w[0]).join('').toUpperCase()}
              </span>
            )}
            <span className="font-headline text-title-lg text-on-surface tracking-tight">{store?.displayName || store?.name || handle}</span>
          </Link>
          <div className="flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
            <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Secure checkout</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <Link to={slug ? `/store/${handle}/products/${slug}` : `/store/${handle}`} className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{slug ? 'Back to product' : 'Back to store'}</span>
        </Link>

        <div className="mb-8">
          <p className="font-label text-label-md text-primary uppercase tracking-wide">Checkout</p>
          <h1 className="font-display text-[34px] leading-[40px] sm:text-display-md text-on-surface tracking-tight mt-2">Complete your purchase</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2">Pay securely and get instant access to your download. A copy will also be sent to your email.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={submit} className="lg:col-span-7 flex flex-col gap-6">
            <section className="rounded-[24px] border border-outline-variant/70 bg-surface-container-lowest p-6 sm:p-7 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <span className="w-9 h-9 rounded-full bg-primary-tint text-primary inline-flex items-center justify-center font-label text-label-md">1</span>
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">Your details</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">Where we’ll send your receipt and confirmation.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className={labelCls}>First name</span>
                  <input value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" placeholder="Alex" className={`${inputCls} ${touched && !firstOk ? 'border-error' : ''}`} />
                  {touched && !firstOk ? <span className="font-body text-label-sm text-error">Enter your first name.</span> : null}
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={labelCls}>Last name</span>
                  <input value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" placeholder="Morgan" className={`${inputCls} ${touched && !lastOk ? 'border-error' : ''}`} />
                  {touched && !lastOk ? <span className="font-body text-label-sm text-error">Enter your last name.</span> : null}
                </label>
              </div>
              <label className="flex flex-col gap-1.5 mt-4">
                <span className={labelCls}>Email address</span>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" className={`${inputCls} ${touched && !emailOk ? 'border-error' : ''}`} />
                <span className="font-body text-label-sm text-on-surface-variant">Your receipt and access details will be sent here.</span>
                {touched && !emailOk ? <span className="font-body text-label-sm text-error">Enter a valid email address.</span> : null}
              </label>
            </section>

            <section className="rounded-[24px] border border-outline-variant/70 bg-surface-container-lowest p-6 sm:p-7 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <span className="w-9 h-9 rounded-full bg-primary-tint text-primary inline-flex items-center justify-center font-label text-label-md">2</span>
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">Payment</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">Card details are encrypted. This is a demo checkout.</p>
                </div>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className={labelCls}>Name on card</span>
                <input value={nameOnCard} onChange={(e) => setNameOnCard(e.target.value)} autoComplete="cc-name" placeholder="Alex Morgan" className={`${inputCls} ${touched && !nameOnCardOk ? 'border-error' : ''}`} />
                {touched && !nameOnCardOk ? <span className="font-body text-label-sm text-error">Enter the name on your card.</span> : null}
              </label>

              <label className="flex flex-col gap-1.5 mt-4">
                <span className={labelCls}>Card number</span>
                <input value={card} onChange={(e) => setCard(e.target.value)} autoComplete="cc-number" placeholder="1234 1234 1234 1234" className={`${inputCls} ${touched && !cardOk ? 'border-error' : ''}`} />
                {touched && !cardOk ? <span className="font-body text-label-sm text-error">Enter a valid card number.</span> : null}
              </label>

              <div className="grid grid-cols-2 gap-4 mt-4">
                <label className="flex flex-col gap-1.5">
                  <span className={labelCls}>Expiry</span>
                  <input value={exp} onChange={(e) => setExp(e.target.value)} autoComplete="cc-exp" placeholder="MM / YY" className={`${inputCls} ${touched && !expOk ? 'border-error' : ''}`} />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={labelCls}>CVC</span>
                  <input value={cvc} onChange={(e) => setCvc(e.target.value)} autoComplete="cc-csc" placeholder="123" className={`${inputCls} ${touched && !cvcOk ? 'border-error' : ''}`} />
                </label>
              </div>

              <button type="submit" disabled={!canPay} className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-gutter-lg py-4 font-label text-label-lg hover:bg-primary-container shadow-md shadow-primary/15 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
                {paying ? <span className="inline-flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" aria-hidden="true" />Processing payment...</span> : <><Lock className="h-4 w-4" aria-hidden="true" /><span>Pay {formatMoney(total, currency)}</span></>}
              </button>
              <p className="text-center font-body text-label-sm text-on-surface-variant mt-3 flex items-center justify-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />Secure payment · Instant delivery</p>
            </section>
          </form>

          <aside className="lg:col-span-5">
            <div className="rounded-[24px] border border-outline-variant/70 bg-surface-container-lowest p-6 sm:p-7 shadow-sm lg:sticky lg:top-24">
              <p className="font-label text-label-md text-primary uppercase tracking-wide">Order summary</p>
              <div className="mt-5 flex flex-col gap-4">
                {lineItems.map((item, idx) => (
                  <div key={`${item.slug || item.productId || idx}`} className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-surface-container to-primary-tint/30 border border-outline-variant/50 flex items-center justify-center shrink-0 overflow-hidden">
                      {item.image ? <img src={item.image} alt={item.title} className="w-full h-full object-cover" /> : <Mail className="h-5 w-5 text-primary" aria-hidden="true" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-title text-title-md text-on-surface">{item.title}</p>
                      <p className="font-body text-body-sm text-on-surface-variant mt-0.5 line-clamp-2">{item.subtitle}</p>
                      <p className="font-body text-label-sm text-on-surface-variant mt-1">Qty {item.qty}</p>
                    </div>
                    <p className="font-title text-title-md text-on-surface tabular-nums">{formatMoney(item.price * item.qty, currency)}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-outline-variant/60 flex flex-col gap-3">
                <div className="flex items-center justify-between font-body text-body-sm text-on-surface-variant"><span>Subtotal</span><span className="tabular-nums">{formatMoney(total, currency)}</span></div>
                <div className="flex items-center justify-between font-body text-body-sm text-on-surface-variant"><span>VAT</span><span>Included</span></div>
                <div className="flex items-center justify-between font-title text-title-lg text-on-surface pt-2 border-t border-outline-variant/50"><span>Total</span><span className="tabular-nums">{formatMoney(total, currency)}</span></div>
              </div>

              <div className="mt-6 rounded-2xl bg-primary-tint/30 border border-primary/10 p-4 flex flex-col gap-2.5">
                {['Instant download after payment', 'Email receipt + access copy', 'Secure checkout (demo)'].map((t) => (
                  <div key={t} className="flex items-center gap-2.5 font-body text-body-sm text-on-surface-variant"><CheckCircle2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />{t}</div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
