import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, Download, ExternalLink, Mail, MessageCircle, Share2 } from 'lucide-react';

export default function PublishSuccessModal({ open, onClose, storeUrl = '' }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const copy = async () => {
    if (!storeUrl) return;
    try {
      await navigator.clipboard?.writeText(storeUrl);
    } catch {
      const ta = document.createElement('textarea'); ta.value = storeUrl; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const qrSrc = storeUrl ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=${encodeURIComponent(storeUrl)}` : '';

  const downloadQr = async () => {
    if (!qrSrc) return;
    try {
      const res = await fetch(qrSrc);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'store-qr.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      window.open(qrSrc, '_blank', 'noopener,noreferrer');
    }
  };

  const shareText = encodeURIComponent('Check out my store');
  const encodedUrl = encodeURIComponent(storeUrl || '');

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
          <span className="font-mono text-label-md text-on-surface truncate">{storeUrl || 'Store link unavailable'}</span>
          <button type="button" onClick={copy} disabled={!storeUrl} className="inline-flex items-center gap-1.5 rounded-full bg-primary text-on-primary px-gutter-md py-2 font-label text-label-sm hover:bg-primary-container shrink-0 disabled:opacity-60">
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>

        <div className="w-full flex flex-wrap items-center justify-center gap-gutter-xs">
          <a href={storeUrl ? `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` : '#'} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low"><Share2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" /><span>LinkedIn</span></a>
          <a href={storeUrl ? `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${shareText}` : '#'} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low"><MessageCircle className="h-3.5 w-3.5 text-primary" aria-hidden="true" /><span>X / Twitter</span></a>
          <a href={storeUrl ? `mailto:?subject=${shareText}&body=${encodedUrl}` : '#'} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low"><Mail className="h-3.5 w-3.5 text-primary" aria-hidden="true" /><span>Email</span></a>
        </div>

        <div className="w-full rounded-md bg-surface-container-low border border-outline-variant/60 p-gutter-md flex items-center justify-between gap-gutter-md text-left">
          <div className="w-24 h-24 rounded bg-surface-container-lowest p-2 border border-outline-variant/50 shrink-0 flex items-center justify-center overflow-hidden">
            {qrSrc ? <img src={qrSrc} alt="QR code for store link" className="w-full h-full object-contain" /> : <div className="w-full h-full bg-surface-container-low" />}
          </div>
          <div className="flex flex-col gap-gutter-xs flex-1">
            <span className="font-title text-title-md text-on-surface">Store QR code</span>
            <span className="font-body text-body-sm text-on-surface-variant">Scan to open your live store from any device.</span>
            <button type="button" onClick={downloadQr} disabled={!qrSrc} className="inline-flex items-center gap-1 self-start font-label text-label-md text-primary hover:underline disabled:opacity-60">
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PNG</span>
            </button>
          </div>
        </div>

        <div className="w-full flex flex-col gap-2">
          <a href={storeUrl || '#'} target="_blank" rel="noreferrer" className={`w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-gutter-lg py-3 font-label text-label-lg hover:bg-primary-container ${!storeUrl ? 'pointer-events-none opacity-60' : ''}`}>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span>View store</span>
          </a>
          <button type="button" onClick={onClose} className="w-full inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface px-gutter-lg py-3 font-label text-label-lg hover:bg-surface-container-low">
            Back to store editor
          </button>
        </div>
      </div>
    </div>
  );
}
