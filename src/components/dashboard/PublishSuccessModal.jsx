import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Download, Mail, MessageCircle, Share2 } from 'lucide-react';

export default function PublishSuccessModal({ open, onClose, storeUrl = '/store/kofi' }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(storeUrl);
    } catch {
      // no-op fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/40 flex items-center justify-center p-5" role="dialog" aria-modal="true" aria-labelledby="publish-success-title" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-md rounded-md bg-surface-container-lowest border border-outline-variant p-gutter-xl shadow-[0_24px_64px_-16px_rgba(30,27,22,0.25)] flex flex-col items-center text-center gap-gutter-lg">
        <div className="flex flex-col items-center gap-gutter-sm">
          <span className="w-12 h-12 rounded-full bg-primary-tint text-on-primary-tint inline-flex items-center justify-center">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 id="publish-success-title" className="font-headline text-headline-md text-on-surface">Your store is live!</h2>
          <p className="font-body text-body-sm text-on-surface-variant text-pretty">Share your link in your LinkedIn bio, email signature, or coaching slides.</p>
        </div>

        <div className="w-full rounded-full border border-outline-variant bg-surface-container-low p-1.5 pl-gutter-md flex items-center justify-between gap-gutter-sm">
          <span className="font-mono text-label-md text-on-surface truncate">{storeUrl}</span>
          <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-gutter-md py-2 font-label text-label-sm hover:bg-primary-container shrink-0">
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>

        <div className="w-full flex flex-wrap items-center justify-center gap-gutter-xs">
          <button type="button" className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low"><Share2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" /><span>LinkedIn</span></button>
          <button type="button" className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low"><MessageCircle className="h-3.5 w-3.5 text-primary" aria-hidden="true" /><span>X / Twitter</span></button>
          <button type="button" className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low"><Mail className="h-3.5 w-3.5 text-primary" aria-hidden="true" /><span>Email</span></button>
        </div>

        <div className="w-full rounded-md bg-surface-container-low border border-outline-variant/60 p-gutter-md flex items-center justify-between gap-gutter-md text-left">
          <div className="w-24 h-24 rounded bg-surface-container-lowest p-2 border border-outline-variant/50 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 64 64" className="w-full h-full text-primary" aria-label="QR code for store link">
              <rect x="4" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="4"></rect>
              <rect x="10" y="10" width="6" height="6" fill="currentColor"></rect>
              <rect x="42" y="4" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="4"></rect>
              <rect x="48" y="10" width="6" height="6" fill="currentColor"></rect>
              <rect x="4" y="42" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="4"></rect>
              <rect x="10" y="48" width="6" height="6" fill="currentColor"></rect>
              <rect x="28" y="6" width="6" height="6" fill="currentColor"></rect>
              <rect x="28" y="16" width="6" height="6" fill="currentColor"></rect>
              <rect x="28" y="28" width="8" height="8" fill="#DDD6FE"></rect>
              <rect x="6" y="28" width="6" height="6" fill="currentColor"></rect>
              <rect x="16" y="28" width="6" height="6" fill="currentColor"></rect>
              <rect x="42" y="28" width="6" height="6" fill="currentColor"></rect>
              <rect x="52" y="28" width="8" height="6" fill="currentColor"></rect>
              <rect x="28" y="42" width="6" height="6" fill="currentColor"></rect>
              <rect x="38" y="42" width="6" height="6" fill="currentColor"></rect>
              <rect x="50" y="42" width="10" height="6" fill="currentColor"></rect>
              <rect x="28" y="52" width="10" height="8" fill="currentColor"></rect>
              <rect x="44" y="52" width="6" height="8" fill="currentColor"></rect>
              <rect x="54" y="54" width="6" height="6" fill="currentColor"></rect>
            </svg>
          </div>
          <div className="flex flex-col gap-gutter-xs flex-1">
            <span className="font-title text-title-md text-on-surface">Store QR code</span>
            <span className="font-body text-body-sm text-on-surface-variant">Add to webinar slides or business cards.</span>
            <button type="button" className="inline-flex items-center gap-1 self-start font-label text-label-md text-primary hover:underline">
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PNG</span>
            </button>
          </div>
        </div>

        <button type="button" onClick={onClose} className="w-full inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-gutter-lg py-3 font-label text-label-lg hover:bg-primary-container">
          Back to store editor
        </button>
      </div>
    </div>
  );
}
