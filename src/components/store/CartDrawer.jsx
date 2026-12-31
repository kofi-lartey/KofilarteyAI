import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { cartCount, cartTotal, clearCart, loadCart, removeFromCart, updateCartQty } from '../../store/cartStore';
import { formatMoney } from '../../data/storeProducts';

export default function CartDrawer({ open, onClose, currency = 'GBP', onCheckout }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open) return;
    let mounted = true;
    const sync = async () => {
      try {
        const next = await loadCart();
        if (mounted) setItems(next);
      } catch {
        if (mounted) setItems([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    sync();
    window.addEventListener('kl:cart-updated', sync);
    return () => { mounted = false; window.removeEventListener('kl:cart-updated', sync); };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-on-surface/35 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <aside className="w-full max-w-md h-full bg-surface-container-lowest border-l border-outline-variant shadow-2xl flex flex-col">
          <div className="px-5 py-4 border-b border-outline-variant/70 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center"><ShoppingBag className="h-5 w-5" aria-hidden="true" /></span>
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">Your cart</h2>
              </div>
            </div>
            <button type="button" onClick={onClose} aria-label="Close cart" className="w-10 h-10 rounded-full border border-outline-variant inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"><X className="h-4 w-4" aria-hidden="true" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-5 flex items-center justify-center">
            <p className="font-body text-body-sm text-on-surface-variant">Loading cart...</p>
          </div>
        </aside>
      </div>
    );
  }

  const total = cartTotal(items);
  const count = cartCount(items);

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/35 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside className="w-full max-w-md h-full bg-surface-container-lowest border-l border-outline-variant shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-outline-variant/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center"><ShoppingBag className="h-5 w-5" aria-hidden="true" /></span>
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Your cart</h2>
              <p className="font-body text-label-sm text-on-surface-variant">{count} item{count === 1 ? '' : 's'}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close cart" className="w-10 h-10 rounded-full border border-outline-variant inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"><X className="h-4 w-4" aria-hidden="true" /></button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {items.length === 0 ? (
            <div className="m-auto text-center py-10">
              <div className="w-14 h-14 rounded-2xl bg-surface-container-low text-on-surface-variant inline-flex items-center justify-center mx-auto"><ShoppingBag className="h-6 w-6" aria-hidden="true" /></div>
              <p className="font-title text-title-lg text-on-surface mt-4">Your cart is empty</p>
              <p className="font-body text-body-sm text-on-surface-variant mt-1">Add a product to see it here.</p>
            </div>
          ) : items.map((item) => (
            <div key={item.id} className="rounded-2xl border border-outline-variant/70 bg-surface-container-low/30 p-4 flex gap-3">
              {item.image ? (
                <img src={item.image} alt={item.title} className="w-16 h-16 rounded-xl object-cover border border-outline-variant/50 shrink-0 bg-surface-container-low" />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary-tint to-coral-tint/60 border border-outline-variant/50 shrink-0" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-title text-title-md text-on-surface truncate">{item.title}</p>
                    <p className="font-body text-label-sm text-on-surface-variant mt-0.5">{item.subtitle || 'Digital product'}</p>
                  </div>
                  <button type="button" onClick={async () => { const next = await removeFromCart(item.id); setItems(next); }} aria-label={`Remove ${item.title}`} className="text-on-surface-variant hover:text-error p-1"><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface-container-lowest">
                    <button type="button" aria-label="Decrease quantity" onClick={async () => { const next = await updateCartQty(item.id, Number(item.qty || 1) - 1); setItems(next); }} className="w-8 h-8 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface"><Minus className="h-3.5 w-3.5" aria-hidden="true" /></button>
                    <span className="w-8 text-center font-label text-label-md text-on-surface tabular-nums">{item.qty}</span>
                    <button type="button" aria-label="Increase quantity" onClick={async () => { const next = await updateCartQty(item.id, Number(item.qty || 1) + 1); setItems(next); }} className="w-8 h-8 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface"><Plus className="h-3.5 w-3.5" aria-hidden="true" /></button>
                  </div>
                  <span className="font-title text-title-md text-on-surface tabular-nums">{formatMoney(Number(item.price || 0) * Number(item.qty || 1), currency)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-outline-variant/70 p-5 bg-surface-container-low/20">
          <div className="flex items-center justify-between gap-4 mb-4">
            <span className="font-body text-body-sm text-on-surface-variant">Subtotal</span>
            <span className="font-headline text-headline-sm text-on-surface tabular-nums">{formatMoney(total, currency)}</span>
          </div>
          <p className="font-body text-label-sm text-on-surface-variant mb-4">Taxes and delivery calculated at checkout (demo).</p>
          <button type="button" disabled={items.length === 0} onClick={() => onCheckout?.(items)} className="w-full inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-3 font-label text-label-lg hover:bg-primary-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed">Checkout</button>
          {items.length > 0 ? <button type="button" onClick={async () => { await clearCart(); setItems([]); }} className="w-full mt-2 inline-flex items-center justify-center rounded-full px-5 py-2.5 font-label text-label-md text-on-surface-variant hover:bg-surface-container-low">Clear cart</button> : null}
        </div>
      </aside>
    </div>
  );
}
