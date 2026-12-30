import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUp, BadgeCheck, BookOpen, FileText, Lock, Sparkles, Video } from 'lucide-react';
import { OnboardingHeader } from '../../components/onboarding/OnboardingHeader';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { OnboardingFooter } from '../../components/onboarding/OnboardingFooter';
import { loadOnboarding, saveOnboarding } from '../../components/onboarding/onboardingStore';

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

export default function AiBuilder() {
  const navigate = useNavigate();
  const [data, setData] = useState(() => loadOnboarding());
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(() => [
    { role: 'ai', text: `Hi ${data.profile.name.split(' ')[0] || 'there'}! Tell me what you want to sell first—CV templates, guides, or 1:1 calls—and who your ideal buyer is.` },
    { role: 'user', text: data.ai.prompt },
    { role: 'ai', text: "Done. I've drafted your bio, 3 product cards, and a CV intake prompt for your 1:1 call. Ask me to tweak anything, or continue to review each block." },
  ]);

  const send = (text) => {
    const value = (text ?? input).trim();
    if (!value) return;
    setMessages((m) => [...m, { role: 'user', text: value }, { role: 'ai', text: "Updated. I've applied that to your draft preview — refine more or continue to review." }]);
    setData((d) => ({ ...d, ai: { ...d.ai, prompt: value } }));
    setInput('');
  };

  const preview = useMemo(() => data.profile, [data.profile]);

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
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 font-label text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Draft ready
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-5 overflow-y-auto bg-gradient-to-b from-white to-surfaceCard/30 p-6">
            {messages.map((m, i) => <ChatBubble key={i} role={m.role}>{m.text}</ChatBubble>)}
          </div>

          <div className="flex flex-col gap-3 border-t border-lineSoft bg-white/80 p-4 sm:p-5">
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((p) => (
                <button key={p} type="button" onClick={() => send(p)} className="cursor-pointer rounded-full border border-line bg-surfaceCard/70 px-3.5 py-1.5 font-label text-[12px] font-medium text-muted transition-all hover:-translate-y-px hover:border-violetBrand-200 hover:bg-violetBrand-50 hover:text-violetBrand-700">
                  {p}
                </button>
              ))}
            </div>
            <form className="flex items-center gap-3 rounded-2xl border border-lineInput bg-white px-4 py-2 shadow-[inset_0_1px_2px_rgba(17,17,24,0.03)] transition-all focus-within:border-violetBrand-500 focus-within:ring-4 focus-within:ring-violetBrand-100" onSubmit={(e) => { e.preventDefault(); send(); }}>
              <input value={input} onChange={(e) => setInput(e.target.value)} type="text" placeholder="Ask AI to adjust prices, copy, or add a product..." className="w-full min-w-0 border-0 bg-transparent py-1.5 font-body text-[14px] text-ink placeholder:text-muted/55 focus:outline-none focus:ring-0" />
              <button type="submit" aria-label="Send message" className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-violetBrand-600 text-white shadow-sm transition-all hover:-translate-y-px hover:bg-violetBrand-700">
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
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
              <img src={preview.avatar} alt={preview.name} className="h-[72px] w-[72px] shrink-0 rounded-full object-cover ring-4 ring-white shadow-md" />
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">{preview.name}</h2>
                  <BadgeCheck className="h-5 w-5 text-violetBrand-600" aria-hidden="true" />
                </div>
                <p className="text-pretty font-body text-[14px] leading-7 text-muted">{preview.headline}</p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <p className="font-label text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Drafted products</p>
              {[
                { icon: FileText, title: 'Executive CV Template Pack', desc: 'ATS-ready Word & Figma files · Instant download', price: '£29', accent: 'bg-violetBrand-50 text-violetBrand-600 ring-violetBrand-100' },
                { icon: BookOpen, title: 'Hiring Manager Playbook', desc: '62-page PDF guide + salary scripts', price: '£39', accent: 'bg-[#FDECEF] text-[#B85C6E] ring-[#F5D5DB]' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="group flex items-center justify-between gap-4 rounded-2xl border border-lineSoft bg-surfaceCard/50 p-4 transition-all hover:border-violetBrand-100 hover:bg-white hover:shadow-sm">
                    <div className="flex items-center gap-4">
                      <span className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${item.accent}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      <div className="flex flex-col">
                        <span className="font-title text-[15px] font-semibold text-ink">{item.title}</span>
                        <span className="font-body text-[13px] leading-6 text-muted">{item.desc}</span>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-white px-3 py-1.5 font-title text-[14px] font-semibold tabular-nums text-ink ring-1 ring-lineSoft">{item.price}</span>
                  </div>
                );
              })}
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-violetBrand-600 to-violetBrand-700 p-4 text-white shadow-[0_16px_36px_-16px_rgba(124,58,237,0.55)]">
                <div className="flex items-center gap-4">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/20"><Video className="h-5 w-5" aria-hidden="true" /></span>
                  <div className="flex flex-col">
                    <span className="font-title text-[15px] font-semibold text-white">1:1 CV &amp; LinkedIn Audit</span>
                    <span className="font-body text-[13px] leading-6 text-violetBrand-100">45-min call · Includes CV intake form</span>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-white/15 px-3 py-1.5 font-title text-[14px] font-semibold tabular-nums text-white ring-1 ring-white/15">£95</span>
              </div>
            </div>
          </div>

          <OnboardingFooter backTo="/onboarding/about-you" backLabel="Back" nextLabel="Review AI draft" onNext={() => { saveOnboarding(data); navigate('/onboarding/review'); }} />
        </section>
      </div>
    </OnboardingLayout>
  );
}
