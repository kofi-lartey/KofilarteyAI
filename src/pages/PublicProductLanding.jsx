import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Download, Mail, ShieldCheck, Sparkles, Star } from 'lucide-react';
import { getPublicProduct } from '../lib/productsApi';
import { getPublicStore } from '../lib/profileApi';
import ProductReviews from '../components/store/ProductReviews';

function formatMoney(pence, currency = 'GBP') {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(Number(pence || 0) / 100);
}

export default function PublicProductLanding() {
  const { handle = 'kofi', slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [slug]);

  useEffect(() => {
    let on = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const [pRes, sRes] = await Promise.all([
          getPublicProduct(handle, slug),
          getPublicStore(handle),
        ]);
        if (!on) return;
        if (!pRes.ok || !(pRes.data?.product || pRes.product)) {
          setError(pRes.error || 'Product not found.');
          setLoading(false);
          return;
        }
        setProduct(pRes.data?.product || pRes.product);
        setStore(sRes.ok ? (sRes.data?.store || sRes.store || null) : null);
      } catch (e) {
        if (on) setError(e.message || 'Failed to load product.');
      } finally {
        if (on) setLoading(false);
      }
    })();
    return () => { on = false; };
  }, [handle, slug]);

  useEffect(() => {
    if (product) document.title = `${product.title} | kofiLartey`;
  }, [product]);

  const isFree = product && (product.type === 'free-download' || Number(product.price) === 0);
  const isBooking = product?.type === 'booking';
  const isPhysical = product?.type === 'physical';
  const stock = Number(product?.stock ?? 0);
  const outOfStock = isPhysical && stock <= 0;
  const currency = store?.currency || 'GBP';

  const onBuy = () => {
    if (!product || outOfStock) return;
    if (isBooking) {
      navigate(`/store/${handle}/book?product=${product._id}`);
      return;
    }
    navigate(`/store/${handle}/products/${product.slug}/checkout`, { state: { productId: product._id } });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body flex items-center justify-center p-6">
        <p className="font-body text-body-md text-on-surface-variant">Loading product…</p>
      </div>
    );
  }

  if (error || !product) {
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

  const coachName = store?.displayName || store?.name || handle;
  const heroImage = product.images?.[0]?.url || product.image || null;
  const priceLabel = isFree ? 'Free' : formatMoney(product.price, currency);

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body antialiased selection:bg-primary-tint selection:text-on-primary-tint">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-48 right-[-120px] w-[360px] h-[360px] rounded-full bg-coral-tint blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-outline-variant/50 bg-[#FCFAFF]/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to={`/store/${handle}`} className="inline-flex items-center min-w-0 gap-2.5" aria-label="Store home">
            {store?.avatar ? (
              <img src={store.avatar} alt={coachName} className="w-8 h-8 rounded-lg object-cover shadow-sm" />
            ) : (
              <span className="w-8 h-8 rounded-lg bg-primary text-on-primary inline-flex items-center justify-center shadow-sm font-label text-label-sm">
                {(coachName || 'S').split(' ').filter(Boolean).slice(0,2).map((w) => w[0]).join('').toUpperCase()}
              </span>
            )}
            <span className="font-headline text-title-lg text-on-surface tracking-tight">{coachName}</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to={`/store/${handle}`} className="hidden sm:inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-primary transition-colors">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />Store
            </Link>
            <button type="button" onClick={onBuy} className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-4 sm:px-5 py-2.5 font-label text-label-md hover:bg-primary-container transition-colors shadow-sm">
              <span>{isFree ? 'Get it free' : isBooking ? 'Book now' : `Buy — ${priceLabel}`}</span>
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
                <span className="font-label text-label-sm text-on-surface-variant">{isBooking ? 'Booking' : isFree ? 'Free download' : 'Digital product'}</span>
              </div>

              <div className="flex flex-col gap-4">
                <h1 className="font-display text-[38px] leading-[44px] sm:text-display-lg text-on-surface tracking-tight">{product.title}</h1>
                {product.subtitle ? <p className="font-body text-body-lg text-on-surface-variant max-w-2xl text-pretty">{product.subtitle}</p> : null}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button type="button" onClick={onBuy} disabled={outOfStock} className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-7 py-3.5 font-label text-label-lg hover:bg-primary-container transition-colors shadow-md shadow-primary/15 disabled:opacity-50 disabled:cursor-not-allowed">
                  <span>{outOfStock ? 'Out of stock' : isFree ? 'Get it free' : isBooking ? 'Book this session' : `Buy now — ${priceLabel}`}</span>
                  {!outOfStock ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
                </button>
                {isPhysical ? <span className="font-body text-body-sm text-on-surface-variant">{outOfStock ? 'This item is currently unavailable.' : `${stock} available`}</span> : null}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1">
                <div className="flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
                  <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{isFree ? 'No account needed' : 'Secure checkout'}</span>
                </div>
                <div className="flex items-center gap-1.5 font-body text-body-sm text-on-surface-variant">
                  <Download className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>{isFree ? 'Instant free access' : isPhysical ? (outOfStock ? 'Currently out of stock' : `${stock} in stock`) : 'Instant digital delivery'}</span>
                </div>
              </div>

              {product.description ? (
                <div className="mt-4 rounded-[24px] border border-outline-variant/70 bg-surface-container-lowest p-6 sm:p-7">
                  <p className="font-label text-label-md text-primary uppercase tracking-wide">About this product</p>
                  <p className="font-body text-body-md text-on-surface-variant mt-3 leading-7 whitespace-pre-line">{product.description}</p>
                </div>
              ) : null}
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-[30px] border border-outline-variant/70 bg-surface-container-lowest/90 backdrop-blur-sm p-6 sm:p-7 shadow-[0_24px_70px_-24px_rgba(124,58,237,0.30)]">
                <div className="absolute -top-3 right-6 inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-3 py-1.5 font-label text-label-sm shadow-md">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {isBooking ? 'Book' : isFree ? 'Free' : 'Digital'}
                </div>

                <div className="rounded-[24px] bg-gradient-to-br from-surface-container to-primary-tint/30 border border-outline-variant/50 overflow-hidden mb-6">
                  {heroImage ? (
                    <img src={heroImage} alt={product.title} className="w-full aspect-[4/3] object-cover" />
                  ) : (
                    <div className="aspect-[4/3] flex items-center justify-center p-8">
                      <div className="text-center">
                        <p className="font-label text-label-sm text-primary tracking-[0.12em] uppercase">{coachName}</p>
                        <p className="font-display text-[28px] leading-[34px] text-on-surface tracking-tight mt-2">{product.title}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">{isFree ? 'Price' : 'One-time price'}</p>
                    <p className="font-headline text-headline-lg text-on-surface tabular-nums">{priceLabel}</p>
                  </div>
                  <button type="button" onClick={onBuy} disabled={outOfStock} className="inline-flex items-center gap-2 rounded-full bg-on-surface text-surface px-5 py-3 font-label text-label-md hover:bg-on-surface/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    <span>{outOfStock ? 'Out of stock' : isFree ? 'Get free access' : isBooking ? 'Book now' : 'Buy now'}</span>
                    {!outOfStock ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
                  </button>
                </div>

                <div className="mt-6 pt-5 border-t border-outline-variant/60 flex flex-col gap-2.5">
                  {(isBooking
                    ? ['Choose a time that works for you', 'Instant confirmation', 'Calendar invite included']
                    : isPhysical
                      ? [outOfStock ? 'Currently out of stock' : `${stock} available`, 'Secure payment', 'Delivery details collected at checkout']
                      : ['Instant access after checkout', 'Secure payment', isFree ? 'No credit card required' : 'One-time purchase, no subscription']
                  ).map((t) => (
                    <div key={t} className="flex items-center gap-2.5 font-body text-body-sm text-on-surface-variant">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <ProductReviews productId={product._id || product.id} storeHandle={handle} />
        </section>
      </main>

      <footer className="border-t border-outline-variant/60 bg-surface-container-lowest/60">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            {store?.avatar ? (
              <img src={store.avatar} alt={coachName} className="w-8 h-8 rounded-lg object-cover shadow-sm" />
            ) : (
              <span className="w-8 h-8 rounded-lg bg-primary text-on-primary inline-flex items-center justify-center font-label text-label-sm">
                {(coachName || 'S').split(' ').filter(Boolean).slice(0,2).map((w) => w[0]).join('').toUpperCase()}
              </span>
            )}
            <div>
              <p className="font-headline text-title-lg text-on-surface">{coachName}</p>
              <p className="font-body text-label-sm text-on-surface-variant">Creator store</p>
            </div>
          </div>
          <p className="font-body text-label-sm text-on-surface-variant">Powered by <span className="font-title text-on-surface">kofiLartey</span> · Secure digital delivery</p>
        </div>
      </footer>
    </div>
  );
}
