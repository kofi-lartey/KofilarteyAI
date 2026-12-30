import { useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Download, Mail, ReceiptText, ShieldCheck } from 'lucide-react';
import { PRODUCTS, downloadText, formatMoney } from '../data/storeProducts';

export default function PublicProductSuccess() {
  const { handle = 'kofi', slug } = useParams();
  const isCartSuccess = !slug || window.location.pathname.endsWith('/checkout/success');
  const { state } = useLocation();
  const navigate = useNavigate();
  const product = slug ? PRODUCTS[slug] : null;

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [slug]);
  useEffect(() => {
    if (isCartSuccess) document.title = 'Order confirmed | kofiLartey';
    else if (product) document.title = `Purchase confirmed — ${product.title} | kofiLartey`;
  }, [product, isCartSuccess]);

  const order = useMemo(() => {
    if (isCartSuccess) return state?.email ? state : null;
    if (state?.email && state?.productSlug === slug) return state;
    return null;
  }, [state, slug, isCartSuccess]);

  if (!isCartSuccess && (!product || product.type !== 'paid')) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[28px] border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm">
          <h1 className="font-headline text-headline-md text-on-surface">Page unavailable</h1>
          <Link to={`/store/${handle}`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-label text-label-md hover:bg-primary-container">Back to store</Link>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[28px] border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-primary-tint text-primary inline-flex items-center justify-center mx-auto">
            <ReceiptText className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-headline text-headline-md text-on-surface mt-5">No recent purchase found</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2">Complete checkout to access your confirmation and receipt details.</p>
          <button type="button" onClick={() => navigate(isCartSuccess ? `/store/${handle}` : `/store/${handle}/products/${product?.slug}/checkout`)} className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-label text-label-md hover:bg-primary-container">{isCartSuccess ? 'Back to store' : 'Go to checkout'}</button>
        </div>
      </div>
    );
  }

  const items = Array.isArray(order.items) && order.items.length ? order.items : (product ? [{ title: product.title, price: product.price, qty: 1, slug: product.slug, type: product.type }] : []);
  const downloadable = !isCartSuccess && product?.downloadName;

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body antialiased">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-48 right-[-120px] w-[360px] h-[360px] rounded-full bg-coral-tint blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-outline-variant/50 bg-[#FCFAFF]/85 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link to={`/store/${handle}`} className="inline-flex items-center min-w-0" aria-label="kofiLartey home">
            <img src="/kofilartey-logo.png" alt="kofiLartey" className="h-8 w-auto" draggable="false" />
          </Link>
          <span className="font-body text-body-sm text-on-surface-variant">Order {order.orderId || 'confirmed'}</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <div className="max-w-3xl mx-auto">
          <div className="rounded-[32px] border border-outline-variant/70 bg-surface-container-lowest p-7 sm:p-10 shadow-[0_24px_70px_-24px_rgba(124,58,237,0.30)]">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-primary text-on-primary inline-flex items-center justify-center shadow-md shadow-primary/20">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <p className="font-label text-label-md text-primary uppercase tracking-wide mt-6">Payment successful</p>
              <h1 className="font-display text-[34px] leading-[40px] sm:text-display-md text-on-surface tracking-tight mt-2">{isCartSuccess ? 'Your order is confirmed' : 'Your purchase is ready'}</h1>
              <p className="font-body text-body-lg text-on-surface-variant mt-3 max-w-2xl">
                Thanks, {order.firstName || 'there'}. <span className="font-title text-on-surface">{isCartSuccess ? (order.productTitle || 'Your order') : (product?.title || 'Your purchase')}</span> {isCartSuccess ? 'has been confirmed.' : 'is ready for immediate download.'} A confirmation{downloadable ? ' and copy' : ''} has been sent to <span className="font-title text-on-surface">{order.email}</span>.
              </p>
            </div>

            <div className="mt-8 rounded-[24px] bg-surface-container-low border border-outline-variant/60 p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-title text-title-lg text-on-surface">{isCartSuccess ? 'Order summary' : (product?.title || 'Order')}</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">{isCartSuccess ? `${items.length} item${items.length === 1 ? '' : 's'}` : 'Digital download'} • {formatMoney(order.amount ?? product?.price ?? 0)}</p>
                </div>
                {downloadable ? (
                  <button type="button" onClick={() => downloadText(product.downloadName, product.downloadContent)} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3.5 font-label text-label-md hover:bg-primary-container transition-colors shadow-sm shrink-0">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download now
                  </button>
                ) : null}
              </div>
              {items.length ? (
                <div className="flex flex-col gap-2">
                  {items.map((item, idx) => (
                    <div key={`${item.title || 'item'}-${idx}`} className="flex items-center justify-between gap-3 font-body text-body-sm">
                      <span className="text-on-surface-variant">{item.title || 'Item'}{item.qty > 1 ? ` × ${item.qty}` : ''}</span>
                      <span className="text-on-surface tabular-nums">{formatMoney(Number(item.price || 0) * Number(item.qty || 1))}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-5">
                <div className="flex items-center gap-2 text-primary">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <p className="font-title text-title-md text-on-surface">{downloadable ? 'Immediate access' : 'Order confirmed'}</p>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant mt-2">{downloadable ? 'Your file is available to download right now from this page.' : 'Your demo order confirmation is complete. Multi-item fulfillment/download delivery would be handled by the backend in production.'}</p>
              </div>
              <div className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest p-5">
                <div className="flex items-center gap-2 text-primary">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <p className="font-title text-title-md text-on-surface">Email confirmation sent</p>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant mt-2">We’ve sent a confirmation to <span className="font-title text-on-surface">{order.email}</span> (demo confirmation).</p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-outline-variant/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="font-body text-body-sm text-on-surface-variant flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />Secure purchase confirmed</p>
              <Link to={`/store/${handle}`} className="inline-flex items-center gap-2 font-label text-label-md text-primary hover:underline">
                Back to store
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
