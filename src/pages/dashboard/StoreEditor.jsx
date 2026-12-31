import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext';
import { rewriteText } from '../../lib/aiApi';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileText,
  GripVertical,
  Link2,
  Plus,
  Smartphone,
  Sparkles,
  Store as StoreIcon,
  Video,
  Wand2,
  X,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import PublishSuccessModal from '../../components/dashboard/PublishSuccessModal';
import ConfirmModal from '../../components/ui/ConfirmModal';
import { getMyStore, updateMyStore } from '../../lib/profileApi';
import { createProduct, listMyProducts, updateProduct } from '../../lib/productsApi';
import { loadOnboarding, saveOnboarding } from '../../components/onboarding/onboardingStore';

const ADD_BLOCK_OPTIONS = [
  { id: 'paid-download', title: 'Paid download', description: 'Sell CV templates, PDF guides, or Notion kits with instant delivery.', icon: FileText, iconWrap: 'bg-primary-tint text-primary', badge: 'Popular' },
  { id: 'free-download', title: 'Free download', description: 'Grow your email list with a free checklist or sample CV.', icon: Download, iconWrap: 'bg-coral-tint text-on-coral-tint' },
  { id: 'booking', title: 'Booking', description: 'Let buyers book and pay for 1:1 coaching calls from your calendar.', icon: Video, iconWrap: 'bg-primary-tint text-primary' },
  { id: 'physical', title: 'Physical product', description: 'Sell physical goods with photos, variants, stock, and delivery details.', icon: StoreIcon, iconWrap: 'bg-emerald-50 text-emerald-700' },
  { id: 'link', title: 'Link', description: 'Send visitors to your newsletter, portfolio, or LinkedIn.', icon: Link2, iconWrap: 'bg-surface-container-high text-on-surface' },
];

function typeLabel(type) {
  if (type === 'booking') return 'Booking';
  if (type === 'free-download') return 'Free download';
  if (type === 'paid-download') return 'Paid download';
  if (type === 'physical') return 'Physical';
  if (type === 'link') return 'Link';
  return 'Product';
}

function iconFor(type) {
  if (type === 'booking') return Video;
  if (type === 'free-download') return Download;
  if (type === 'physical') return StoreIcon;
  if (type === 'link') return Link2;
  return FileText;
}

function toneFor(type) {
  if (type === 'physical') return { wrap: 'bg-emerald-50 text-emerald-700', soft: 'bg-emerald-50/40' };
  if (type === 'booking') return { wrap: 'bg-primary-tint text-primary', soft: 'bg-primary-tint/30' };
  if (type === 'free-download') return { wrap: 'bg-coral-tint text-on-coral-tint', soft: 'bg-coral-tint/30' };
  return { wrap: 'bg-primary-tint text-primary', soft: 'bg-primary-tint/30' };
}

function normalizeProductType(type = '') {
  const t = String(type).toLowerCase();
  if (t.includes('book')) return 'booking';
  if (t.includes('physical')) return 'physical';
  if (t.includes('free')) return 'free-download';
  if (t.includes('link')) return 'link';
  return 'digital';
}

