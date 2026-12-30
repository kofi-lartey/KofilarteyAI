import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, CheckCheck, Pencil, RefreshCw, Sparkles } from 'lucide-react';
import { OnboardingHeader } from '../../components/onboarding/OnboardingHeader';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { OnboardingFooter } from '../../components/onboarding/OnboardingFooter';
import { loadOnboarding, saveOnboarding } from '../../components/onboarding/onboardingStore';

function StatusPill({ approved }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-[11px] font-semibold transition-colors ${approved ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100' : 'bg-amber-50 text-amber-700 ring-1 ring-amber-100'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${approved ? 'bg-emerald-500' : 'bg-amber-500'}`} />
      {approved ? 'Approved' : 'Needs review'}
    </span>
  );
}

function ActionButton({ icon: Icon, label, onClick, primary = false }) {
  return (
    <button type="button" onClick={onClick} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 font-label text-[12px] font-semibold transition-all duration-200 ${primary ? 'bg-violetBrand-600 text-white shadow-sm hover:-translate-y-px hover:bg-violetBrand-700' : 'border border-line bg-white text-muted hover:border-violetBrand-200 hover:bg-violetBrand-50/40 hover:text-ink'}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </button>
  );
}

export default function AiDraftReview() {
  const navigate = useNavigate();
  const [data, setData] = useState(() => loadOnboarding());
  const [editing, setEditing] = useState(null);
  const [draftText, setDraftText] = useState('');

  const setIntro = (patch) => setData((d) => ({ ...d, draft: { ...d.draft, intro: { ...d.draft.intro, ...patch } } }));
  const setProduct = (id, patch) => setData((d) => ({ ...d, draft: { ...d.draft, products: d.draft.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) } }));

  const approveAll = () => setData((d) => ({ ...d, draft: { intro: { ...d.draft.intro, approved: true }, products: d.draft.products.map((p) => ({ ...p, approved: true })) } }));

  const startEdit = (key, value) => { setEditing(key); setDraftText(value); };
  const saveEdit = () => {
    if (editing === 'intro') setIntro({ body: draftText });
    else if (editing) setProduct(editing, { description: draftText });
    setEditing(null);
  };
  const regenerate = (key) => {
    if (key === 'intro') setIntro({ body: `${data.profile.headline}. I help clients get clear, confident, and hired with practical coaching and proven templates.`, approved: false });
    else setProduct(key, { description: 'Refreshed draft: clear outcome-focused copy tailored to your niche and ideal buyer. You can edit this before publishing.', approved: false });
  };

  const totalBlocks = 1 + data.draft.products.length;
  const approvedCount = (data.draft.intro.approved ? 1 : 0) + data.draft.products.filter((p) => p.approved).length;
  const allApproved = approvedCount === totalBlocks;

  return (
    <OnboardingLayout header={<OnboardingHeader step={3} title="Review draft" onSaveExit={() => { saveOnboarding(data); navigate('/'); }} />} maxWidth="max-w-4xl">
      <div className="flex flex-col gap-8">
        <div className="onboard-enter flex flex-col gap-5">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="flex flex-col gap-3">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-violetBrand-100 bg-white/70 px-3.5 py-1.5 font-label text-[12px] font-semibold text-violetBrand-700 shadow-sm backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                AI draft ready
              </span>
              <h1 className="max-w-2xl text-balance font-display text-4xl font-extrabold tracking-[-0.03em] text-ink sm:text-5xl">Review your storefront blocks</h1>
              <p className="max-w-2xl text-pretty font-body text-[16px] leading-8 text-body">Approve, edit, or regenerate each block before connecting payments. You stay in control of what goes live.</p>
            </div>
            <button type="button" onClick={approveAll} className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-xl border border-line bg-white/80 px-5 py-3 font-label text-[14px] font-semibold text-ink shadow-sm transition-all hover:-translate-y-px hover:border-violetBrand-200 hover:bg-violetBrand-50/40">
              <CheckCheck className="h-4 w-4 text-violetBrand-600" aria-hidden="true" />
              <span>Approve all</span>
            </button>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-lineSoft bg-white/70 px-5 py-4 shadow-sm backdrop-blur">
            <div className="flex-1">
              <div className="flex items-center justify-between gap-3">
                <span className="font-label text-[13px] font-semibold text-ink">Review progress</span>
                <span className="font-label text-[12px] font-semibold tabular-nums text-violetBrand-700">{approvedCount}/{totalBlocks} approved</span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-violetBrand-100/80">
                <div className="h-full rounded-full bg-gradient-to-r from-violetBrand-600 to-emerald-500 transition-all duration-500 ease-out" style={{ width: `${(approvedCount / totalBlocks) * 100}%` }} />
              </div>
            </div>
            {allApproved && <span className="hidden rounded-full bg-emerald-50 px-3 py-1.5 font-label text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-100 sm:inline-flex">Ready to publish</span>}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <article className={`onboard-enter onboard-delay-1 onboard-card flex flex-col gap-5 rounded-[1.5rem] border p-6 shadow-[0_14px_40px_-24px_rgba(17,17,24,0.14)] transition-all duration-300 ${data.draft.intro.approved ? 'border-emerald-200/80 ring-1 ring-emerald-100' : 'border-lineSoft/80'}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="font-label text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">Storefront intro</span>
                <StatusPill approved={data.draft.intro.approved} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ActionButton icon={Check} label="Approve" primary onClick={() => setIntro({ approved: true })} />
                <ActionButton icon={Pencil} label="Edit" onClick={() => startEdit('intro', data.draft.intro.body)} />
                <ActionButton icon={RefreshCw} label="Regenerate" onClick={() => regenerate('intro')} />
              </div>
            </div>
            <div className="flex items-start gap-4 rounded-2xl bg-surfaceCard/70 p-5 ring-1 ring-lineSoft/60">
                            {data.profile.avatar ? (
                <img src={data.profile.avatar} alt={data.profile.name || 'Profile'} className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm" />
              ) : (
                <div className="h-14 w-14 shrink-0 rounded-full bg-violetBrand-100 text-violetBrand-700 ring-2 ring-white shadow-sm inline-flex items-center justify-center font-display text-lg font-bold">{(data.profile.name || 'Y').trim().charAt(0).toUpperCase()}</div>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <h2 className="font-display text-xl font-bold tracking-[-0.01em] text-ink">{data.profile.name}</h2>
                {editing === 'intro' ? (
                  <div className="flex flex-col gap-3">
                    <textarea value={draftText} onChange={(e) => setDraftText(e.target.value)} rows={3} className="w-full rounded-xl border border-lineInput bg-white px-4 py-3 font-body text-[15px] leading-7 text-ink shadow-[inset_0_1px_2px_rgba(17,17,24,0.03)] focus:border-violetBrand-500 focus:outline-none focus:ring-4 focus:ring-violetBrand-100" />
                    <div className="flex gap-2"><button type="button" onClick={saveEdit} className="rounded-full bg-violetBrand-600 px-4 py-2 font-label text-[12px] font-semibold text-white hover:bg-violetBrand-700">Save</button><button type="button" onClick={() => setEditing(null)} className="rounded-full border border-line bg-white px-4 py-2 font-label text-[12px] font-semibold text-muted hover:bg-surfaceCard">Cancel</button></div>
                  </div>
                ) : <p className="font-body text-[15px] leading-7 text-body">{data.draft.intro.body}</p>}
              </div>
            </div>
          </article>

          {data.draft.products.map((product, idx) => (
            <article key={product.id} className={`onboard-enter onboard-card flex flex-col gap-5 rounded-[1.5rem] border p-6 shadow-[0_14px_40px_-24px_rgba(17,17,24,0.14)] transition-all duration-300 ${product.approved ? 'border-emerald-200/80 ring-1 ring-emerald-100' : 'border-lineSoft/80'}`} style={{ animationDelay: `${0.16 + idx * 0.06}s` }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-label text-[12px] font-semibold uppercase tracking-[0.1em] text-muted">{product.type}</span>
                  <StatusPill approved={product.approved} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ActionButton icon={Check} label="Approve" primary onClick={() => setProduct(product.id, { approved: true })} />
                  <ActionButton icon={Pencil} label="Edit" onClick={() => startEdit(product.id, product.description)} />
                  <ActionButton icon={RefreshCw} label="Regenerate" onClick={() => regenerate(product.id)} />
                </div>
              </div>
              <div className="flex flex-col gap-3 rounded-2xl bg-surfaceCard/70 p-5 ring-1 ring-lineSoft/60">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="font-title text-[18px] font-semibold tracking-[-0.01em] text-ink">{product.title}</h2>
                  <span className="shrink-0 rounded-full bg-white px-3 py-1 font-display text-[15px] font-bold tabular-nums text-violetBrand-700 ring-1 ring-violetBrand-100">{product.price}</span>
                </div>
                {editing === product.id ? (
                  <div className="flex flex-col gap-3">
                    <textarea value={draftText} onChange={(e) => setDraftText(e.target.value)} rows={3} className="w-full rounded-xl border border-lineInput bg-white px-4 py-3 font-body text-[15px] leading-7 text-ink shadow-[inset_0_1px_2px_rgba(17,17,24,0.03)] focus:border-violetBrand-500 focus:outline-none focus:ring-4 focus:ring-violetBrand-100" />
                    <div className="flex gap-2"><button type="button" onClick={saveEdit} className="rounded-full bg-violetBrand-600 px-4 py-2 font-label text-[12px] font-semibold text-white hover:bg-violetBrand-700">Save</button><button type="button" onClick={() => setEditing(null)} className="rounded-full border border-line bg-white px-4 py-2 font-label text-[12px] font-semibold text-muted hover:bg-surfaceCard">Cancel</button></div>
                  </div>
                ) : <p className="font-body text-[15px] leading-7 text-body">{product.description}</p>}
              </div>
            </article>
          ))}
        </div>

        <div className="onboard-enter onboard-delay-4">
          <OnboardingFooter backTo="/onboarding/ai-builder" backLabel="Back to AI builder" nextLabel="Continue to payments" onNext={() => { saveOnboarding(data); navigate('/onboarding/payments'); }} note={allApproved ? 'All blocks approved — ready for the next step.' : `${approvedCount}/${totalBlocks} approved. You can continue and edit later.`} />
        </div>
      </div>
    </OnboardingLayout>
  );
}

