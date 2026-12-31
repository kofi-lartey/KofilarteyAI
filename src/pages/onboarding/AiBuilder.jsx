import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUp, BadgeCheck, BookOpen, FileText, Link2, Loader2, Lock, Package, Sparkles, Video } from 'lucide-react';
import { OnboardingHeader } from '../../components/onboarding/OnboardingHeader';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { OnboardingFooter } from '../../components/onboarding/OnboardingFooter';
import { loadOnboarding, saveOnboarding } from '../../components/onboarding/onboardingStore';
import { generateOnboardingDraft } from '../../lib/aiApi';

const QUICK_PROMPTS = ['+ Add bundle discount', 'Make bio warmer', 'Add a free lead magnet'];

function ChatBubble({ role, children }) {
  const isUser = role === 'user';
  return (
    <div className={`flex max-w-[88%] flex-col gap-1.5 ${isUser ? 'items-end self-end' : ''}`}>
      <span className="font-label text-[11px] font-medium tracking-[0.01em] text-muted">{isUser ? 'You' : 'kofiLartey AI'}</span>
      <div className={`rounded-2xl px-4 py-3 font-body text-[14px] leading-7 text-pretty ${isUser ? 'rounded-br-md bg-violetBrand-600 text-white shadow-[0_10px_24px_-14px_rgba(124,58,237,0.7)]' : 'rounded-bl-md border border-lineSoft bg-white text-ink shadow-sm'}`}>{children}</div>
    </div>
  );
}

function iconForType(type = '') {
  const t = type.toLowerCase();
  if (t.includes('book')) return Video;
  if (t.includes('physical')) return Package;
  if (t.includes('link')) return Link2;
  if (t.includes('free')) return BookOpen;
  return FileText;
}

function accentForType(type = '') {
  const t = type.toLowerCase();
  if (t.includes('book')) return 'bg-violetBrand-50 text-violetBrand-600 ring-violetBrand-100';
  if (t.includes('physical')) return 'bg-emerald-50 text-emerald-700 ring-emerald-100';
  if (t.includes('free')) return 'bg-[#FDECEF] text-[#B85C6E] ring-[#F5D5DB]';
  return 'bg-violetBrand-50 text-violetBrand-600 ring-violetBrand-100';
}

