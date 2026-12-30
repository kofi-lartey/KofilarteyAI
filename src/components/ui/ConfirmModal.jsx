import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', tone = 'primary', onConfirm, onClose, busy = false }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, busy]);
  if (!open) return null;
  const danger = tone === 'danger';
  return (
    <div className="fixed inset-0 z-[60] bg-on-surface/40 backdrop-blur-[2px] flex items-center justify-center p-5" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <div className="w-full max-w-md rounded-2xl bg-surface-container-lowest border border-outline-variant shadow-[0_24px_70px_-16px_rgba(17,17,24,0.28)] p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className={`w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 ${danger ? 'bg-error-container/50 text-error' : 'bg-primary-tint text-primary'}`}>
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">{title}</h2>
              <p className="mt-1 font-body text-body-sm text-on-surface-variant leading-6">{message}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} disabled={busy} aria-label="Close" className="w-9 h-9 rounded-full border border-outline-variant inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low disabled:opacity-50"><X className="h-4 w-4" aria-hidden="true" /></button>
        </div>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} disabled={busy} className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low disabled:opacity-50">{cancelLabel}</button>
          <button type="button" onClick={onConfirm} disabled={busy} className={`inline-flex items-center justify-center rounded-full px-4 py-2.5 font-label text-label-md transition-colors disabled:opacity-50 ${danger ? 'bg-error text-on-error hover:opacity-90' : 'bg-primary text-on-primary hover:bg-primary-container'}`}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
