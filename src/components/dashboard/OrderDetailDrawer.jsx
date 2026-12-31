import { AlertTriangle, CheckCircle2, FileText, Send, X } from 'lucide-react';
import { useState } from 'react';
import { formatMoney, isFreeTier, isPayoutReady, payoutStatusMeta, platformFeeRate } from '../../settings/billingStore';
import ConfirmModal from '../ui/ConfirmModal';

export default function OrderDetailDrawer({ order, billing, onClose, onResend, onRefund, onUpdateStatus }) {
  const [confirm, setConfirm] = useState(null);
  if (!order) return null;
  const refunded = order.status === 'refunded';
  const payoutReady = isPayoutReady(billing);
  const payoutMeta = payoutStatusMeta(billing?.payout?.status);
  const amountMinor = Number(order.total || 0);
  const amount = amountMinor / 100;
  const currency = order.currency || billing?.currency || 'GBP';
  const storedFee = order?.platformFee;
  const hasStoredFee = storedFee && (storedFee.amount !== undefined || storedFee.rate !== undefined);
  const feeRate = hasStoredFee ? Number(storedFee.rate || 0) : platformFeeRate(billing);
  const platformFeeMinor = hasStoredFee ? Number(storedFee.amount || 0) : Math.round(amountMinor * feeRate);
  const platformFee = refunded ? 0 : platformFeeMinor / 100;
  const netMinor = hasStoredFee && order?.netAmount !== undefined ? Number(order.netAmount || 0) : Math.max(0, amountMinor - platformFeeMinor);
  const net = refunded ? 0 : netMinor / 100;
  const feeLabel = hasStoredFee ? (feeRate > 0 ? `(${Math.round(feeRate * 100)}% applied)` : '(waived on paid plan)') : (isFreeTier(billing) ? '(5% free tier)' : '(0%)');
  const destination = billing?.payout?.accountLabel || 'No payout account connected';
  const provider = (billing?.payout?.provider || 'paystack').replace(/^./, (c) => c.toUpperCase());

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/35 flex justify-end p-0 sm:p-3" role="dialog" aria-modal="true" aria-label={`Order ${order.id} details`} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="w-full max-w-lg bg-surface-container-lowest h-full sm:h-auto sm:max-h-full sm:rounded-2xl border-l sm:border border-outline-variant shadow-xl flex flex-col justify-between overflow-y-auto">
        <div className="flex flex-col">
          <div className="px-4 sm:px-gutter-xl py-4 sm:py-gutter-lg border-b border-outline-variant/60 flex items-start justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm flex-wrap">
              <h2 className="font-headline text-headline-md text-on-surface tabular-nums">Order {order.id}</h2>
              <span className={`rounded-full px-3 py-0.5 font-label text-label-sm ${refunded ? 'bg-coral-tint text-on-coral-tint' : order.status === 'pending' ? 'bg-surface-container text-on-surface-variant' : order.status === 'shipped' ? 'bg-violet-100 text-violet-700' : 'bg-primary-tint text-on-primary-tint'}`}>{order.status === 'delivered' ? 'Delivered' : order.status === 'shipped' ? 'Shipped' : refunded ? 'Refunded' : order.status === 'pending' ? 'Pending' : 'Paid'}</span>
              {!payoutReady ? <span className={`rounded-full px-3 py-0.5 font-label text-label-sm ${payoutMeta.tone}`}>Payout {payoutMeta.label.toLowerCase()}</span> : null}
            </div>
            <button type="button" aria-label="Close order drawer" onClick={onClose} className="w-9 h-9 rounded-full border border-outline-variant inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="p-4 sm:p-gutter-xl flex flex-col gap-6 sm:gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-md text-on-surface-variant uppercase tracking-wide">Buyer</h3>
              <div className="rounded-md bg-surface-container-low border border-outline-variant/60 p-gutter-md flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-title-md text-on-surface">{order.name}</span>
                  <span className="font-body text-body-sm text-on-surface-variant tabular-nums">{order.date}, 14:18 GMT</span>
                </div>
                <span className="font-body text-body-sm text-on-surface-variant">{order.email}</span>
                <div className="pt-2 mt-1 border-t border-outline-variant/50 flex items-center justify-between gap-2 font-body text-body-sm text-on-surface-variant">
                  <span>Payment: recorded</span>
                  <span>Source: {order.storeHandle || 'Store'}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-md text-on-surface-variant uppercase tracking-wide">Product</h3>
              <div className="rounded-md bg-surface-container-lowest border border-outline-variant shadow-sm p-gutter-md flex flex-col gap-gutter-md">
                <div className="flex items-center gap-gutter-md">
                  <span className="w-11 h-11 rounded bg-primary-tint text-on-primary-tint inline-flex items-center justify-center shrink-0"><FileText className="h-5 w-5" aria-hidden="true" /></span>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="font-title text-title-md text-on-surface">{order.product}</span>
                    <span className="font-body text-body-sm text-on-surface-variant">Paid download - PDF &amp; DOCX - 2 of 5 downloads used</span>
                  </div>
                </div>
                <div className="pt-gutter-sm border-t border-outline-variant/60 flex flex-col gap-1.5 font-body text-body-sm tabular-nums">
                  <div className="flex justify-between text-on-surface-variant"><span>Item price</span><span>{formatMoney(amount, currency)}</span></div>
                  <div className="flex justify-between text-on-surface-variant"><span>Platform fee {feeLabel}</span><span>-{formatMoney(platformFee, currency)}</span></div>
                  <div className="flex justify-between font-title text-title-md text-on-surface pt-1"><span>Net after fee</span><span>{formatMoney(net, currency)}</span></div>
                  <div className="flex justify-between text-on-surface-variant pt-1"><span>Payout destination</span><span className="text-right">{destination}</span></div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-label text-label-md text-on-surface-variant uppercase tracking-wide">Order status</h3>
              <div className="rounded-md bg-surface-container-low border border-outline-variant/60 p-gutter-md flex flex-col gap-3">
                <p className="font-body text-body-sm text-on-surface-variant">Update fulfillment status for this order.</p>
                <div className="flex flex-wrap gap-2">
                  {['paid','processing','shipped','delivered','refunded'].map((st) => (
                    <button key={st} type="button" onClick={() => st === 'refunded' ? setConfirm({ type: 'refund' }) : onUpdateStatus?.(order, st)} className={`rounded-full px-3 py-1.5 font-label text-label-sm border transition-colors ${order.status === st ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-lowest border-outline-variant text-on-surface hover:bg-surface-container-low'}`}>
                      {st.charAt(0).toUpperCase() + st.slice(1)}
                    </button>
                  ))}
                </div>
                {order.fulfillment === 'physical' ? <p className="font-body text-label-sm text-on-surface-variant">Physical order: mark as <span className="text-on-surface">Shipped</span> when handed to courier, then <span className="text-on-surface">Delivered</span>.</p> : <p className="font-body text-label-sm text-on-surface-variant">Digital/service order: status changes are for record keeping.</p>}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <button type="button" onClick={() => setConfirm({ type: 'resend' })} className="w-full inline-flex items-center justify-center gap-gutter-xs rounded-full bg-primary text-on-primary px-gutter-lg py-3 font-label text-label-lg hover:bg-primary-container">
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Resend download link</span>
              </button>
              {order.resent ? (
                <div className="rounded bg-primary-tint text-on-primary-tint px-3 py-2 font-body text-body-sm flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Fresh download link sent to {order.email}.</span>
                </div>
              ) : null}
            </div>

            <div className="rounded-md bg-coral-tint/40 border border-secondary-container p-gutter-md flex flex-col gap-gutter-sm">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="h-5 w-5 text-error shrink-0 mt-0.5" aria-hidden="true" />
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-on-surface">{payoutReady ? `Refund ${formatMoney(amount, currency)} to ${order.name}?` : 'Payout setup required for refunds'}</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {payoutReady
                      ? `This returns ${formatMoney(amount, currency)} via ${provider} and deducts the refunded amount from your remaining balance. This cannot be undone.`
                      : `Connect and verify a payout account in Settings > Billing before issuing refunds through ${provider}. You can still review the order details now.`}
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm pt-1">
                <button type="button" onClick={() => setConfirm({ type: 'refund' })} disabled={refunded || !payoutReady} className="flex-1 inline-flex items-center justify-center rounded-full bg-error text-on-error px-gutter-md py-2.5 font-label text-label-md hover:opacity-90 disabled:opacity-50">{refunded ? 'Refunded' : 'Issue refund'}</button>
                <button type="button" onClick={onClose} className="flex-1 inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-md py-2.5 font-label text-label-md hover:bg-surface-container-low">Cancel</button>
              </div>
              {refunded ? <p className="font-body text-body-sm text-error pt-1">Refund of {formatMoney(amount, currency)} issued via {provider}.</p> : null}
              {!payoutReady && !refunded ? <p className="font-body text-body-sm text-on-surface-variant pt-1">Payout status: {payoutMeta.label}.</p> : null}
            </div>
          </div>
        </div>
      </section>
      <ConfirmModal
        open={confirm?.type === 'resend'}
        title="Resend download link?"
        message={`Send a fresh download link to ${order.email}. This sends a fresh download link to the customer.`}
        confirmLabel="Resend link"
        onClose={() => setConfirm(null)}
        onConfirm={() => { onResend(order); setConfirm(null); }}
      />
      <ConfirmModal
        open={confirm?.type === 'refund'}
        title={`Refund ${formatMoney(amount, currency)}?`}
        message={`This will mark the order as refunded. This action cannot be undone.`}
        confirmLabel="Confirm refund"
        tone="danger"
        onClose={() => setConfirm(null)}
        onConfirm={() => { onRefund(order); setConfirm(null); }}
      />
    </div>
  );
}

