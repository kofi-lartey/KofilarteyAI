import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Download, Mail, ReceiptText, ShieldCheck, XCircle } from 'lucide-react';
import { getPublicStore } from '../lib/profileApi';
import { verifyCheckout } from '../lib/paymentsApi';

function formatMoney(amountMinor, currency = 'GBP') {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(Number(amountMinor || 0) / 100);
}

export default function PublicProductSuccess() {
  const { handle = 'kofi', slug } = useParams();
  const { state } = useLocation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [store, setStore] = useState(null);
  const [order, setOrder] = useState(state?.email ? state : null);
  const [status, setStatus] = useState(state?.email ? 'paid' : 'verifying'); // verifying | paid | failed
  const [error, setError] = useState('');

  const reference = params.get('reference') || params.get('trxref') || '';

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [slug, reference]);
  useEffect(() => { document.title = 'Order confirmation | kofiLartey'; }, []);
  useEffect(() => {
    let on = true;
    (async () => {
      try { const r = await getPublicStore(handle); if (on && r.ok) setStore(r.data?.store || r.store || null); } catch {}
    })();
    return () => { on = false; };
  }, [handle]);

  useEffect(() => {
    let on = true;
    if (!reference) {
      if (!state?.email) setStatus('missing');
      return () => { on = false; };
    }
    (async () => {
      setStatus('verifying');
      setError('');
      const r = await verifyCheckout(reference);
      if (!on) return;
      if (r.ok && r.verified && r.order) {
        const o = r.order;
        setOrder({
          firstName: (o.customerName || '').split(' ')[0] || 'there',
          email: o.customerEmail || o.payment?.metadata?.email || '',
          productTitle: o.items?.length === 1 ? o.items[0].title : `${o.items?.length || 0} items`,
          amount: o.total,
          currency: o.currency || 'GBP',
          items: (o.items || []).map((i) => ({ title: i.title, qty: i.qty, price: i.price, slug: '' })),
          orderId: o._id,
          reference: o.payment?.reference || reference,
        });
        setStatus('paid');
        try { localStorage.removeItem('kl_pending_checkout'); } catch {}
      } else {
        setError(r.error || 'Payment could not be verified.');
        setStatus('failed');
      }
    })();
    return () => { on = false; };
  }, [reference, state]);

  if (status === 'verifying') {
    return (
      <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[28px] border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-primary-tint text-primary inline-flex items-center justify-center mx-auto">
            <span className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" aria-hidden="true" />
          </div>
          <h1 className="font-headline text-headline-md text-on-surface mt-5">Verifying payment</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2">Please wait while we confirm your Paystack payment.</p>
        </div>
      </div>
    );
  }

  if (status !== 'paid' || !order) {
    return (
      <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[28px] border border-outline-variant bg-surface-container-lowest p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-error-container/40 text-error inline-flex items-center justify-center mx-auto">
            {status === 'missing' ? <ReceiptText className="h-6 w-6" aria-hidden="true" /> : <XCircle className="h-6 w-6" aria-hidden="true" />}
          </div>
          <h1 className="font-headline text-headline-md text-on-surface mt-5">{status === 'missing' ? 'No recent purchase found' : 'Payment not confirmed'}</h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2">{status === 'missing' ? 'Complete checkout to access your confirmation and receipt details.' : (error || 'Your payment was not completed. If you were charged, contact support with your reference.')}</p>
          {reference ? <p className="font-body text-label-sm text-on-surface-variant mt-3">Reference: <span className="font-mono">{reference}</span></p> : null}
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button type="button" onClick={() => navigate(`/store/${handle}`)} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-label text-label-md hover:bg-primary-container">Back to store</button>
          </div>
        </div>
      </div>
    );
  }

  const items = Array.isArray(order.items) && order.items.length ? order.items : [];
  const currency = order.currency || 'GBP';

  return (
    <div className="min-h-screen bg-[#FCFAFF] text-on-surface font-body antialiased">
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-48 right-[-120px] w-[360px] h-[360px] rounded-full bg-coral-tint blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-outline-variant/50 bg-[#FCFAFF]/85 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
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
          <span className="font-body text-body-sm text-on-surface-variant">Order confirmed</span>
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
              <h1 className="font-display text-[34px] leading-[40px] sm:text-display-md text-on-surface tracking-tight mt-2">Your order is confirmed</h1>
              <p className="font-body text-body-lg text-on-surface-variant mt-3 max-w-2xl">
                Thanks, {order.firstName || 'there'}. <span className="font-title text-on-surface">{order.productTitle || 'Your order'}</span> has been confirmed{order.email ? <>. A confirmation was sent to <span className="font-title text-on-surface">{order.email}</span></> : ''}.
              </p>
              {order.reference ? <p className="font-body text-label-sm text-on-surface-variant mt-3">Reference: <span className="font-mono">{order.reference}</span></p> : null}
            </div>

            <div className="mt-8 rounded-2xl bg-surface-container-low/60 border border-outline-variant/60 p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="font-title text-title-md text-on-surface">Order summary</p>
                <p className="font-title text-title-md text-on-surface tabular-nums">{formatMoney(order.amount || 0, currency)}</p>
              </div>
              <div className="mt-4 flex flex-col gap-3">
                {items.map((item, idx) => (
                  <div key={`${item.slug || idx}`} className="flex items-center justify-between gap-3 font-body text-body-sm">
                    <span className="text-on-surface">{item.title} <span className="text-on-surface-variant">× {item.qty || 1}</span></span>
                    <span className="text-on-surface-variant tabular-nums">{formatMoney((item.price || 0) * (item.qty || 1), currency)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 flex items-start gap-3">
                <Mail className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                <div><p className="font-title text-title-sm text-on-surface">Payment verified</p><p className="font-body text-body-sm text-on-surface-variant">Confirmed by Paystack{order.email ? ` for ${order.email}` : ''}.</p></div>
              </div>
              <div className="rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 flex items-start gap-3">
                <ShieldCheck className="h-4 w-4 text-primary mt-0.5 shrink-0" aria-hidden="true" />
                <div><p className="font-title text-title-sm text-on-surface">Secure payment</p><p className="font-body text-body-sm text-on-surface-variant">Processed securely via Paystack.</p></div>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to={`/store/${handle}`} className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-md hover:bg-primary-container transition-colors">
                <span>Back to store</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
