import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Star,
  Store as StoreIcon,
  Video,
  Wand2,
  X,
} from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import AiAssistantPanel from '../../components/dashboard/AiAssistantPanel';
import PublishSuccessModal from '../../components/dashboard/PublishSuccessModal';
import ConfirmModal from '../../components/ui/ConfirmModal';

const STORE_URL = 'https://kofilartey.com/kofi';
const STORE_HANDLE = 'kofilartey.com/kofi';
const ACTION_LOG_KEY = 'kl_ai_action_log_v1';
function loadActionLog(){ try { const r=localStorage.getItem(ACTION_LOG_KEY); const v=r?JSON.parse(r):[]; return Array.isArray(v)?v:[]; } catch { return []; } }
function saveActionLog(v){ localStorage.setItem(ACTION_LOG_KEY, JSON.stringify(v)); window.dispatchEvent(new CustomEvent('kl:ai-log-updated')); }
function pushActionLog(entry){ const next=[entry, ...loadActionLog()].slice(0,50); saveActionLog(next); return next; }

const PREVIEW_META = {
  'preview-cv': { badge: 'Bestseller', accent: 'from-primary/15 to-coral-tint/60', desc: 'ATS-tested templates built from 400+ senior hires.', cta: 'Buy now', dark: false },
  'preview-playbook': { badge: 'Popular', accent: 'from-coral-tint/80 to-primary-tint/40', desc: 'The exact frameworks to ace senior interviews.', cta: 'Buy now', dark: false },
  'preview-call': { badge: 'Limited spots', accent: 'from-primary to-primary-container', desc: 'A focused 45-minute session to unblock your next move.', cta: 'Book now', dark: true, meta: '45 min · Video call' },
  'preview-free': { badge: 'Free', accent: 'from-surface-container to-primary-tint/30', desc: 'A free checklist to make recruiters find you.', cta: 'Get free', dark: false },
};

const INITIAL_BLOCKS = [
  { id: 'preview-cv', type: 'paid-download', title: 'Executive CV Template Pack', subtitle: 'Paid download · £29 · 42 sales', price: 29, icon: FileText, tone: { wrap: 'bg-primary-tint text-primary', soft: 'bg-primary/8' }, editHref: '/dashboard/store-editor/product/preview-cv' },
  { id: 'preview-playbook', type: 'paid-download', title: 'Hiring Manager Playbook', subtitle: 'Paid download · £39 · 20 sales', price: 39, icon: BookOpen, tone: { wrap: 'bg-coral-tint text-on-coral-tint', soft: 'bg-coral-tint/40' }, editHref: '/dashboard/store-editor/product/preview-playbook' },
  { id: 'preview-call', type: 'booking', title: '1:1 Coaching Call (45 min)', subtitle: 'Booking · £60 · 14 bookings', price: 60, icon: Video, tone: { wrap: 'bg-primary text-on-primary', soft: 'bg-primary/10' }, editHref: '/dashboard/bookings' },
  { id: 'preview-free', type: 'free-download', title: 'LinkedIn Profile Checklist', subtitle: 'Free download · Lead magnet · 148 leads', price: 0, icon: Download, tone: { wrap: 'bg-surface-container-high text-on-surface', soft: 'bg-surface-container' }, editHref: '/dashboard/store-editor/product/preview-free' },
];

const ADD_BLOCK_OPTIONS = [
  { id: 'link', title: 'Link', description: 'Send visitors to your newsletter, portfolio, or LinkedIn.', icon: Link2, iconWrap: 'bg-surface-container-high text-on-surface' },
  { id: 'paid-download', title: 'Paid download', description: 'Sell CV templates, PDF guides, or Notion kits with instant delivery.', icon: FileText, iconWrap: 'bg-primary-tint text-primary', badge: 'Popular' },
  { id: 'free-download', title: 'Free download', description: 'Grow your email list with a free checklist or sample CV.', icon: Download, iconWrap: 'bg-coral-tint text-on-coral-tint' },
  { id: 'booking', title: 'Booking', description: 'Let buyers book and pay for 1:1 coaching calls from your calendar.', icon: Video, iconWrap: 'bg-primary-tint text-primary' },
  { id: 'physical', title: 'Physical product', description: 'Sell physical goods with photos, variants, stock, and delivery details.', icon: StoreIcon, iconWrap: 'bg-emerald-50 text-emerald-700' },
];

