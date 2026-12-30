import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, CreditCard, Download, Lock, Mail, ShieldCheck } from 'lucide-react';
import { PRODUCTS, formatMoney } from '../data/storeProducts';
import { loadCart } from '../store/cartStore';

const inputCls = 'w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3.5 font-body text-body-md text-on-surface outline-none focus:ring-0 focus:border-primary transition-colors placeholder:text-on-surface-variant/60';
const labelCls = 'font-label text-label-md text-on-surface';

export default function PublicProductCheckout() {
  const { handle = 'kofi', slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const product = PRODUCTS[slug];

  const [cartItems, setCartItems] = useState([]);
  const [cartLoaded, setCartLoaded] = useState(false);

  const stateItems = (location.state?.cartItems && Array.isArray(location.state.cartItems) ? location.state.cartItems : null);
  const cartRoute = !slug || window.location.pathname.endsWith('/checkout');
  const isCartMode = cartRoute ? !!cartItems?.length || !product : ((!product || product.type !== 'paid') && !!cartItems?.length);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const items = await loadCart();
        if (mounted) {
          const storedCart = items.filter((i) => (i.handle || handle) === handle);
          setCartItems(storedCart.length ? storedCart : []);
        }
      } catch {
        if (mounted) setCartItems([]);
      } finally {
        if (mounted) setCartLoaded(true);
      }
    };
    load();
    return () => { mounted = false; };
  }, [handle]);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [card, setCard] = useState('4242 4242 4242 4242');
  const [exp, setExp] = useState('09 / 28');
  const [cvc, setCvc] = useState('482');
  const [nameOnCard, setNameOnCard] = useState('');
  const [touched, setTouched] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [slug]);

  const lineItems = isCartMode
    ? (cartItems || []).map((i) => ({ title: i.title, subtitle: i.subtitle || 'Product', price: Number(i.price || 0), qty: Number(i.qty || 1), image: i.image || '', slug: i.slug || '', type: i.type || '' }))
    : (product ? [{ title: product.title, subtitle: product.subtitle, price: Number(product.price || 0), qty: 1, image: '', slug: product.slug, type: product.type }] : []);
  const total = lineItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const isSingle = lineItems.length === 1;

  useEffect(() => {
    if (product && !isCartMode) document.title = `Checkout — ${product.title} | kofiLartey`;
    else document.title = `Checkout | kofiLartey`;
  }, [product, isCartMode]);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const firstOk = firstName.trim().length >= 2;
  const lastOk = lastName.trim().length >= 2;
  const cardOk = card.replace(/\s/g, '').length >= 12;
  const expOk = exp.trim().length >= 4;
  const cvcOk = cvc.trim().length >= 3;
  const nameOnCardOk = nameOnCard.trim().length >= 2;
  const canPay = firstOk && lastOk && emailOk && cardOk && expOk && cvcOk && nameOnCardOk && !paying;

  if (isCartMode && !lineItems.length) {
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

  if ((!product || product.type !== 'paid') && !isCartMode) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[28px] border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm">
          <h1 className="font-headline text-headline-md text-on-surface">Checkout unavailable</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2">This product can’t be purchased here.</p>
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
      items: lineItems,
      purchasedAt: new Date().toISOString(),
      orderId: `KL-${Date.now().toString().slice(-8)}`,
    };
    window.setTimeout(() => {
      try { localStorage.removeItem('kl_cart_v1'); window.dispatchEvent(new CustomEvent('kl:cart-updated')); } catch {}
      const singleSlug = isSingle ? lineItems[0].slug : '';
      if (isSingle && singleSlug && PRODUCTS[singleSlug]) {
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
          <Link to={`/store/${handle}`} className="inline-flex items-center min-w-0" aria-label="kofiLartey home">
            <img src="/kofilartey-logo.png" alt="kofiLartey" className="h-8 w-auto" draggable="false" />
          </Link>
          <div className="flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
            <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Secure checkout</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <Link to={isCartMode ? `/store/${handle}` : `/store/${handle}/products/${product.slug}`} className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors mb-6">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{isCartMode ? 'Back to store' : 'Back to product'}</span>
        </Link>

        <div className="mb-8">
          <p className="font-label text-label-md text-primary uppercase tracking-wide">Checkout</p>
          <h1 className="font-display text-[34px] leading-[40px] sm:text-display-md text-on-surface tracking-tight mt-2">Complete your purchase</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2">{isCartMode ? 'Pay securely to complete your order. A confirmation and receipt will be sent to your email (demo).' : 'Pay securely and get instant access to your download. A copy will also be sent to your email.'}</p>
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

              <div className="flex flex-col gap-1.5 mt-4">
                <span className={labelCls}>Card details</span>
                <div className={`rounded-xl border bg-surface-container-lowest overflow-hidden focus-within:border-primary ${touched && (!cardOk || !expOk || !cvcOk) ? 'border-error' : 'border-outline-variant'}`}>
                  <div className="flex items-center px-4 py-3.5 border-b border-outline-variant/60">
                    <CreditCard className="h-4 w-4 text-on-surface-variant mr-3 shrink-0" aria-hidden="true" />
                    <input value={card} onChange={(e) => setCard(e.target.value)} autoComplete="cc-number" placeholder="Card number" aria-label="Card number" className="w-full min-w-0 border-0 bg-transparent p-0 font-mono text-[15px] text-on-surface outline-none focus:ring-0" />
                  </div>
                  <div className="grid grid-cols-2 divide-x divide-outline-variant/60">
                    <input value={exp} onChange={(e) => setExp(e.target.value)} autoComplete="cc-exp" placeholder="MM / YY" aria-label="Expiry date" className="w-full border-0 bg-transparent px-4 py-3.5 font-mono text-[15px] text-on-surface outline-none focus:ring-0" />
                    <input value={cvc} onChange={(e) => setCvc(e.target.value)} autoComplete="cc-csc" placeholder="CVC" aria-label="Security code" className="w-full border-0 bg-transparent px-4 py-3.5 font-mono text-[15px] text-on-surface outline-none focus:ring-0" />
                  </div>
                </div>
                {touched && (!cardOk || !expOk || !cvcOk) ? <span className="font-body text-label-sm text-error">Enter valid card details.</span> : null}
              </div>

              <div className="mt-5 rounded-xl bg-primary-tint/40 border border-primary/10 px-4 py-3 flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                <p className="font-body text-body-sm text-on-surface-variant"><span className="font-title text-on-surface">Secure demo checkout:</span> complete payment to see the confirmation screen. A receipt will be sent to your email (demo).</p>
              </div>

              <button type="submit" disabled={paying} className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-gutter-lg py-4 font-label text-label-lg hover:bg-primary-container shadow-md shadow-primary/15 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
                {paying ? <span className="inline-flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" aria-hidden="true" />Processing secure payment...</span> : <><Lock className="h-4 w-4" aria-hidden="true" /><span>Pay {formatMoney(total)} now</span></>}
              </button>
              <p className="text-center font-body text-label-sm text-on-surface-variant mt-3 flex items-center justify-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />Secure encrypted payment</p>
            </section>
          </form>

          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="rounded-[24px] border border-outline-variant/70 bg-surface-container-lowest p-6 sm:p-7 shadow-sm">
              <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Order summary</p>
              <div className="mt-5 flex flex-col gap-4">
                {lineItems.map((item, idx) => (
                  <div key={`${item.title}-${idx}`} className="flex items-start gap-4">
                    {item.image ? <img src={item.image} alt={item.title} className="w-14 h-14 rounded-2xl object-cover border border-outline-variant/60 shrink-0 bg-surface-container-low" /> : <div className="w-14 h-14 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center shrink-0"><Download className="h-5 w-5" aria-hidden="true" /></div>}
                    <div className="min-w-0 flex-1">
                      <p className="font-title text-title-md text-on-surface">{item.title}</p>
                      <p className="font-body text-body-sm text-on-surface-variant mt-1">{item.subtitle}</p>
                      <span className="inline-flex mt-2 rounded-full bg-surface-container-low px-2.5 py-1 font-label text-label-sm text-on-surface-variant">{item.qty > 1 ? `Qty ${item.qty}` : (item.type === 'paid' || item.type === 'paid-download' ? 'Digital download' : 'Product')}</span>
                    </div>
                    <p className="font-title text-title-md text-on-surface tabular-nums">{formatMoney(item.price * item.qty)}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-outline-variant/60 flex flex-col gap-3">
                <div className="flex items-center justify-between font-body text-body-sm"><span className="text-on-surface-variant">Subtotal</span><span className="text-on-surface tabular-nums">{formatMoney(total)}</span></div>
                <div className="flex items-center justify-between font-body text-body-sm"><span className="text-on-surface-variant">VAT</span><span className="text-on-surface">Included</span></div>
                <div className="flex items-center justify-between font-title text-title-md pt-3 border-t border-outline-variant/60"><span className="text-on-surface">Total due</span><span className="text-on-surface tabular-nums">{formatMoney(total)}</span></div>
              </div>

              <div className="mt-6 flex flex-col gap-3">
                {[
                  { icon: Download, text: 'Instant access after successful payment' },
                  { icon: Mail, text: 'A confirmation sent to your email address' },
                  { icon: ShieldCheck, text: 'Secure checkout and receipt' },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-start gap-2.5 font-body text-body-sm text-on-surface-variant">
                    <Icon className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