export default function AiBuilder() {
  const navigate = useNavigate();
  const [data, setData] = useState(() => loadOnboarding());
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState(() => {
    const base = [{ role: 'ai', text: `Hi ${(data.profile.name || 'there').split(' ')[0]}! Tell me what you want to sell and who your ideal buyer is. I'll draft your storefront copy and products.` }];
    if (data.ai.prompt) base.push({ role: 'user', text: data.ai.prompt });
    if (data.draft?.intro?.body) base.push({ role: 'ai', text: "Your draft is ready. Ask me to tweak it, or continue to review each block." });
    return base;
  });

  const saveLocal = (next) => { setData(next); saveOnboarding(next); };

  const runGenerate = async (promptText) => {
    const prompt = (promptText ?? input).trim();
    const nextData = { ...data, ai: { ...data.ai, prompt: prompt || data.ai.prompt || '' } };
    if (prompt) setMessages((m) => [...m, { role: 'user', text: prompt }]);
    setInput('');
    setBusy(true);
    setError('');
    const r = await generateOnboardingDraft({ profile: nextData.profile, ai: nextData.ai });
    setBusy(false);
    if (!r.ok) {
      const msg = r.error || 'Could not generate a draft.';
      setError(msg);
      setMessages((m) => [...m, { role: 'ai', text: `I couldn't generate the draft: ${msg}` }]);
      return;
    }
    const draft = r.draft || {};
    const merged = {
      ...nextData,
      ai: { ...nextData.ai, prompt: prompt || nextData.ai.prompt || '' },
      draft: {
        intro: { approved: false, title: draft.intro?.title || 'Storefront intro', body: draft.intro?.body || '' },
        products: Array.isArray(draft.products) ? draft.products : [],
      },
    };
    saveLocal(merged);
    setMessages((m) => [...m, { role: 'ai', text: "Done. I drafted your intro and product blocks. Ask for tweaks, or continue to review." }]);
  };

  const send = (text) => {
    const value = (text ?? input).trim();
    if (!value || busy) return;
    runGenerate(value);
  };

  const preview = useMemo(() => data.profile, [data.profile]);
  const draftProducts = Array.isArray(data.draft?.products) ? data.draft.products : [];

  return (
    <OnboardingLayout header={<OnboardingHeader step={2} title="AI builder" onSaveExit={() => { saveOnboarding(data); navigate('/'); }} />} maxWidth="max-w-[1280px]">
      <div className="grid flex-1 grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        <section className="onboard-enter onboard-card flex min-h-[620px] flex-col overflow-hidden rounded-[1.75rem] border border-lineSoft/80 shadow-[0_20px_60px_-24px_rgba(17,17,24,0.16)] lg:col-span-5">
          <div className="flex items-center justify-between gap-4 border-b border-lineSoft bg-surfaceCard/50 px-6 py-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-violetBrand-600 text-white shadow-[0_10px_24px_-10px_rgba(124,58,237,0.65)]"><Sparkles className="h-5 w-5" aria-hidden="true" /></span>
              <div className="flex flex-col">
                <h1 className="font-title text-[16px] font-semibold text-ink">kofiLartey AI</h1>
                <span className="font-body text-[12px] text-muted">Your storefront assistant</span>
              </div>
            </div>
            <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-label text-[11px] font-semibold ring-1 ${busy ? 'bg-amber-50 text-amber-700 ring-amber-100' : 'bg-emerald-50 text-emerald-700 ring-emerald-100'}`}>
              <span className="relative flex h-2 w-2">
                {busy ? <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-60" /> : null}
                <span className={`relative inline-flex h-2 w-2 rounded-full ${busy ? 'bg-amber-500' : 'bg-emerald-500'}`} />
              </span>
              {busy ? 'Generating...' : (draftProducts.length ? 'Draft ready' : 'Ready')}
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-5 overflow-y-auto bg-gradient-to-b from-white to-surfaceCard/30 p-6">
            {messages.map((m, i) => <ChatBubble key={i} role={m.role}>{m.text}</ChatBubble>)}
            {busy ? <div className="flex items-center gap-2 font-body text-[13px] text-muted"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Generating your draft...</div> : null}
          </div>

          <div className="flex flex-col gap-3 border-t border-lineSoft bg-white/80 p-4 sm:p-5">
            {error ? <p className="font-body text-[12px] text-red-600">{error}</p> : null}
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((p) => (
                <button key={p} type="button" disabled={busy} onClick={() => send(p.replace(/^\+\s*/, ''))} className="cursor-pointer rounded-full border border-line bg-surfaceCard/70 px-3.5 py-1.5 font-label text-[12px] font-medium text-muted transition-all hover:-translate-y-px hover:border-violetBrand-200 hover:bg-violetBrand-50 hover:text-violetBrand-700 disabled:opacity-60">
                  {p}
                </button>
              ))}
            </div>
            <form className="flex items-center gap-3 rounded-2xl border border-lineInput bg-white px-4 py-2 shadow-[inset_0_1px_2px_rgba(17,17,24,0.03)] transition-all focus-within:border-violetBrand-500 focus-within:ring-4 focus-within:ring-violetBrand-100" onSubmit={(e) => { e.preventDefault(); send(); }}>
              <input value={input} onChange={(e) => setInput(e.target.value)} type="text" disabled={busy} placeholder="Describe what you sell and who it's for..." className="w-full min-w-0 border-0 bg-transparent py-1.5 font-body text-[14px] text-ink placeholder:text-muted/55 focus:outline-none focus:ring-0 disabled:opacity-60" />
              <button type="submit" aria-label="Generate draft" disabled={busy} className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-violetBrand-600 text-white shadow-sm transition-all hover:-translate-y-px hover:bg-violetBrand-700 disabled:opacity-60">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ArrowUp className="h-4 w-4" aria-hidden="true" />}
              </button>
            </form>
          </div>
        </section>

        <section className="onboard-enter onboard-delay-1 onboard-card flex flex-col justify-between gap-8 rounded-[1.75rem] border border-lineSoft/80 p-6 shadow-[0_20px_60px_-24px_rgba(17,17,24,0.16)] sm:p-8 lg:col-span-7">
          <div className="flex flex-col gap-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-lineSoft pb-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-lineSoft bg-surfaceCard/70 px-3.5 py-2">
                <Lock className="h-3.5 w-3.5 text-violetBrand-600" aria-hidden="true" />
                <span className="font-mono text-[12px] text-muted">kofilartey.com/{preview.handle || 'you'}</span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violetBrand-50 px-3 py-1.5 font-label text-[11px] font-semibold text-violetBrand-700 ring-1 ring-violetBrand-100">Live store preview</span>
            </div>

            <div className="flex items-center gap-4">
                            {preview.avatar ? (
                <img src={preview.avatar} alt={preview.name || 'Profile'} className="h-[72px] w-[72px] shrink-0 rounded-full object-cover ring-4 ring-white shadow-md" />
              ) : (
                <div className="h-[72px] w-[72px] shrink-0 rounded-full bg-violetBrand-100 text-violetBrand-700 ring-4 ring-white shadow-md inline-flex items-center justify-center font-display text-xl font-bold">{(preview.name || 'Y').trim().charAt(0).toUpperCase()}</div>
              )}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">{preview.name || 'Your name'}</h2>
                  <BadgeCheck className="h-5 w-5 text-violetBrand-600" aria-hidden="true" />
                </div>
                <p className="text-pretty font-body text-[14px] leading-7 text-muted">{data.draft?.intro?.body || preview.headline || 'Your intro will appear here after generation.'}</p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <p className="font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Drafted products</p>
              {draftProducts.length ? draftProducts.map((item) => {
                const Icon = iconForType(item.type);
                return (
                  <div key={item.id || item.title} className="group flex items-center justify-between gap-4 rounded-2xl border border-lineSoft bg-surfaceCard/50 p-4 transition-all hover:border-violetBrand-100 hover:bg-white hover:shadow-sm">
                    <div className="flex items-center gap-4 min-w-0">
                      <span className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${accentForType(item.type)}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-[15px] font-semibold text-ink">{item.title}</span>
                        <span className="font-body text-[13px] leading-6 text-muted truncate">{item.description}</span>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-3 py-1.5 font-title text-[14px] font-semibold tabular-nums text-ink ring-1 ring-lineSoft">{item.price || 'GHS0'}</span>
                  </div>
                );
              }) : (
                <div className="rounded-2xl border border-dashed border-lineSoft bg-surfaceCard/40 px-5 py-8 text-center">
                  <p className="font-title text-[15px] text-ink">No draft yet</p>
                  <p className="font-body text-[13px] text-muted mt-1">Describe what you sell and press generate.</p>
                  <button type="button" onClick={() => runGenerate(data.ai.prompt || `I sell ${preview.sellerType || 'digital'} products for ${ (preview.niches||[]).join(', ') || 'my audience' }.`)} disabled={busy} className="mt-4 inline-flex items-center gap-2 rounded-full bg-violetBrand-600 text-white px-5 py-2.5 font-label text-[13px] font-semibold hover:bg-violetBrand-700 disabled:opacity-60">
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
                    Generate draft
                  </button>
                </div>
              )}
            </div>
          </div>

          <OnboardingFooter backTo="/onboarding/about-you" backLabel="Back" nextLabel="Review AI draft" onNext={() => { saveOnboarding(data); navigate('/onboarding/review'); }} nextDisabled={!draftProducts.length && !data.draft?.intro?.body} />
        </section>
      </div>
    </OnboardingLayout>
  );
}