function typeLabel(type) {
  if (type === 'booking') return 'Booking';
  if (type === 'free-download') return 'Free download';
  if (type === 'paid-download') return 'Paid download';
  return 'Link';
}

function blockSubtitle(block) {
  const base = block.type === 'free-download'
    ? 'Free download · Lead magnet'
    : block.type === 'booking'
      ? `Booking · £${block.price}`
      : `Paid download · £${block.price}`;
  const suffix = block.id === 'preview-cv'
    ? ' · 42 sales'
    : block.id === 'preview-playbook'
      ? ' · 20 sales'
      : block.id === 'preview-call'
        ? ' · 14 bookings'
        : block.id === 'preview-free'
          ? ' · 148 leads'
          : '';
  return base + suffix;
}

function GlobeIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" className="text-primary/70 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 12h18M12 3c2.5 2.5 4 5.5 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.5-4-9s1.5-6.5 4-9Z" stroke="currentColor" strokeWidth="1.8" />
    </svg>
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
    <div className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-[2px] flex items-center justify-center p-5" role="dialog" aria-modal="true" aria-labelledby="add-block-title" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-2xl rounded-[28px] bg-surface-container-lowest border border-outline-variant p-6 sm:p-7 shadow-[0_24px_70px_-16px_rgba(17,17,24,0.28)] flex flex-col gap-6">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="inline-flex items-center gap-2 self-start rounded-full bg-primary-tint/60 px-3 py-1 font-label text-label-sm text-primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              New block
            </div>
            <h2 id="add-block-title" className="font-headline text-headline-md text-on-surface">Add a block to your store</h2>
            <p className="font-body text-body-sm text-on-surface-variant">Choose what you want to share or sell from your link.</p>
          </div>
          <button type="button" aria-label="Close modal" onClick={onClose} className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors shrink-0">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
          {ADD_BLOCK_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = selected === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setSelected(option.id)}
                className={`group h-full rounded-2xl p-5 flex flex-col gap-4 text-left transition-all duration-150 ${active ? 'bg-primary-tint/25 border-2 border-primary shadow-sm' : 'bg-surface-container-low/60 border border-outline-variant hover:border-primary/40 hover:bg-surface-container-lowest'}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`w-11 h-11 rounded-xl inline-flex items-center justify-center ${option.iconWrap}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="flex items-center gap-2">
                    {option.badge ? <span className="rounded-full bg-coral-tint text-on-coral-tint px-2.5 py-1 font-label text-label-sm">{option.badge}</span> : null}
                    <span className={`w-5 h-5 rounded-full border inline-flex items-center justify-center ${active ? 'border-primary bg-primary text-on-primary' : 'border-outline-variant bg-surface-container-lowest'}`}>
                      {active ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-title text-title-md text-on-surface">{option.title}</span>
                  <span className="font-body text-body-sm text-on-surface-variant leading-6">{option.description}</span>
                </div>
              </button>
            );
          })}
        </div>
        <footer className="flex items-center justify-end gap-3 pt-2 border-t border-outline-variant/50">
          <button type="button" onClick={onClose} className="inline-flex items-center justify-center rounded-full bg-transparent text-on-surface px-5 py-3 font-label text-label-lg hover:bg-surface-container-low transition-colors">Cancel</button>
          <button type="button" onClick={() => onContinue(selected)} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-6 py-3 font-label text-label-lg hover:bg-primary-container transition-colors shadow-sm">
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </div>
  );
}