function priceToPence(price) {
  if (price === null || price === undefined) return 0;
  const raw = String(price).trim().toLowerCase();
  if (!raw || raw === 'free') return 0;
  const n = Number(raw.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}

function mapDraftProduct(p, idx) {
  const type = normalizeProductType(p?.type);
  const title = String(p?.title || `Product ${idx + 1}`).trim() || `Product ${idx + 1}`;
  const description = String(p?.description || '').trim();
  return {
    title,
    description,
    type,
    price: priceToPence(p?.price),
    currency: 'GBP',
    status: 'draft',
    isActive: false,
  };
}

function mapProduct(p) {
  const price = Number(p.price || 0) / 100;
  const type = p.type || 'paid-download';
  return {
    id: p._id,
    title: p.title,
    type,
    price,
    subtitle: p.subtitle || (type === 'free-download' ? 'Free download  ·  Lead magnet' : type === 'booking' ? `Booking  ·  GHS${price}` : type === 'physical' ? `Physical product  ·  GHS${price}` : `Paid download  ·  GHS${price}`),
    icon: iconFor(type),
    tone: toneFor(type),
    active: p.isActive !== false && p.status !== 'draft',
    editHref: `/dashboard/products/${p._id}/edit`,
    raw: p,
  };
}

function GlobeIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" className="text-primary/70 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 12h18M12 3c2.5 2.5 4 5.5 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.5-4-9s1.5-6.5 4-9Z" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function BlockAIModal({ block, onClose, onSaved }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!block) return;
    const raw = block.raw || {};
    setTitle(block.title || raw.title || '');
    setDescription(raw.description || '');
    setPrice(block.price != null ? String(block.price) : '');
    setError('');
    setNotice('');
    setBusy(null);
  }, [block]);

  const applyText = async (prompt, context) => {
    if (busy) return null;
    setBusy('ai'); setError(''); setNotice('');
    try {
      const r = await rewriteText({ prompt, context });
      const text = (r && (r.text || r.data?.text)) || '';
      if (!text) { setError('AI returned an empty response.'); return null; }
      return text;
    } catch {
      setError('Something went wrong. Check your connection and try again.');
      return null;
    } finally {
      setBusy(null);
    }
  };

  const rewriteDescription = async () => {
    const text = await applyText(
      'Rewrite this product/service description to be clearer and more persuasive. Keep the same facts and price. Return only the description text (max 800 characters).',
      `Title: ${title}\nType: ${block?.type}\nPrice: ${price}\nCurrent description:\n${description || ''}`
    );
    if (text) setDescription(text);
  };

  const suggestPrice = async () => {
    const text = await applyText(
      'Suggest a competitive price for this product/service. Reply with only a number in pounds (e.g. 25). Do not include anything else.',
      `Title: ${title}\nType: ${block?.type}\nCurrent description:\n${description || ''}\nCurrent price: ${price}`
    );
    if (!text) return;
    const n = Number(text.replace(/[^0-9.]/g, ''));
    if (Number.isFinite(n) && n > 0) setPrice(String(n));
    else setError('Could not read a price from the AI response.');
  };

  const save = async () => {
    if (!block?.id || busy) return;
    setBusy('save'); setError(''); setNotice('');
    try {
      const r = await updateProduct(block.id, {
        title: title.trim() || block.title,
        description: description.trim(),
        price: Math.round((Number(price) || 0) * 100),
      });
      if (!r.ok) { setError(r.error || 'Could not save the block.'); return; }
      setNotice('Block updated.');
      onSaved?.();
      onClose?.();
    } catch {
      setError('Could not reach the server. Is the backend running?');
    } finally {
      setBusy(null);
    }
  };

  if (!block) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/35 p-4" role="dialog" aria-modal="true" aria-labelledby="block-ai-title" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className="w-full max-w-xl max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border border-outline-variant/70 bg-surface-container-lowest shadow-[0_24px_70px_-20px_rgba(17,17,24,0.35)]">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-outline-variant/60 px-5 py-4 bg-surface-container-lowest/95 backdrop-blur">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-tint text-primary"><Sparkles className="h-4 w-4" aria-hidden="true" /></span>
            <div className="min-w-0">
              <h2 id="block-ai-title" className="font-headline text-[1.05rem] text-on-surface truncate">AI block editor</h2>
              <p className="font-body text-[12px] text-on-surface-variant truncate">{block.title}</p>
            </div>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-low"><X className="h-4 w-4" aria-hidden="true" /></button>
        </div>
        <div className="flex flex-col gap-4 p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Title</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 font-body text-body-sm text-on-surface outline-none focus:border-primary" />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-on-surface-variant">Price (GHS)</span>
              <input value={price} onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ''))} inputMode="decimal" className="rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 font-body text-body-sm text-on-surface outline-none focus:border-primary" />
            </label>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-sm text-on-surface-variant">Description / rich content</span>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={6} className="rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-3 font-body text-body-sm leading-6 text-on-surface outline-none focus:border-primary" />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={rewriteDescription} disabled={busy === 'ai'} className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-tint/50 px-4 py-2.5 font-label text-label-md text-on-primary-tint hover:bg-primary-tint disabled:opacity-60">
              <Sparkles className="h-4 w-4" aria-hidden="true" /> {busy === 'ai' ? 'Working...' : 'Rewrite description with AI'}
            </button>
            <button type="button" onClick={suggestPrice} disabled={busy === 'ai'} className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low disabled:opacity-60">
              <Sparkles className="h-4 w-4" aria-hidden="true" /> {busy === 'ai' ? 'Working...' : 'Suggest price with AI'}
            </button>
          </div>
          {error ? <p className="rounded-2xl border border-error/20 bg-error-container/30 px-4 py-3 font-body text-body-sm text-error">{error}</p> : null}
          {notice ? <p className="rounded-2xl border border-emerald-500/20 bg-emerald-50 px-4 py-3 font-body text-body-sm text-emerald-800">{notice}</p> : null}
          <div className="flex items-center justify-end gap-3 border-t border-outline-variant/60 pt-4">
            <button type="button" onClick={onClose} className="rounded-full px-4 py-2.5 font-label text-label-md text-on-surface-variant hover:bg-surface-container-low">Cancel</button>
            <button type="button" onClick={save} disabled={busy === 'save'} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-label text-label-md text-on-primary hover:bg-primary-container disabled:opacity-60">
              {busy === 'save' ? 'Saving...' : 'Save block'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddBlockModal({ open, onClose, onContinue }) {
  const [selected, setSelected] = useState('paid-download');
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-on-surface/35 p-4 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="add-block-title" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="my-auto flex w-full max-w-2xl max-h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-3xl border border-outline-variant/70 bg-surface-container-lowest shadow-[0_24px_80px_-20px_rgba(17,17,24,0.35)]">
        <header className="flex items-start justify-between gap-4 border-b border-outline-variant/60 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-tint/70 text-primary ring-1 ring-primary/10">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-label text-[11px] font-semibold uppercase tracking-[0.12em] text-primary/80">New block</p>
              <h2 id="add-block-title" className="font-headline text-title-lg tracking-[-0.01em] text-on-surface sm:text-headline-sm">Add to your store</h2>
              <p className="mt-0.5 font-body text-body-xs text-on-surface-variant sm:text-body-sm">Pick a block type. You can customize the details next.</p>
            </div>
          </div>
          <button type="button" aria-label="Close modal" onClick={onClose} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 overflow-y-auto px-5 py-4 sm:px-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ADD_BLOCK_OPTIONS.map((option) => {
              const Icon = option.icon;
              const active = selected === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelected(option.id)}
                  className={`group relative flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-4 ${active ? 'border-primary/60 bg-primary-tint/20 shadow-[0_8px_24px_-16px_rgba(124,58,237,0.45)] ring-1 ring-primary/15' : 'border-outline-variant/80 bg-surface-container-lowest hover:-translate-y-px hover:border-primary/30 hover:bg-surface-container-low/35 hover:shadow-sm'}`}
                >
                  <span className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-black/[0.03] ${option.iconWrap}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 pr-6">
                      <span className="font-title text-[15px] font-semibold text-on-surface">{option.title}</span>
                      {option.badge ? <span className="rounded-full bg-coral-tint px-2 py-0.5 font-label text-[10px] font-semibold uppercase tracking-wide text-on-coral-tint">{option.badge}</span> : null}
                    </div>
                    <p className="mt-1 font-body text-[13px] leading-5 text-on-surface-variant">{option.description}</p>
                  </div>
                  <span className={`absolute right-3.5 top-3.5 inline-flex h-5 w-5 items-center justify-center rounded-full border transition-colors sm:right-4 sm:top-4 ${active ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant/90 bg-white text-transparent group-hover:border-primary/35'}`} aria-hidden="true">
                    <Check className="h-3 w-3" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-outline-variant/60 bg-surface-container-low/20 px-5 py-3.5 sm:px-6">
          <p className="hidden font-body text-body-xs text-on-surface-variant sm:block">You can edit details after adding.</p>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <button type="button" onClick={onClose} className="inline-flex items-center justify-center rounded-full px-4 py-2.5 font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Cancel</button>
            <button type="button" onClick={() => onContinue(selected)} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 font-label text-label-md text-on-primary shadow-sm transition-colors hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function StoreEditor() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [blocks, setBlocks] = useState([]);
  const [store, setStore] = useState({ handle: '', displayName: '', bio: '', isPublic: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiBlock, setAiBlock] = useState(null);
  const [aiBusy, setAiBusy] = useState(null);
  const [aiError, setAiError] = useState('');
  const [aiNotice, setAiNotice] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    const [s, p] = await Promise.all([getMyStore(), listMyProducts()]);
    if (!s.ok) setError(s.error || 'Failed to load store.');
    if (s.ok) setStore({ handle: s.handle || '', displayName: s.store?.displayName || s.name || '', bio: s.store?.bio || '', isPublic: s.store?.isPublic !== false });
    if (p.ok) setBlocks((p.items || p.data?.items || []).map(mapProduct));
    else setError((prev) => prev || p.error || 'Failed to load products.');
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const onboardingDraft = useMemo(() => loadOnboarding(), []);
  const draftProducts = Array.isArray(onboardingDraft?.draft?.products) ? onboardingDraft.draft.products : [];
  const canImportDraft = !loading && blocks.length === 0 && (draftProducts.length > 0 || Boolean(onboardingDraft?.draft?.intro?.body));

  const importDraft = async () => {
    if (importing) return;
    setImporting(true);
    setError('');
    const draft = loadOnboarding();
    const products = Array.isArray(draft?.draft?.products) ? draft.draft.products : [];
    const intro = draft?.draft?.intro?.body?.trim() || '';
    const displayName = draft?.profile?.name?.trim() || '';

    const storePatch = {};
    if (!store.displayName && displayName) storePatch.displayName = displayName;
    if (!store.bio && intro) storePatch.bio = intro;
    if (Object.keys(storePatch).length) {
      const sr = await updateMyStore(storePatch);
      if (sr.ok) setStore((s) => ({ ...s, ...storePatch }));
    }

    let created = 0;
    for (let i = 0; i < products.length; i += 1) {
      const payload = mapDraftProduct(products[i], i);
      const r = await createProduct(payload);
      if (r.ok) created += 1;
    }

    await load();
    if (created > 0 || Object.keys(storePatch).length) {
      saveOnboarding({ ...draft, draft: { ...(draft.draft || {}), importedToStore: true, importedAt: new Date().toISOString() } });
    } else if (products.length > 0) {
      setError('Could not import draft products. Check your connection and try again.');
    }
    setImporting(false);
  };

  const liveBlocks = useMemo(() => blocks.filter((b) => b.active), [blocks]);
  const stats = useMemo(() => ([
    { label: 'Live blocks', value: String(liveBlocks.length), note: `${blocks.length} total` },
    { label: 'Products', value: String(liveBlocks.filter((b) => b.type.includes('download') || b.type === 'physical').length), note: 'Products' },
    { label: 'Booking', value: String(liveBlocks.filter((b) => b.type === 'booking').length), note: 'Service block' },
    { label: 'Store status', value: store.isPublic ? 'Public' : 'Private', note: store.isPublic ? 'Visible' : 'Hidden' },
  ]), [blocks, liveBlocks, store.isPublic]);

  const storeUrl = store.handle ? `${window.location.origin}/store/${store.handle}` : '';
  const storeLabel = storeUrl ? storeUrl.replace(/^https?:\/\//, '') : 'your-store-link';

  const handleToggle = async (id) => {
    const block = blocks.find((b) => b.id === id);
    if (!block) return;
    const nextActive = !block.active;
    setBlocks((prev) => prev.map((b) => b.id === id ? { ...b, active: nextActive } : b));
    const r = await updateProduct(id, { isActive: nextActive, status: nextActive ? 'active' : 'draft' });
    if (!r.ok) {
      setBlocks((prev) => prev.map((b) => b.id === id ? { ...b, active: !nextActive } : b));
      setError(r.error || 'Failed to update product.');
    }
  };

  const requestPublish = () => setConfirm({ type: 'publish', title: 'Publish your store?', message: 'This will make your store visible on your public link.', confirmLabel: 'Publish store' });
  const runConfirm = async () => {
    if (confirm?.type === 'publish') {
      const r = await updateMyStore({ isPublic: true });
      if (!r.ok) { setError(r.error || 'Failed to publish store.'); setConfirm(null); return; }
      await load();
      setStore((s) => ({ ...s, isPublic: true }));
      setPublishOpen(true);
      setConfirm(null);
    }
  };

  const handleCopy = async () => {
    if (!storeUrl) return;
    try { await navigator.clipboard.writeText(storeUrl); } catch {
      const ta = document.createElement('textarea'); ta.value = storeUrl; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const aiContext = `Store name: ${store.displayName || user?.fullName || user?.name || ''}\nHandle: ${store.handle || ''}\nCurrent bio: ${store.bio || ''}`;

  const writeBioWithAI = async () => {
    if (aiBusy) return;
    setAiBusy('bio'); setAiError(''); setAiNotice('');
    try {
      const r = await rewriteText({
        prompt: 'Write a short, friendly store bio (max 280 characters) for this creator. Use the store name and vibe below. Do not mention AI or this request. Return only the bio text.',
        context: aiContext,
      });
      const text = (r && (r.text || r.data?.text)) || '';
      if (!text) { setAiError('AI returned an empty bio. Please try again.'); return; }
      const saved = await updateMyStore({ bio: text });
      if (!saved.ok) { setAiError(saved.error || 'Could not save the bio.'); return; }
      setStore((s) => ({ ...s, bio: text }));
      setAiNotice('Store bio updated.');
    } catch {
      setAiError('Something went wrong while generating the bio.');
    } finally {
      setAiBusy(null);
    }
  };

  const rewriteDescriptions = async () => {
    if (aiBusy) return;
    const targets = blocks.filter((b) => b.raw?._id);
    if (!targets.length) { setAiNotice('There are no blocks to rewrite yet.'); return; }
    setAiBusy('blocks'); setAiError(''); setAiNotice('');
    let done = 0;
    for (const block of targets) {
      try {
        const r = await rewriteText({
          prompt: 'Rewrite this product/service description to be clearer and more persuasive. Keep the same facts, type, and price. Return only the description text (max 800 characters).',
          context: `Title: ${block.title}\nType: ${block.type}\nPrice: ${block.price}\nCurrent description:\n${block.raw?.description || ''}`,
        });
        const text = (r && (r.text || r.data?.text)) || '';
        if (!text) continue;
        const up = await updateProduct(block.id, { description: text });
        if (up.ok) done += 1;
      } catch {
        // Continue with the remaining blocks.
      }
    }
    setAiNotice(`Rewrote ${done} of ${targets.length} block description${targets.length === 1 ? '' : 's'}.`);
    await load();
    setAiBusy(null);
  };

  return (
    <DashboardLayout>
      <div className="flex h-full min-h-0 min-w-0 overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          <header className="px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 pb-5 sm:pb-6 border-b border-outline-variant/50 bg-surface-container-lowest/60">
            <div className="max-w-[1480px] mx-auto">
              <div className="flex flex-col gap-5">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    <div className="shrink-0">
                      {user?.avatar ? (
                        <img src={user.avatar} alt={store.displayName || 'Store'} className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl object-cover shadow-lg shadow-primary/10 ring-4 ring-primary/[0.06]" />
                      ) : (
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-primary to-primary-container text-on-primary inline-flex items-center justify-center shadow-lg shadow-primary/20 ring-4 ring-primary/[0.06]">
                          <StoreIcon className="h-5 w-5" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                        <p className="font-label text-[11px] uppercase tracking-[0.12em] text-primary/80">Your storefront</p>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 font-label text-label-sm text-emerald-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                          {store.isPublic ? 'Public' : 'Private'}
                        </span>
                      </div>
                      <div className="flex items-end gap-3 flex-wrap mt-0.5">
                        <h1 className="font-headline text-[28px] leading-[34px] sm:text-[32px] sm:leading-[38px] text-on-surface tracking-tight">Store editor</h1>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant mt-1.5 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
                        <span>Design, preview, and publish your public store.</span>
                        <span className="inline-flex items-center gap-1.5 font-mono text-label-sm text-on-surface-variant/90 break-all sm:break-normal"><GlobeIcon />{storeLabel}</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 shrink-0">
                    <button type="button" onClick={handleCopy} className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low hover:border-primary/20 transition-all shadow-sm">
                      {copied ? <Check className="h-4 w-4 text-primary" aria-hidden="true" /> : <Copy className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />}
                      <span>{copied ? 'Copied!' : 'Copy link'}</span>
                    </button>
                    <a href={storeUrl || '#'} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low hover:border-primary/20 transition-all shadow-sm">
                      <Eye className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
                      <span>Preview</span>
                    </a>
                    <button type="button" onClick={() => setAiOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/20 bg-primary-tint/50 px-4 py-2.5 font-label text-label-md text-on-primary-tint hover:bg-primary-tint transition-all shadow-sm shrink-0">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>AI</span>
                    </button>
                    <button type="button" onClick={requestPublish} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-label text-label-md hover:bg-primary-container transition-all shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/20 col-span-2 sm:col-span-1">
                      <span>Publish store</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </header>

          <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
            <div className="max-w-[1480px] mx-auto">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {stats.map((s) => (
                  <div key={s.label} className="rounded-2xl border border-outline-variant/60 bg-surface-container-lowest/90 px-4 py-4 shadow-sm">
                    <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">{s.label}</p>
                    <p className="font-headline text-headline-sm text-on-surface mt-2">{s.value}</p>
                    <p className="font-body text-label-sm text-on-surface-variant mt-1">{s.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
            <div className="max-w-[1480px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-6 xl:gap-8 items-start">
              <section className="xl:col-span-7 flex flex-col gap-5 min-w-0">
                <div className="rounded-[28px] border border-outline-variant/70 bg-surface-container-lowest shadow-sm overflow-hidden">
                  <div className="px-6 py-5 border-b border-outline-variant/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-headline text-headline-sm text-on-surface">Store blocks</h2>
                      <p className="font-body text-body-sm text-on-surface-variant mt-1">Products and services loaded from your backend.</p>
                    </div>
                    <button type="button" onClick={() => setAddOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-label text-label-md hover:bg-primary-container transition-colors shadow-sm shrink-0">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add block</span>
                    </button>
                  </div>

                  <div className="p-5 sm:p-6 flex flex-col gap-4">
                    {canImportDraft ? (
                      <div className="rounded-2xl border border-primary/20 bg-primary-tint/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="font-title text-title-md text-on-surface">AI draft found</p>
                          <p className="font-body text-body-sm text-on-surface-variant mt-1">Import your onboarding intro and {draftProducts.length} draft product{draftProducts.length === 1 ? '' : 's'} into real store products.</p>
                        </div>
                        <button type="button" onClick={importDraft} disabled={importing} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-label text-label-md hover:bg-primary-container transition-colors shadow-sm disabled:opacity-60 shrink-0">
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                          <span>{importing ? 'Importing...' : 'Import AI draft'}</span>
                        </button>
                      </div>
                    ) : null}

                    <div className="rounded-2xl border border-outline-variant/60 bg-surface-container-low/40 flex items-center justify-between gap-4 p-4 sm:p-5">
                      <div className="flex items-center min-w-0 gap-4">
                        <div className="relative shrink-0">
                          {user?.avatar ? (
                            <img src={user.avatar} alt={store.displayName || 'Store'} className="rounded-2xl object-cover border border-outline-variant shadow-sm w-14 h-14" />
                          ) : (
                            <div className="rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center border border-outline-variant shadow-sm w-14 h-14">
                              <StoreIcon className="h-6 w-6" aria-hidden="true" />
                            </div>
                          )}
                          <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-surface-container-lowest" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-title text-on-surface text-title-lg">{store.displayName || 'Your store'}</p>
                            <span className="rounded-full bg-surface-container-lowest border border-outline-variant/60 px-2.5 py-1 font-label text-label-sm text-on-surface-variant">Header & bio</span>
                          </div>
                          <p className="font-body text-body-sm text-on-surface-variant truncate mt-1">{store.bio || 'Add your profile and headline in settings'}</p>
                        </div>
                      </div>
                      <button type="button" onClick={() => navigate('/dashboard/settings/profile')} className="rounded-full border border-outline-variant bg-surface-container-lowest font-label text-label-sm text-on-surface hover:bg-surface-container-low transition-colors shrink-0 px-4 py-2">Edit profile</button>
                    </div>

                    <div className="flex items-center justify-between gap-3 px-1">
                      <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Content blocks</p>
                      <p className="font-body text-label-sm text-on-surface-variant">{liveBlocks.length} live  ·  {blocks.length - liveBlocks.length} hidden</p>
                    </div>

                    {error ? <p className="font-body text-body-sm text-error">{error}</p> : null}
                    {loading ? <p className="font-body text-body-sm text-on-surface-variant">Loading store...</p> : null}
                    {!loading && blocks.length === 0 ? <p className="font-body text-body-sm text-on-surface-variant">No products yet. Add your first block.</p> : null}

                    <div className="flex flex-col gap-3">
                      {blocks.map((block) => {
                        const Icon = block.icon;
                        return (
                          <article key={block.id} className={`group rounded-2xl bg-surface-container-lowest flex flex-col sm:flex-row sm:items-center justify-between transition-all duration-150 p-4 sm:p-5 gap-4 border border-outline-variant/70 hover:border-primary/30 hover:shadow-sm ${!block.active ? 'opacity-75' : ''}`}>
                            <div className="flex items-start sm:items-center min-w-0 gap-4">
                              <div className="flex items-center shrink-0 gap-3">
                                <GripVertical className="h-5 w-5 text-on-surface-variant/60" aria-hidden="true" />
                                <span className={`rounded-2xl inline-flex items-center justify-center shrink-0 ${block.tone.wrap} w-12 h-12`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="font-title text-on-surface truncate text-title-lg">{block.title}</h3>
                                  <span className="rounded-full bg-surface-container-low border border-outline-variant/50 font-label text-label-sm text-on-surface-variant px-2.5 py-1">{typeLabel(block.type)}</span>
                                  {!block.active ? <span className="rounded-full bg-surface-container px-2 py-0.5 font-label text-label-sm text-on-surface-variant">Hidden</span> : null}
                                </div>
                                <p className="font-body text-body-sm text-on-surface-variant mt-1.5">{block.subtitle}</p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end shrink-0 gap-3 pl-12 sm:pl-0">
                              <div className="text-left sm:text-right mr-1">
                                <p className="font-label text-label-sm text-on-surface-variant">Price</p>
                                <p className="font-title text-on-surface tabular-nums text-title-md">{block.price === 0 ? 'Free' : `GHS${block.price}`}</p>
                              </div>
                              <button type="button" onClick={() => setAiBlock(block)} className="inline-flex items-center justify-center rounded-full border border-primary/20 bg-primary-tint/40 p-2 text-on-primary-tint hover:bg-primary-tint transition-colors shrink-0" title={`AI edit ${block.title}`} aria-label={`AI edit ${block.title}`}>
                                <Sparkles className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button type="button" onClick={() => navigate(block.editHref)} className="rounded-full border border-outline-variant bg-surface-container-lowest font-label text-label-sm text-on-surface hover:bg-surface-container-low transition-colors px-4 py-2">Edit</button>
                              <button type="button" role="switch" aria-checked={block.active} aria-label={`Toggle ${block.title}`} className={`rounded-full p-0.5 inline-flex transition-colors shrink-0 w-11 h-6 ${block.active ? 'bg-primary justify-end' : 'bg-surface-container-high justify-start'}`} onClick={() => handleToggle(block.id)}>
                                <span className="rounded-full bg-surface-container-lowest shadow-sm w-5 h-5" />
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>

              <section className="xl:col-span-5 flex flex-col gap-5 xl:sticky xl:top-6">
                <div className="rounded-[28px] border border-outline-variant/70 bg-surface-container-lowest shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-outline-variant/60 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center"><Smartphone className="h-4 w-4" aria-hidden="true" /></div>
                      <div>
                        <p className="font-title text-title-md text-on-surface">Live preview</p>
                        <p className="font-body text-label-sm text-on-surface-variant">How your public store looks</p>
                      </div>
                    </div>
                    <a href={storeUrl || '#'} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary hover:underline">Open <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a>
                  </div>

                  <div className="p-5 sm:p-6 bg-gradient-to-b from-primary-tint/20 via-surface-container-lowest to-surface-container-low/40">
                    <div className="mx-auto w-full max-w-[360px]">
                      <div className="rounded-[34px] border-[8px] border-[#1E1B2E] bg-[#FCFAFF] overflow-hidden shadow-[0_28px_70px_-20px_rgba(30,27,46,0.35)]">
                        <div className="p-3.5 bg-[#FCFAFF]">
                          <div className="rounded-[22px] bg-gradient-to-b from-primary-tint/35 to-surface-container-lowest border border-outline-variant/50 p-3.5">
                            <div className="flex items-start gap-3">
                              {user?.avatar ? (
                                <img src={user.avatar} alt={store.displayName || 'Store'} className="w-14 h-14 rounded-2xl object-cover border border-white shadow-sm shrink-0" />
                              ) : (
                                <div className="w-14 h-14 rounded-2xl bg-primary-tint text-primary inline-flex items-center justify-center border border-white shadow-sm shrink-0"><StoreIcon className="h-6 w-6" aria-hidden="true" /></div>
                              )}
                              <div className="min-w-0">
                                <p className="font-label text-[9px] uppercase tracking-wide text-primary">Your store</p>
                                <p className="font-headline text-[22px] leading-[26px] text-on-surface tracking-tight mt-0.5">{store.displayName || 'Your name'}</p>
                                <p className="font-body text-[10px] leading-4 text-on-surface-variant mt-1.5">{store.bio || 'Add a headline and bio to introduce your store.'}</p>
                              </div>
                            </div>
                          </div>
                          <div className="mt-4 flex flex-col gap-3">
                            {liveBlocks.length ? liveBlocks.map((b) => {
                              const Icon = b.icon;
                              return (
                                <div key={b.id} className="rounded-[18px] border bg-surface-container-lowest border-outline-variant/70 p-3">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-2"><span className="w-8 h-8 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center"><Icon className="h-4 w-4" aria-hidden="true" /></span><p className="font-title text-[13px] leading-5 text-on-surface">{b.title}</p></div>
                                    <p className="font-headline text-[13px] tabular-nums shrink-0 text-on-surface">{b.price === 0 ? 'Free' : `GHS${b.price}`}</p>
                                  </div>
                                </div>
                              );
                            }) : <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/50 px-5 py-8 text-center"><p className="font-title text-title-md text-on-surface">No live blocks yet</p><p className="font-body text-body-sm text-on-surface-variant mt-1">Turn a block on to show it on your store.</p></div>}
                          </div>
                          <div className="mt-4 pt-3 border-t border-outline-variant/50 flex items-center justify-center gap-1.5 text-on-surface-variant">
                            <span className="font-body text-[10px]">Powered by</span>
                            <span className="font-title text-[10px] text-on-surface">kofiLartey</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </main>
          </div>
        </div>
      </div>

      <AddBlockModal open={addOpen} onClose={() => setAddOpen(false)} onContinue={(type) => { setAddOpen(false); navigate(`/dashboard/products/new?type=${encodeURIComponent(type)}`); }} />
      {aiBlock ? <BlockAIModal block={aiBlock} onClose={() => setAiBlock(null)} onSaved={() => load()} /> : null}
      {aiOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-end bg-on-surface/30 p-0 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="ai-assistant-title" onClick={(e) => { if (e.target === e.currentTarget) setAiOpen(false); }}>
          <div className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-surface-container-lowest shadow-2xl sm:h-auto sm:max-h-[85vh] sm:rounded-3xl sm:border sm:border-outline-variant" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-outline-variant/60 bg-surface-container-lowest/95 px-5 py-4 backdrop-blur">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary-tint text-primary"><Sparkles className="h-4 w-4" aria-hidden="true" /></span>
                <div>
                  <h2 id="ai-assistant-title" className="font-headline text-[1.05rem] text-on-surface">AI assistant</h2>
                  <p className="font-body text-[12px] text-on-surface-variant">Write your bio and polish block descriptions.</p>
                </div>
              </div>
              <button type="button" aria-label="Close AI assistant" onClick={() => setAiOpen(false)} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-low">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-5 p-5">
              <div className="flex flex-col gap-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low/40 p-4">
                <div>
                  <p className="font-title text-on-surface text-title-md">Store bio</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">Generate a short bio from your store name and handle.</p>
                </div>
                <button type="button" onClick={writeBioWithAI} disabled={aiBusy === 'bio'} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 font-label text-label-md text-on-primary hover:bg-primary-container disabled:opacity-60">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {aiBusy === 'bio' ? 'Writing...' : 'Write bio with AI'}
                </button>
              </div>

              <div className="flex flex-col gap-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low/40 p-4">
                <div>
                  <p className="font-title text-on-surface text-title-md">Block descriptions</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">Rewrite every block description for clarity and persuasion.</p>
                </div>
                <button type="button" onClick={rewriteDescriptions} disabled={aiBusy === 'blocks'} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 font-label text-label-md text-on-primary hover:bg-primary-container disabled:opacity-60">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {aiBusy === 'blocks' ? 'Rewriting...' : 'Rewrite all descriptions'}
                </button>
              </div>

              {aiError ? <p className="rounded-2xl border border-error/20 bg-error-container/30 px-4 py-3 font-body text-body-sm text-error">{aiError}</p> : null}
              {aiNotice ? <p className="rounded-2xl border border-emerald-500/20 bg-emerald-50 px-4 py-3 font-body text-body-sm text-emerald-800">{aiNotice}</p> : null}
            </div>
          </div>
        </div>
      ) : null}
      <PublishSuccessModal open={publishOpen} onClose={() => setPublishOpen(false)} storeUrl={storeUrl} />
      <ConfirmModal open={!!confirm} title={confirm?.title || ''} message={confirm?.message || ''} confirmLabel={confirm?.confirmLabel} onConfirm={runConfirm} onClose={() => setConfirm(null)} />
    </DashboardLayout>
  );
}
