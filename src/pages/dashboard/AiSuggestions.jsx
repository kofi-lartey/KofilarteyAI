import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Copy, ExternalLink, Link2, RefreshCw, Settings2, Sparkles, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { getMyStore } from '../../lib/profileApi';
import { rewriteText } from '../../lib/aiApi';

const CHANNEL_DEFS = [
  { key: 'linkedin', label: 'LinkedIn', socialKey: 'linkedin' },
  { key: 'x', label: 'X / Twitter', socialKey: 'x' },
  { key: 'instagram', label: 'Instagram', socialKey: 'instagram' },
  { key: 'facebook', label: 'Facebook', socialKey: 'facebook' },
  { key: 'youtube', label: 'YouTube', socialKey: 'youtube' },
  { key: 'tiktok', label: 'TikTok', socialKey: 'tiktok' },
];

function normalizeUrl(value = '') {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('@')) return '';
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(raw)) return `https://${raw.replace(/^\/+/, '')}`;
  return '';
}

function channelHandle(url = '') {
  const raw = String(url || '').trim();
  if (!raw) return '';
  try {
    const u = new URL(normalizeUrl(raw) || raw);
    const parts = u.pathname.split('/').filter(Boolean);
    const last = parts[parts.length - 1] || u.hostname.replace(/^www\./, '');
    return last ? `@${last.replace(/^@/, '')}` : u.hostname.replace(/^www\./, '');
  } catch {
    return raw.startsWith('@') ? raw : raw.replace(/^https?:\/\//i, '').replace(/^www\./, '');
  }
}

function makeDraft(channelKey, store) {
  const name = store?.displayName || store?.name || 'my store';
  const offer = (store?.headline || 'what I help people with').trim();
  const link = store?.handle ? `https://kofilartey.com/store/${store.handle}` : 'my store link';
  const base = {
    linkedin: `I’ve been working on ${offer.toLowerCase()}.\n\nOne practical lesson: consistency beats complexity.\n\nIf this is useful, I put together resources and ways to work with me here: ${link}`,
    x: `Working on ${offer.toLowerCase()} at ${name}. One lesson: consistency beats complexity.\n\nMore here: ${link}`,
    instagram: `Building ${name} around ${offer.toLowerCase()}.\n\nSimple systems. Real value.\n\nLink in bio / store: ${link}`,
    facebook: `A quick note from ${name}: ${offer}.\n\nI’m sharing practical resources and updates here. If you’d like to see what I’m building, visit: ${link}`,
    youtube: `New from ${name}: practical tips on ${offer.toLowerCase()}.\n\nWatch and explore more resources here: ${link}`,
    tiktok: `Quick tip from ${name}: keep it simple and consistent.\n\nMore on ${offer.toLowerCase()} here: ${link}`,
  };
  return base[channelKey] || base.linkedin;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}

export default function AiSuggestions() {
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [channel, setChannel] = useState('all');
  const [toast, setToast] = useState('');
  const [busyKey, setBusyKey] = useState('');
  const [drafts, setDrafts] = useState({});

  useEffect(() => {
    let on = true;
    (async () => {
      setLoading(true);
      const r = await getMyStore();
      if (!on) return;
      if (r.ok) setStore(r.store || r.data?.store || null);
      setLoading(false);
    })();
    return () => { on = false; };
  }, []);

  const socials = store?.socials || {};
  const channels = useMemo(() => CHANNEL_DEFS.map((def) => {
    const value = String(socials[def.socialKey] || '').trim();
    const url = normalizeUrl(value);
    return { ...def, value, url, connected: Boolean(url), handle: channelHandle(value) || value };
  }), [socials]);

  const connected = channels.filter((c) => c.connected);
  const visibleChannels = useMemo(() => [{ key: 'all', label: 'All channels' }].concat(channels), [channels]);
  const selected = channel === 'all' ? channels : channels.filter((c) => c.key === channel);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(''), 2500);
  };

  const getDraft = (c) => drafts[c.key] || makeDraft(c.key, store);

  const handleCopy = async (c) => {
    const ok = await copyText(getDraft(c));
    showToast(ok ? `${c.label} draft copied` : 'Could not copy draft');
  };

  const handleOpen = (c) => {
    if (!c.url) {
      showToast(`Add your ${c.label} link in Settings to use this channel.`);
      return;
    }
    window.open(c.url, '_blank', 'noopener,noreferrer');
  };

  const handleGenerate = async (c) => {
    if (busyKey) return;
    setBusyKey(c.key);
    try {
      const prompt = `Write a short ${c.label} post for a creator storefront. Tone: clear, human, helpful. Include a soft call to action to visit the store. Return only the post text.`;
      const context = [
        `Store name: ${store?.displayName || ''}`,
        `Headline: ${store?.headline || ''}`,
        `Bio: ${store?.bio || ''}`,
        `Store handle: ${store?.handle || ''}`,
        `Store URL: ${store?.handle ? `https://kofilartey.com/store/${store.handle}` : ''}`,
        `Channel: ${c.label}`,
        `Channel link: ${c.url || c.value || ''}`,
      ].join('\n');
      const r = await rewriteText({ prompt, context });
      const text = (r?.text || r?.data?.text || '').trim();
      if (!text) {
        showToast('AI returned no draft.');
        return;
      }
      setDrafts((prev) => ({ ...prev, [c.key]: text }));
      showToast(`${c.label} draft generated.`);
    } catch {
      showToast('Could not generate draft.');
    } finally {
      setBusyKey('');
    }
  };

  const handleGenerateAll = async () => {
    const targets = channel === 'all' ? channels : channels.filter((c) => c.key === channel);
    if (!targets.length) return;
    for (const c of targets) {
      // sequential to avoid request spikes
      // eslint-disable-next-line no-await-in-loop
      await handleGenerate(c);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col min-w-0 bg-surface-container-low/40">
        <header className="border-b border-outline-variant/60 bg-surface/85 backdrop-blur-md px-4 sm:px-6 lg:px-gutter-xl py-4 sm:min-h-[5rem] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <h1 className="font-headline text-headline-md text-on-surface">AI Suggestions</h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-primary-tint/70 text-on-primary-tint px-3 py-1 font-label text-label-sm">
              <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              Audience growth coach
            </span>
          </div>
          <button type="button" onClick={handleGenerateAll} disabled={!!busyKey || loading} className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-primary text-on-primary px-gutter-lg py-2.5 font-label text-label-lg hover:bg-primary-container transition-colors disabled:opacity-60">
            <RefreshCw className={`h-4 w-4 ${busyKey ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{busyKey ? 'Generating...' : 'Generate new ideas'}</span>
          </button>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:p-gutter-xl flex flex-col gap-5 lg:gap-gutter-lg max-w-7xl w-full mx-auto">
          <section className="rounded-md bg-gradient-to-br from-coral-tint/80 via-surface-container-lowest to-primary-tint/50 border border-primary/25 shadow-sm p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-2 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-lowest border border-primary/25 px-3 py-1 font-label text-label-sm text-on-coral-tint">
                  <TrendingUp className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  Top growth opportunity
                </span>
                <span className="font-mono text-label-sm text-primary tabular-nums">{connected.length} connected channel{connected.length === 1 ? '' : 's'}</span>
              </div>
              <h2 className="font-headline text-headline-sm text-on-surface">Use your connected channels to drive traffic to your store</h2>
              <p className="font-body text-body-sm text-on-surface-variant">Social links are loaded from your saved store profile. Open a channel, generate a draft, or copy it. Missing links can be added in Settings.</p>
            </div>
            <div className="rounded-md bg-surface-container-lowest border border-outline-variant/80 p-4 flex flex-col gap-2 shrink-0 min-w-[230px]">
              <span className="font-label text-label-sm text-on-surface-variant">Store</span>
              <span className="font-title text-title-md text-on-surface truncate">{store?.displayName || store?.name || 'Your store'}</span>
              <span className="font-mono text-label-sm text-primary tabular-nums">{store?.handle ? `/${store.handle}` : 'No handle'}</span>
            </div>
          </section>

          <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Platform filter">
              {visibleChannels.map((c) => {
                const active = channel === c.key;
                const count = c.key === 'all' ? channels.length : undefined;
                return (
                  <button key={c.key} type="button" onClick={() => setChannel(c.key)} className={`rounded-full px-4 py-2 font-label text-label-md transition-colors ${active ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface'}`}>
                    {c.label}{count !== undefined ? ` (${count})` : ''}
                  </button>
                );
              })}
            </div>
            {toast ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint text-on-primary-tint px-3.5 py-1.5 font-label text-label-sm">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {toast}
              </span>
            ) : null}
          </section>

          <section className="rounded-md bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-gutter-lg flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h2 className="font-headline text-headline-sm text-on-surface">Social media channels</h2>
                <p className="font-body text-body-sm text-on-surface-variant mt-1">All saved social links from your profile. Open, generate, or copy a draft for each channel.</p>
              </div>
              <Link to="/dashboard/settings/profile" className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low transition-colors">
                <Settings2 className="h-4 w-4" aria-hidden="true" />
                Manage links
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {channels.map((c) => (
                <div key={c.key} className="rounded-md border border-outline-variant/70 bg-surface-container-low/20 p-4 flex flex-col gap-3 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-on-surface">{c.label}</p>
                      <p className="font-body text-label-sm text-on-surface-variant truncate mt-0.5" title={c.url || c.value || ''}>
                        {c.connected ? (c.handle || c.url) : (c.value ? 'Saved link needs a valid URL' : 'Not connected')}
                      </p>
                    </div>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-1 font-label text-label-sm ${c.connected ? 'bg-primary-tint text-on-primary-tint' : 'bg-surface-container text-on-surface-variant'}`}>
                      {c.connected ? 'Connected' : 'Missing link'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-auto">
                    <button type="button" onClick={() => handleOpen(c)} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low transition-colors">
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Open
                    </button>
                    <button type="button" onClick={() => handleGenerate(c)} disabled={!!busyKey} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low transition-colors disabled:opacity-60">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      {busyKey === c.key ? 'Generating...' : 'Generate draft'}
                    </button>
                    <button type="button" onClick={() => handleCopy(c)} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low transition-colors">
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy
                    </button>
                    {!c.connected ? (
                      <Link to="/dashboard/settings/profile" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-label text-label-sm text-primary hover:bg-primary-tint/30 transition-colors">
                        <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Add link
                      </Link>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md">
            {(loading ? [] : selected).map((c) => (
              <article key={c.key} className="rounded-md bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-gutter-lg flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-label text-label-sm bg-surface-container text-on-surface-variant">{c.label}</span>
                    <span className={`font-label text-label-sm ${c.connected ? 'text-primary' : 'text-on-surface-variant'}`}>{c.connected ? 'Ready to post' : 'Link missing'}</span>
                  </div>
                  <h3 className="font-headline text-headline-sm text-on-surface">{c.connected ? `Post idea for ${c.label}` : `Connect ${c.label}`}</h3>
                  <div className="rounded bg-surface-container-low border border-outline-variant/60 p-3.5 font-body text-body-sm text-on-surface-variant min-h-[140px]">
                    <p className="whitespace-pre-line">{c.connected || drafts[c.key] ? getDraft(c) : `Add your ${c.label} link in Settings, then generate a draft tailored to this channel.`}</p>
                  </div>
                  <div className="flex items-center justify-between text-label-sm font-label text-on-surface-variant gap-2 min-w-0">
                    <span className="truncate" title={c.url || c.value || ''}>{c.connected ? (c.handle || c.url) : (c.value || 'No saved link')}</span>
                    {c.connected ? (
                      <button type="button" onClick={() => handleOpen(c)} className="text-primary hover:underline shrink-0">Open channel</button>
                    ) : (
                      <Link to="/dashboard/settings/profile" className="text-primary hover:underline shrink-0">Add in Settings</Link>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleCopy(c)} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy draft
                  </button>
                  <button type="button" onClick={() => handleGenerate(c)} disabled={!!busyKey} className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary text-on-primary px-4 py-2.5 font-label text-label-md hover:bg-primary-container transition-colors disabled:opacity-60">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    {busyKey === c.key ? '...' : 'AI'}
                  </button>
                </div>
              </article>
            ))}
            {!loading && selected.length === 0 ? (
              <div className="lg:col-span-3 rounded-md border border-outline-variant/70 bg-surface-container-lowest p-6 font-body text-body-sm text-on-surface-variant">
                No social channels found. Add your social links in <Link to="/dashboard/settings/profile" className="text-primary underline">Settings</Link>.
              </div>
            ) : null}
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
            <div className="lg:col-span-7 rounded-md bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-gutter-lg flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-on-surface">Weekly posting rhythm</h2>
              <div className="grid grid-cols-7 gap-2 text-center">
                {[
                  { day: 'Mon', note: 'Rest', active: false },
                  { day: 'Tue', note: 'Post', active: true },
                  { day: 'Wed', note: 'Reply', active: false },
                  { day: 'Thu', note: 'Post', active: true },
                  { day: 'Fri', note: 'Rest', active: false },
                  { day: 'Sat', note: 'Rest', active: false },
                  { day: 'Sun', note: 'Post', active: true },
                ].map((d) => (
                  <div key={d.day} className={`rounded p-2.5 flex flex-col gap-1 ${d.active ? 'bg-primary-tint border border-primary/30' : 'bg-surface-container-low'}`}>
                    <span className={`font-label text-label-sm ${d.active ? 'text-on-primary-tint' : 'text-on-surface-variant'}`}>{d.day}</span>
                    <span className={`font-mono text-label-sm ${d.active ? 'text-primary' : 'text-on-surface-variant'}`}>{d.note}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-md bg-surface-container-lowest border border-outline-variant/80 shadow-sm p-gutter-lg flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-headline-sm text-on-surface">Recommended content mix</h2>
                <p className="font-body text-body-sm text-on-surface-variant">Balance value posts with direct store CTAs.</p>
              </div>
              <div className="flex flex-col gap-2.5">
                <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden flex" aria-hidden="true">
                  <div className="bg-primary h-full w-[60%]" />
                  <div className="bg-primary/50 h-full w-[25%]" />
                  <div className="bg-primary-tint h-full w-[15%]" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-label text-label-sm text-on-surface-variant tabular-nums">
                  <span>60% Free tips</span>
                  <span>25% Client wins</span>
                  <span>15% Direct offer</span>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </DashboardLayout>
  );
}