export default function StoreEditor() {
  const navigate = useNavigate();
  const [blocks, setBlocks] = useState(() => {
    try {
      const raw = localStorage.getItem('kl_custom_blocks_v1');
      const custom = raw ? JSON.parse(raw) : [];
      const mapped = Array.isArray(custom) ? custom.map((b) => ({ ...b, icon: b.iconKey === 'package' ? StoreIcon : b.iconKey === 'video' ? Video : b.iconKey === 'download' ? Download : FileText, tone: { wrap: 'bg-emerald-50 text-emerald-700', soft: 'bg-emerald-50/40' }, subtitle: b.subtitle || b.title })) : [];
      return [...INITIAL_BLOCKS, ...mapped.filter((m) => !INITIAL_BLOCKS.find((b) => b.id === m.id))];
    } catch { return INITIAL_BLOCKS; }
  });
  const [addOpen, setAddOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [pendingChange, setPendingChange] = useState(null);
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState(null); // {type:'publish'|'price'}
  const [activeBlocks, setActiveBlocks] = useState(() => {
    const saved = localStorage.getItem('kl_store_blocks');
    return saved ? JSON.parse(saved) : { 'preview-cv': true, 'preview-playbook': true, 'preview-call': true, 'preview-free': true };
  });

  useEffect(() => {
    const sync = () => {
      try {
        const raw = localStorage.getItem('kl_custom_blocks_v1');
        const custom = raw ? JSON.parse(raw) : [];
        const mapped = Array.isArray(custom) ? custom.map((b) => ({ ...b, icon: b.iconKey === 'package' ? StoreIcon : b.iconKey === 'video' ? Video : b.iconKey === 'download' ? Download : FileText, tone: { wrap: 'bg-emerald-50 text-emerald-700', soft: 'bg-emerald-50/40' }, subtitle: b.subtitle || b.title })) : [];
        setBlocks((prev) => {
          const base = prev.filter((b) => INITIAL_BLOCKS.find((i) => i.id === b.id));
          const baseIds = new Set(base.map((b) => b.id));
          return [...(base.length ? base : INITIAL_BLOCKS), ...mapped.filter((m) => !baseIds.has(m.id))];
        });
      } catch {}
    };
    window.addEventListener('kl:blocks-updated', sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener('kl:blocks-updated', sync); window.removeEventListener('storage', sync); };
  }, []);

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId) || null;

  useEffect(() => {
    window.__klApplyAiPrice = (action) => {
      if (!action?.blockId) return;
      setBlocks((prev) => prev.map((b) => b.id === action.blockId ? { ...b, price: Number(action.afterPrice), subtitle: blockSubtitle({ ...b, price: Number(action.afterPrice) }) } : b));
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: `Approved and applied: price updated to £${action.afterPrice}.` }]);
    };
    return () => { if (window.__klApplyAiPrice) delete window.__klApplyAiPrice; };
  }, []);
  const liveBlocks = useMemo(() => blocks.filter((b) => activeBlocks[b.id] !== false), [blocks, activeBlocks]);
  const stats = useMemo(() => {
    const active = blocks.filter((b) => activeBlocks[b.id] !== false);
    return [
      { label: 'Live blocks', value: String(active.length), note: `${blocks.length} total` },
      { label: 'Products', value: String(active.filter((b) => b.type.includes('download')).length), note: 'Digital offers' },
      { label: 'Booking', value: String(active.filter((b) => b.type === 'booking').length), note: 'Service block' },
      { label: 'Store status', value: 'Ready', note: 'Draft saved' },
    ];
  }, [blocks, activeBlocks]);

  const handleToggle = (id) => {
    setActiveBlocks((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem('kl_store_blocks', JSON.stringify(next));
      return next;
    });
  };

  const openAssistantFor = (blockId) => {
    setSelectedBlockId(blockId);
    setAssistantOpen(true);
    setPendingChange(null);
  };

  const requestPublish = () => setConfirm({ type: 'publish', title: 'Publish your store?', message: 'This will make your latest store changes visible on your public link. You can still edit after publishing.', confirmLabel: 'Publish store' });
  const requestApplyPrice = () => {
    if (!pendingChange) return;
    setConfirm({ type: 'price', title: 'Apply price change?', message: `Change ${selectedBlock?.title || 'this product'} from ${pendingChange.before} to ${pendingChange.after}. This updates the live store pricing.`, confirmLabel: 'Apply change' });
  };
  const runConfirm = () => {
    if (confirm?.type === 'publish') { setPublishOpen(true); setConfirm(null); return; }
    if (confirm?.type === 'price') { confirmChange(); setConfirm(null); return; }
    setConfirm(null);
  };

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(STORE_URL); }
    catch {
      const ta = document.createElement('textarea');
      ta.value = STORE_URL;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleSend = () => {
    const text = draft.trim();
    if (!text) return;
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setDraft('');

    if (!selectedBlock) {
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: 'Select a product block first, then tell me what to change.' }]);
      return;
    }

    const priceMatch = text.match(/(?:£|\$)?\s*(\d+(?:\.\d{1,2})?)/);
    if (priceMatch && /price|cut|change|set|make|reduce|increase|£|\$/i.test(text)) {
      const nextPrice = Number(priceMatch[1]);
      const before = `£${selectedBlock.price}`;
      const after = `£${nextPrice}`;
      const diff = selectedBlock.price - nextPrice;
      setPendingChange({
        blockId: selectedBlock.id,
        before,
        after,
        nextPrice,
        note: diff > 0 ? `Save £${diff}` : diff < 0 ? `+£${Math.abs(diff)}` : 'No change',
      });
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: `I’ve prepared a price update for ${selectedBlock.title}. Review the change below:` }]);
      return;
    }

    setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: `I can help edit ${selectedBlock.title}. Try: "cut the price to £5" or "change price to £19".` }]);
  };

  const confirmChange = () => {
    if (!pendingChange) return;
    setBlocks((prev) => prev.map((b) => b.id === pendingChange.blockId ? { ...b, price: pendingChange.nextPrice, subtitle: blockSubtitle({ ...b, price: pendingChange.nextPrice }) } : b));
    const log = loadActionLog();
    const idx = log.findIndex((i) => i.status === 'pending' && i.action?.blockId === pendingChange.blockId && Number(i.action?.afterPrice) === Number(pendingChange.nextPrice));
    if (idx >= 0) { log[idx] = { ...log[idx], status: 'approved', resolvedAt: new Date().toISOString() }; saveActionLog(log); }
    setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'assistant', text: `Applied the price update for ${selectedBlock?.title || 'the selected block'}.` }]);
    setPendingChange(null);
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
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-primary to-primary-container text-on-primary inline-flex items-center justify-center shadow-lg shadow-primary/20 ring-4 ring-primary/[0.06] shrink-0">
                      <StoreIcon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                        <p className="font-label text-[11px] uppercase tracking-[0.12em] text-primary/80">Your storefront</p>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 font-label text-label-sm text-emerald-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                          Draft saved
                        </span>
                      </div>
                      <div className="flex items-end gap-3 flex-wrap mt-0.5">
                        <h1 className="font-headline text-[28px] leading-[34px] sm:text-[32px] sm:leading-[38px] text-on-surface tracking-tight">Store editor</h1>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant mt-1.5 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0">
                        <span>Design, preview, and publish your public store.</span>
                        <span className="inline-flex items-center gap-1.5 font-mono text-label-sm text-on-surface-variant/90 break-all sm:break-normal">
                          <GlobeIcon />
                          {STORE_HANDLE}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 shrink-0">
                    <button type="button" onClick={handleCopy} className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low hover:border-primary/20 transition-all shadow-sm">
                      {copied ? <Check className="h-4 w-4 text-primary" aria-hidden="true" /> : <Copy className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />}
                      <span>{copied ? 'Copied!' : 'Copy link'}</span>
                    </button>
                    <a href="/store/kofi" target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low hover:border-primary/20 transition-all shadow-sm">
                      <Eye className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
                      <span>Preview</span>
                    </a>
                    <button type="button" onClick={() => setAssistantOpen((v) => !v)} className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 font-label text-label-md transition-all shadow-sm ${assistantOpen ? 'border-primary/25 bg-primary-tint/70 text-primary ring-4 ring-primary/[0.06]' : 'border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low hover:border-primary/20'}`}>
                      <Wand2 className={`h-4 w-4 ${assistantOpen ? 'text-primary' : 'text-on-surface-variant'}`} aria-hidden="true" />
                      <span>AI assistant</span>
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
                      <p className="font-body text-body-sm text-on-surface-variant mt-1">Drag-style layout, click a block to edit with AI, and toggle what’s live.</p>
                    </div>
                    <button type="button" onClick={() => setAddOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary px-5 py-3 font-label text-label-md hover:bg-primary-container transition-colors shadow-sm shrink-0">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Add block</span>
                    </button>
                  </div>

                  <div className="p-5 sm:p-6 flex flex-col gap-4">
                    <div className={`rounded-2xl border border-outline-variant/60 bg-surface-container-low/40 flex items-center justify-between gap-4 ${assistantOpen ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'}`}>
                      <div className={`flex items-center min-w-0 ${assistantOpen ? 'gap-3' : 'gap-4'}`}>
                        <div className="relative shrink-0">
                          <img src="https://lh3.googleusercontent.com/aida/ALJJyrBPsJT-rL2AfVYGBMBgk365nGqBPAoUZUMM4QSMGN1stgisJl_qj1TREJL2BhH-ZdQfCzwQrAAwUw2fYdXZlavt-nb62Paspu0OJN-uCdZ8BJ6UB_ImOoFvYCZgEaC_Ad3ifhPnMTT8Q9mWcUjr_17D-Luki-ATBFMD3Mq45LHFEUGIMEQiSBmhoKBsEKDpj6-pu3q3zlP8hej-yL9752W_UcXVz5u2qTotZ5LLWAuuj4S0rru1z8yg_DU" alt="Kofi Lartey" className={`rounded-2xl object-cover border border-outline-variant shadow-sm ${assistantOpen ? 'w-11 h-11' : 'w-14 h-14'}`} />
                          <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-surface-container-lowest" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className={`font-title text-on-surface ${assistantOpen ? 'text-[15px]' : 'text-title-lg'}`}>Kofi Lartey</p>
                            {!assistantOpen ? <span className="rounded-full bg-surface-container-lowest border border-outline-variant/60 px-2.5 py-1 font-label text-label-sm text-on-surface-variant">Header & bio</span> : null}
                          </div>
                          <p className={`font-body text-body-sm text-on-surface-variant truncate ${assistantOpen ? 'mt-0.5' : 'mt-1'}`}>Ex-Tech Recruiter helping mid-career leaders land senior roles</p>
                        </div>
                      </div>
                      <button type="button" onClick={() => navigate('/dashboard/settings/profile')} className={`rounded-full border border-outline-variant bg-surface-container-lowest font-label text-label-sm text-on-surface hover:bg-surface-container-low transition-colors shrink-0 ${assistantOpen ? 'px-3 py-1.5' : 'px-4 py-2'}`}>Edit profile</button>
                    </div>

                    <div className="flex items-center justify-between gap-3 px-1">
                      <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Content blocks</p>
                      <p className="font-body text-label-sm text-on-surface-variant">{liveBlocks.length} live · {blocks.length - liveBlocks.length} hidden</p>
                    </div>

                    <div className="flex flex-col gap-3">
                      {blocks.map((block) => {
                        const Icon = block.icon;
                        const active = activeBlocks[block.id] !== false;
                        const selected = selectedBlockId === block.id;
                        return (
                          <article
                            key={block.id}
                            onClick={() => openAssistantFor(block.id)}
                            className={`group rounded-2xl bg-surface-container-lowest flex flex-col sm:flex-row sm:items-center justify-between transition-all duration-150 cursor-pointer ${assistantOpen ? 'p-3.5 gap-3' : 'p-4 sm:p-5 gap-4'} ${selected ? 'border-2 border-primary shadow-[0_10px_30px_-18px_rgba(124,58,237,0.45)]' : 'border border-outline-variant/70 hover:border-primary/30 hover:shadow-sm'} ${!active ? 'opacity-75' : ''}`}
                          >
                            <div className={`flex items-start sm:items-center min-w-0 ${assistantOpen ? 'gap-3' : 'gap-4'}`}>
                              <div className={`flex items-center shrink-0 ${assistantOpen ? 'gap-2' : 'gap-3'}`}>
                                <GripVertical className={`${assistantOpen ? 'h-4 w-4' : 'h-5 w-5'} text-on-surface-variant/60 cursor-grab`} aria-hidden="true" />
                                <span className={`rounded-2xl inline-flex items-center justify-center shrink-0 ${block.tone.wrap} ${assistantOpen ? 'w-10 h-10' : 'w-12 h-12'}`}>
                                  <Icon className={`${assistantOpen ? 'h-4 w-4' : 'h-5 w-5'}`} aria-hidden="true" />
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className={`font-title text-on-surface truncate ${assistantOpen ? 'text-[15px] leading-6' : 'text-title-lg'}`}>{block.title}</h3>
                                  <span className={`rounded-full bg-surface-container-low border border-outline-variant/50 font-label text-label-sm text-on-surface-variant ${assistantOpen ? 'px-2 py-0.5' : 'px-2.5 py-1'}`}>{typeLabel(block.type)}</span>
                                  {selected && assistantOpen ? <span className="rounded-full bg-primary-tint text-primary px-2 py-0.5 font-label text-label-sm">Editing</span> : null}
                                  {!active ? <span className="rounded-full bg-surface-container px-2 py-0.5 font-label text-label-sm text-on-surface-variant">Hidden</span> : null}
                                </div>
                                <p className={`font-body text-body-sm text-on-surface-variant ${assistantOpen ? 'mt-0.5 truncate' : 'mt-1.5'}`}>{block.subtitle}</p>
                              </div>
                            </div>

                            <div className={`flex items-center justify-between sm:justify-end shrink-0 ${assistantOpen ? 'gap-2 pl-9 sm:pl-0' : 'gap-3 pl-12 sm:pl-0'}`}>
                              <div className={`text-left sm:text-right ${assistantOpen ? 'mr-0' : 'mr-1'}`}>
                                {!assistantOpen ? <p className="font-label text-label-sm text-on-surface-variant">Price</p> : null}
                                <p className={`font-title text-on-surface tabular-nums ${assistantOpen ? 'text-[15px]' : 'text-title-md'}`}>{block.price === 0 ? 'Free' : `£${block.price}`}</p>
                              </div>
                              <button type="button" onClick={(e) => { e.stopPropagation(); navigate(block.editHref); }} className={`rounded-full border border-outline-variant bg-surface-container-lowest font-label text-label-sm text-on-surface hover:bg-surface-container-low transition-colors ${assistantOpen ? 'px-3 py-1.5' : 'px-4 py-2'}`}>Edit</button>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={active}
                                aria-label={`Toggle ${block.title}`}
                                className={`rounded-full p-0.5 inline-flex transition-colors shrink-0 ${assistantOpen ? 'w-10 h-5' : 'w-11 h-6'} ${active ? 'bg-primary justify-end' : 'bg-surface-container-high justify-start'}`}
                                onClick={(e) => { e.stopPropagation(); handleToggle(block.id); }}
                              >
                                <span className={`rounded-full bg-surface-container-lowest shadow-sm ${assistantOpen ? 'w-4 h-4' : 'w-5 h-5'}`} />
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
                      <div className="w-9 h-9 rounded-xl bg-primary-tint text-primary inline-flex items-center justify-center">
                        <Smartphone className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-title text-title-md text-on-surface">Live preview</p>
                        <p className="font-body text-label-sm text-on-surface-variant">How your public store looks</p>
                      </div>
                    </div>
                    <a href="/store/kofi" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-label text-label-sm text-primary hover:underline">
                      Open
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  <div className="p-5 sm:p-6 bg-gradient-to-b from-primary-tint/20 via-surface-container-lowest to-surface-container-low/40">
                    <div className="mx-auto w-full max-w-[360px]">
                      <div className="rounded-[34px] border-[8px] border-[#1E1B2E] bg-[#FCFAFF] overflow-hidden shadow-[0_28px_70px_-20px_rgba(30,27,46,0.35)]">
                        <div className="bg-[#FCFAFF] px-3 pt-3 pb-2 border-b border-outline-variant/40">
                          <div className="w-24 h-1.5 rounded-full bg-[#D7D2E2] mx-auto mb-3" />
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="w-5 h-5 rounded-md bg-primary text-on-primary inline-flex items-center justify-center shrink-0">
                                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="7" height="16" rx="2" fill="currentColor" /><path d="M13 11.5L19.5 4.5C20.1 3.9 21 4.3 21 5.1V18.9C21 19.7 20.1 20.1 19.5 19.5L13 12.5C12.7 12.2 12.7 11.8 13 11.5Z" fill="#DDD6FE" /></svg>
                              </span>
                              <span className="font-headline text-[11px] text-on-surface truncate">kofiLartey</span>
                            </div>
                            <span className="rounded-full bg-primary text-on-primary px-2 py-1 font-label text-[9px] shrink-0">Browse</span>
                          </div>
                        </div>

                        <div className="p-3.5 bg-[#FCFAFF]">
                          <div className="rounded-[22px] bg-gradient-to-b from-primary-tint/35 to-surface-container-lowest border border-outline-variant/50 p-3.5">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest border border-outline-variant/60 px-2 py-1 mb-3">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500" aria-hidden="true" />
                              <span className="font-label text-[9px] text-on-surface-variant">Available for new clients</span>
                            </div>

                            <div className="flex items-start gap-3">
                              <div className="relative shrink-0">
                                <img src="https://lh3.googleusercontent.com/aida/ALJJyrBPsJT-rL2AfVYGBMBgk365nGqBPAoUZUMM4QSMGN1stgisJl_qj1TREJL2BhH-ZdQfCzwQrAAwUw2fYdXZlavt-nb62Paspu0OJN-uCdZ8BJ6UB_ImOoFvYCZgEaC_Ad3ifhPnMTT8Q9mWcUjr_17D-Luki-ATBFMD3Mq45LHFEUGIMEQiSBmhoKBsEKDpj6-pu3q3zlP8hej-yL9752W_UcXVz5u2qTotZ5LLWAuuj4S0rru1z8yg_DU" alt="Kofi Lartey" className="w-14 h-14 rounded-2xl object-cover border border-white shadow-sm" />
                                <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-surface-container-lowest border border-outline-variant flex items-center justify-center shadow-sm">
                                  <BadgeCheck className="h-3 w-3 text-primary" aria-hidden="true" />
                                </span>
                              </div>
                              <div className="min-w-0">
                                <p className="font-label text-[9px] uppercase tracking-wide text-primary">Career Coach & Creator</p>
                                <p className="font-headline text-[22px] leading-[26px] text-on-surface tracking-tight mt-0.5">Kofi Lartey</p>
                                <p className="font-body text-[10px] leading-4 text-on-surface-variant mt-1.5">Career coach helping mid-career tech professionals land better roles with confidence.</p>
                              </div>
                            </div>

                            <div className="mt-3 flex flex-wrap gap-2">
                              <span className="inline-flex items-center gap-1 rounded-full bg-primary text-on-primary px-3 py-1.5 font-label text-[9px]">
                                Explore resources
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1.5 font-label text-[9px] text-on-surface">
                                <Calendar className="h-3 w-3 text-primary" aria-hidden="true" />
                                Book a call
                              </span>
                            </div>

                            <div className="mt-3 flex items-center gap-2 flex-wrap">
                              <div className="flex -space-x-1.5" aria-hidden="true">
                                {['AO', 'DM', 'SP'].map((t, i) => (
                                  <span key={t} className={`w-5 h-5 rounded-full border-2 border-[#FCFAFF] inline-flex items-center justify-center font-label text-[7px] ${i % 2 === 0 ? 'bg-primary-tint text-on-primary-tint' : 'bg-surface-container text-on-surface-variant'}`}>{t}</span>
                                ))}
                              </div>
                              <span className="font-body text-[9px] text-on-surface-variant">Trusted by <span className="font-title text-on-surface">200+</span></span>
                              <span className="inline-flex items-center gap-1 font-body text-[9px] text-on-surface-variant"><Star className="h-3 w-3 fill-primary text-primary" aria-hidden="true" /><span className="font-title text-on-surface">4.9</span></span>
                            </div>
                          </div>

                          <div className="mt-4">
                            <div className="flex items-end justify-between gap-2 mb-3">
                              <div>
                                <p className="font-label text-[9px] uppercase tracking-wide text-primary">Resources</p>
                                <p className="font-headline text-[18px] leading-[22px] text-on-surface mt-0.5">Products & services</p>
                              </div>
                              <span className="font-body text-[9px] text-on-surface-variant">{liveBlocks.length} live</span>
                            </div>

                            <div className="flex flex-col gap-3">
                              {liveBlocks.length ? liveBlocks.map((b) => {
                                const Icon = b.icon;
                                const meta = PREVIEW_META[b.id] || { badge: typeLabel(b.type), accent: 'from-surface-container to-primary-tint/30', desc: b.subtitle, cta: b.price === 0 ? 'Get free' : 'Buy now', dark: b.type === 'booking' };
                                const isDark = !!meta.dark;
                                return (
                                  <div key={b.id} className={`rounded-[18px] border overflow-hidden ${isDark ? 'bg-gradient-to-br from-primary to-primary-container border-primary/40 text-on-primary' : 'bg-surface-container-lowest border-outline-variant/70'}`}>
                                    <div className={`h-20 bg-gradient-to-br ${meta.accent} px-3 py-3 flex items-start justify-between`}>
                                      <div className={`w-8 h-8 rounded-xl inline-flex items-center justify-center ${isDark ? 'bg-white/15' : 'bg-surface-container-lowest/85 border border-white/60 shadow-sm'}`}>
                                        <Icon className={`h-4 w-4 ${isDark ? 'text-white' : 'text-primary'}`} aria-hidden="true" />
                                      </div>
                                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 font-label text-[8px] ${isDark ? 'bg-white/15 text-white' : 'bg-surface-container-lowest/90 text-on-surface border border-outline-variant/50'}`}>
                                        {meta.badge}
                                      </span>
                                    </div>
                                    <div className="p-3">
                                      <div className="flex items-start justify-between gap-2">
                                        <p className={`font-title text-[13px] leading-5 ${isDark ? 'text-white' : 'text-on-surface'}`}>{b.title}</p>
                                        <p className={`font-headline text-[13px] tabular-nums shrink-0 ${isDark ? 'text-white' : 'text-on-surface'}`}>{b.price === 0 ? 'Free' : `£${b.price}`}</p>
                                      </div>
                                      <p className={`font-body text-[10px] leading-4 mt-1 ${isDark ? 'text-white/80' : 'text-on-surface-variant'}`}>{meta.desc}</p>
                                      <div className="mt-3 flex items-center justify-between gap-2">
                                        <span className={`font-body text-[9px] ${isDark ? 'text-white/70' : 'text-on-surface-variant'}`}>{isDark ? 'Book instantly' : b.price === 0 ? 'Get it free' : 'Instant access'}</span>
                                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 font-label text-[9px] ${isDark ? 'bg-white text-primary' : 'bg-primary text-on-primary'}`}>
                                          {meta.cta}
                                          <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              }) : (
                                <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/50 px-5 py-8 text-center">
                                  <p className="font-title text-title-md text-on-surface">No live blocks yet</p>
                                  <p className="font-body text-body-sm text-on-surface-variant mt-1">Turn a block on to show it on your store.</p>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-outline-variant/50 flex items-center justify-center gap-1.5 text-on-surface-variant">
                            <span className="font-body text-[10px]">Powered by</span>
                            <span className="font-title text-[10px] text-on-surface">kofiLartey</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-center gap-2 font-body text-label-sm text-on-surface-variant">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest border border-outline-variant/60 px-3 py-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500" aria-hidden="true" />
                        {STORE_HANDLE}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-[24px] border border-primary/10 bg-gradient-to-br from-primary-tint/50 to-surface-container-lowest p-5 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-primary text-on-primary inline-flex items-center justify-center shrink-0 shadow-sm">
                      <Wand2 className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-title text-title-lg text-on-surface">Edit faster with AI</p>
                      <p className="font-body text-body-sm text-on-surface-variant mt-1">Select a block and ask the assistant to change prices, copy, or positioning in seconds.</p>
                      <button type="button" onClick={() => setAssistantOpen(true)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-surface-container-lowest border border-primary/20 px-4 py-2.5 font-label text-label-md text-primary hover:bg-primary-tint/40 transition-colors">
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        Open AI assistant
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </main>
          </div>
        </div>

        {assistantOpen ? (
          <>
            <button
              type="button"
              aria-label="Close AI assistant"
              onClick={() => setAssistantOpen(false)}
              className="fixed inset-0 z-30 bg-on-surface/20 backdrop-blur-[1px] xl:hidden"
            />
            <div className="fixed top-0 right-0 bottom-0 z-40 w-full max-w-[420px] shadow-2xl xl:shadow-none xl:static xl:z-auto xl:w-[372px] xl:max-w-[372px] xl:self-stretch">
              <AiAssistantPanel
                selectedBlock={selectedBlock}
                messages={messages}
                draft={draft}
                onDraftChange={setDraft}
                onSend={handleSend}
                onClose={() => setAssistantOpen(false)}
                pendingChange={pendingChange}
                onConfirm={requestApplyPrice}
                onCancel={() => setPendingChange(null)}
              />
            </div>
          </>
        ) : null}
      </div>

      <AddBlockModal open={addOpen} onClose={() => setAddOpen(false)} onContinue={(type) => { setAddOpen(false); navigate(`/dashboard/store-editor/product/new?type=${encodeURIComponent(type)}`); }} />
      <PublishSuccessModal open={publishOpen} onClose={() => setPublishOpen(false)} />
      <ConfirmModal open={!!confirm} title={confirm?.title || ''} message={confirm?.message || ''} confirmLabel={confirm?.confirmLabel} onConfirm={runConfirm} onClose={() => setConfirm(null)} />
    </DashboardLayout>
  );
}
