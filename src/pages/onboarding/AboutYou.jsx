import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Sparkles, Upload, User } from 'lucide-react';
import { OnboardingHeader } from '../../components/onboarding/OnboardingHeader';
import { OnboardingLayout } from '../../components/onboarding/OnboardingLayout';
import { OnboardingFooter } from '../../components/onboarding/OnboardingFooter';
import { loadOnboarding, saveOnboarding } from '../../components/onboarding/onboardingStore';
import { uploadImage } from '../../lib/uploadsApi';

const NICHES = ['Tech & Product', 'Executive Leadership', 'Early Career & Grads', 'HR & People Ops', 'Finance & Consulting', 'Interview Prep'];

function NicheChip({ label, selected, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-label text-[13px] font-medium transition-all duration-200 cursor-pointer ${
        selected
          ? 'bg-violetBrand-600 text-white shadow-[0_8px_18px_-10px_rgba(124,58,237,0.7)]'
          : 'border border-line bg-white/80 text-muted hover:-translate-y-px hover:border-violetBrand-200 hover:bg-violetBrand-50/60 hover:text-ink'
      }`}
    >
      <span className={`inline-flex h-4 w-4 items-center justify-center rounded-full transition-all ${selected ? 'bg-white/20 scale-100' : 'scale-90'}`}>
        {selected ? <Check className="h-3 w-3" aria-hidden="true" /> : <span className="h-1.5 w-1.5 rounded-full bg-lineInput" />}
      </span>
      <span>{label}</span>
    </button>
  );
}

export default function AboutYou() {
  const navigate = useNavigate();
  const [data, setData] = useState(() => loadOnboarding());
  const [photoError, setPhotoError] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const p = data.profile;

  const setProfile = (patch) => setData((d) => ({ ...d, profile: { ...d.profile, ...patch } }));
  const setLink = (key, value) => setData((d) => ({ ...d, profile: { ...d.profile, links: { ...d.profile.links, [key]: value } } }));

  const toggleNiche = (niche) => {
    const selected = p.niches.includes(niche);
    const niches = selected ? p.niches.filter((n) => n !== niche) : p.niches.length < 3 ? [...p.niches, niche] : p.niches;
    setProfile({ niches });
  };

  const canContinue = p.name.trim() && p.headline.trim() && p.niches.length > 0;

  const onContinue = () => {
    saveOnboarding(data);
    navigate('/onboarding/ai-builder');
  };

  return (
    <OnboardingLayout header={<OnboardingHeader step={1} title="About you" onSaveExit={() => { saveOnboarding(data); navigate('/'); }} />} maxWidth="max-w-6xl">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="onboard-enter flex flex-col gap-3">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-violetBrand-100 bg-white/70 px-3.5 py-1.5 font-label text-[12px] font-semibold text-violetBrand-700 shadow-sm backdrop-blur">
              <User className="h-3.5 w-3.5" aria-hidden="true" />
              Coach profile
            </span>
            <h1 className="max-w-2xl text-balance font-display text-4xl font-extrabold tracking-[-0.03em] text-ink sm:text-5xl">Tell buyers who you are</h1>
            <p className="max-w-2xl text-pretty font-body text-[16px] leading-8 text-body">Add your photo, coaching niche, and links. This becomes the foundation your AI storefront is built on.</p>
          </div>

          <form className="onboard-enter onboard-delay-1 onboard-card flex flex-col gap-8 rounded-[1.75rem] border border-lineSoft/80 p-6 shadow-[0_20px_60px_-24px_rgba(17,17,24,0.16)] sm:p-8" onSubmit={(e) => { e.preventDefault(); onContinue(); }}>
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-label text-[13px] font-semibold text-ink">Profile photo</span>
                <span className="text-[12px] text-muted">Builds trust instantly</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-lineSoft bg-surfaceCard/70 p-4 sm:p-5">
                <div className="flex items-center gap-4">
                  <div className="relative">
                                        {p.avatar ? (
                      <img src={p.avatar} alt={`${p.name || 'Coach'} profile preview`} className="h-[72px] w-[72px] shrink-0 rounded-full object-cover ring-4 ring-white shadow-md" />
                    ) : (
                      <div className="h-[72px] w-[72px] shrink-0 rounded-full bg-violetBrand-100 text-violetBrand-700 ring-4 ring-white shadow-md inline-flex items-center justify-center font-display text-xl font-bold">{(p.name || 'Y').trim().charAt(0).toUpperCase()}</div>
                    )}
                    <span className="absolute -bottom-1 -right-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-violetBrand-600 text-white ring-2 ring-white">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-title text-[15px] font-semibold text-ink">A clear, friendly headshot</span>
                    <span className="font-body text-[13px] leading-6 text-muted">Square JPG or PNG, at least 400×400px.</span>
                  </div>
                </div>
                <label className={'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 font-label text-[13px] font-semibold text-ink shadow-sm transition-all ' + (uploadingPhoto ? 'opacity-60 pointer-events-none' : 'hover:-translate-y-px hover:border-violetBrand-200 hover:bg-violetBrand-50/40')}>
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{uploadingPhoto ? 'Uploading…' : 'Change photo'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" disabled={uploadingPhoto} onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (!f) return;
                    if (!['image/jpeg','image/png','image/webp','image/gif'].includes(f.type)) { setPhotoError('Use a JPG, PNG, WEBP, or GIF image.'); return; }
                    if (f.size > 5 * 1024 * 1024) { setPhotoError('Profile photo must be 5 MB or smaller.'); return; }
                    setPhotoError('');
                    setUploadingPhoto(true);
                    const r = await uploadImage(f);
                    setUploadingPhoto(false);
                    if (!r.ok) { setPhotoError(r.error || 'Photo upload failed.'); return; }
                    setProfile({ avatar: r.url });
                  }} />
                </label>
              </div>
              {photoError ? <p className="font-body text-[12px] text-red-600">{photoError}</p> : null}
            </section>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className="font-label text-[13px] font-semibold text-ink">Display name</span>
                <input value={p.name} onChange={(e) => setProfile({ name: e.target.value })} type="text" className="w-full rounded-xl border border-lineInput bg-white/90 px-4 py-3 font-body text-[15px] text-ink shadow-[inset_0_1px_2px_rgba(17,17,24,0.03)] placeholder:text-muted/60 transition-all focus:border-violetBrand-500 focus:outline-none focus:ring-4 focus:ring-violetBrand-100" placeholder="Your name" />
              </label>
              <label className="flex flex-col gap-2">
                <span className="font-label text-[13px] font-semibold text-ink">Headline</span>
                <input value={p.headline} onChange={(e) => setProfile({ headline: e.target.value })} type="text" className="w-full rounded-xl border border-lineInput bg-white/90 px-4 py-3 font-body text-[15px] text-ink shadow-[inset_0_1px_2px_rgba(17,17,24,0.03)] placeholder:text-muted/60 transition-all focus:border-violetBrand-500 focus:outline-none focus:ring-4 focus:ring-violetBrand-100" placeholder="What you help people do" />
              </label>
            </div>

            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="font-label text-[13px] font-semibold text-ink">What do you sell?</span>
                  <p className="mt-1 text-[13px] text-muted">Select all that apply so we tailor your setup.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { key: 'digital', title: 'Digital products', desc: 'Templates, guides, courses, downloads.' },
                  { key: 'services', title: 'Services / coaching', desc: 'Bookings, consultations, 1:1 sessions.' },
                  { key: 'physical', title: 'Physical products', desc: 'Goods with variants, stock, delivery.' },
                ].map((opt) => {
                  const selectedTypes = Array.isArray(p.sellerTypes) ? p.sellerTypes : (p.sellerType ? [p.sellerType] : []);
                  const active = selectedTypes.includes(opt.key);
                  return (
                    <button key={opt.key} type="button" aria-pressed={active} onClick={() => {
                      const current = Array.isArray(p.sellerTypes) ? p.sellerTypes : (p.sellerType ? [p.sellerType] : []);
                      const next = current.includes(opt.key) ? current.filter((k) => k !== opt.key) : [...current, opt.key];
                      setProfile({ sellerTypes: next, sellerType: next[0] || '' });
                    }} className={`text-left rounded-2xl border p-4 transition-all ${active ? 'border-violetBrand-300 bg-violetBrand-50/70 ring-2 ring-violetBrand-100' : 'border-lineSoft bg-white hover:border-violetBrand-200 hover:bg-surfaceCard/70'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-[14px] font-semibold text-ink">{opt.title}</span>
                        <span className={`w-4 h-4 rounded-md border inline-flex items-center justify-center ${active ? 'border-violetBrand-600 bg-violetBrand-600' : 'border-lineInput bg-white'}`}>{active ? <Check className="h-2.5 w-2.5 text-white" aria-hidden="true" /> : null}</span>
                      </div>
                      <p className="mt-1.5 font-body text-[12px] leading-5 text-muted">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="font-label text-[13px] font-semibold text-ink">Coaching niche</span>
                  <p className="mt-1 text-[13px] text-muted">Pick up to 3 areas you specialize in.</p>
                </div>
                <span className={`rounded-full px-3 py-1 font-label text-[11px] font-semibold ${p.niches.length > 0 ? 'bg-violetBrand-50 text-violetBrand-700 ring-1 ring-violetBrand-100' : 'bg-surfacePill text-muted'}`}>
                  {p.niches.length}/3 selected
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {NICHES.map((niche) => <NicheChip key={niche} label={niche} selected={p.niches.includes(niche)} onToggle={() => toggleNiche(niche)} />)}
              </div>
            </section>

            <section className="flex flex-col gap-4 border-t border-lineSoft pt-6">
              <div>
                <span className="font-label text-[13px] font-semibold text-ink">Social links</span>
                <p className="mt-1 text-[13px] text-muted">Optional, but great for credibility. These are imported into your public store profile.</p>
              </div>
              <div className="flex flex-col gap-3">
                {[
                  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/yourname' },
                  { key: 'x', label: 'X / Twitter', placeholder: 'https://x.com/yourname' },
                  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/yourname' },
                  { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@yourname' },
                  { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@yourname' },
                  { key: 'website', label: 'Website', placeholder: 'https://yourwebsite.com' },
                  { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/yourpage' },
                ].map((field) => (
                  <label key={field.key} className="group flex items-center gap-3 rounded-xl border border-lineInput bg-white/80 px-4 py-3 shadow-[inset_0_1px_2px_rgba(17,17,24,0.02)] transition-all focus-within:border-violetBrand-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-violetBrand-100">
                    <span className="w-24 shrink-0 font-label text-[13px] font-medium text-muted">{field.label}</span>
                    <input type="url" value={p.links[field.key] || ''} onChange={(e) => setLink(field.key, e.target.value)} placeholder={field.placeholder} className="w-full min-w-0 border-0 bg-transparent p-0 font-body text-[14px] text-ink placeholder:text-muted/50 focus:outline-none focus:ring-0" />
                  </label>
                ))}
              </div>
            </section>

            <OnboardingFooter backTo="/sign-up" backLabel="Back" nextLabel="Continue to AI builder" onNext={onContinue} nextDisabled={!canContinue} />
          </form>
        </div>

        <aside className="onboard-enter onboard-delay-2 flex flex-col gap-4 lg:sticky lg:top-28 lg:col-span-5">
          <div className="onboard-card overflow-hidden rounded-[1.75rem] border border-lineSoft/80 shadow-[0_20px_60px_-24px_rgba(17,17,24,0.18)]">
            <div className="flex items-center justify-between gap-3 border-b border-lineSoft bg-surfaceCard/60 px-5 py-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 font-mono text-[11px] text-muted ring-1 ring-lineSoft">
                <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                kofilartey.com/{p.handle || 'you'}
              </span>
              <span className="rounded-full bg-violetBrand-50 px-2.5 py-1 font-label text-[11px] font-semibold text-violetBrand-700 ring-1 ring-violetBrand-100">Live preview</span>
            </div>

            <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
                            {p.avatar ? (
                <img src={p.avatar} alt={p.name || 'Profile'} className="h-24 w-24 rounded-full object-cover ring-4 ring-white shadow-lg" />
              ) : (
                <div className="h-24 w-24 rounded-full bg-violetBrand-100 text-violetBrand-700 ring-4 ring-white shadow-lg inline-flex items-center justify-center font-display text-2xl font-bold">{(p.name || 'Y').trim().charAt(0).toUpperCase()}</div>
              )}
              <div>
                <div className="flex items-center justify-center gap-2">
                  <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">{p.name || 'Your Name'}</h2>
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-violetBrand-600 text-white">
                    <Check className="h-3.5 w-3.5" aria-label="Verified" />
                  </span>
                </div>
                <p className="mx-auto mt-2 max-w-xs font-body text-[14px] leading-7 text-muted">{p.headline || 'Your coaching headline will appear here.'}</p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {(p.niches.length ? p.niches : ['Your niche']).map((niche) => (
                  <span key={niche} className="rounded-full border border-lineSoft bg-white px-3 py-1 font-label text-[11px] font-medium text-muted">{niche}</span>
                ))}
              </div>
            </div>

            <div className="border-t border-lineSoft bg-gradient-to-b from-white to-surfaceCard/50 p-5">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-violetBrand-200 bg-violetBrand-50/40 p-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-violetBrand-600 shadow-sm ring-1 ring-violetBrand-100"><Sparkles className="h-4 w-4" aria-hidden="true" /></span>
                  <div className="flex flex-col">
                    <span className="font-title text-[14px] font-semibold text-ink">AI product drafts</span>
                    <span className="font-body text-[12px] text-muted">Generated in the next step</span>
                  </div>
                </div>
                <span className="rounded-full bg-white px-2.5 py-1 font-label text-[11px] font-semibold text-violetBrand-700 ring-1 ring-violetBrand-100">Step 2</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </OnboardingLayout>
  );
}







