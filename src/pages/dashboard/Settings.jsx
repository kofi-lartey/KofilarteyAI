import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Bell,
  Check,
  ChevronRight,
  CreditCard,
  ExternalLink,
  Globe,
  Landmark,
  Lock,
  LogOut,
  Mail,
  Palette,
  RefreshCw,
  Shield,
  Sparkles,
  Store,
  Unplug,
  UserRound,
} from 'lucide-react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import RichTextEditor from '../../components/ui/RichTextEditor';
import { useAuth } from '../../auth/AuthContext';
import {
  formatMoney,
  getEffectivePlanTier,
  isPayoutReady,
  isTrialPlan,
  loadBilling,
  nextPayoutLabel,
  payoutStatusMeta,
  saveBilling,
  scheduleLabel,
  validateBilling,
} from '../../settings/billingStore';
import { getMyStore, updateMyStore, getMyBilling, updateMyBilling, updateMyPlan, startProTrial,
getMyPreferences, updateMyPreferences, updateMyProfile } from '../../lib/profileApi';
import { initializePlanUpgrade, verifyPlanUpgrade } from '../../lib/paymentsApi';
import { rewriteText } from '../../lib/aiApi';
import { ACCENT_OPTIONS, getAccentStyle } from '../../lib/storeAccent';
import { uploadImage } from '../../lib/uploadsApi';

const TABS = [
  { key: 'profile', label: 'Profile', icon: UserRound },
  { key: 'store', label: 'Store', icon: Store },
  { key: 'billing', label: 'Billing', icon: CreditCard },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'security', label: 'Security', icon: Shield },
];

const STORE_KEY = 'kl_settings_store';
const PREFS_KEY = 'kl_settings_prefs';

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

function applyPlanState(next, plan = {}) {
  if (plan.tier) next.plan = plan.tier;
  if (plan.status) next.planStatus = plan.status;
  if (plan.trialStartedAt) next.trialStartedAt = plan.trialStartedAt;
  if (plan.trialEndsAt) next.trialEndsAt = plan.trialEndsAt;
  if (plan.currentPeriodStart) next.currentPeriodStart = plan.currentPeriodStart;
  if (plan.currentPeriodEnd) next.currentPeriodEnd = plan.currentPeriodEnd;
  if (plan.cancelAtPeriodEnd !== undefined) next.cancelAtPeriodEnd = Boolean(plan.cancelAtPeriodEnd);
  if (plan.interval) next.interval = plan.interval;
  if (plan.trialsUsed !== undefined) next.trialsUsed = Number(plan.trialsUsed) || 0;
  if (plan.activatedAt) next.planActivatedAt = plan.activatedAt;
  if (plan.cancelledAt) next.planCancelledAt = plan.cancelledAt;
  if (plan.provider) next.planProvider = plan.provider;
  if (plan.lastPaidAt) next.planLastPaidAt = plan.lastPaidAt;
  if (plan.lastPaymentReference) next.planLastPaymentReference = plan.lastPaymentReference;
  return next;
}

function Field({ label, hint, children }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="font-label text-label-md text-on-surface">{label}</span>
      {children}
      {hint ? <span className="font-body text-label-sm text-on-surface-variant">{hint}</span> : null}
    </label>
  );
}

function Input(props) {
  return <input {...props} className={`w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-0 outline-none transition-colors ${props.className || ''}`} />;
}

function Textarea(props) {
  return <textarea {...props} className={`w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:ring-0 outline-none transition-colors resize-none ${props.className || ''}`} />;
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="w-full flex items-start justify-between gap-gutter-md rounded-md border border-outline-variant/70 bg-surface-container-lowest px-4 py-3.5 text-left hover:bg-surface-container-low/40 transition-colors">
      <div className="flex flex-col gap-0.5 pr-2">
        <span className="font-title text-title-md text-on-surface">{label}</span>
        {description ? <span className="font-body text-body-sm text-on-surface-variant">{description}</span> : null}
      </div>
      <span className={`mt-0.5 relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-outline-variant'}`}>
        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform mt-0.5 ${checked ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
      </span>
    </button>
  );
}

function Select(props) {
  return <select {...props} className={`w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 font-body text-body-sm text-on-surface focus:border-primary focus:ring-0 outline-none transition-colors ${props.className || ''}`} />;
}

function FieldError({ message }) {
  if (!message) return null;
  return <span className="font-body text-label-sm text-error">{message}</span>;
}

const COUNTRIES = [
  { code: 'GB', label: 'United Kingdom' },
  { code: 'US', label: 'United States' },
  { code: 'GH', label: 'Ghana' },
  { code: 'NG', label: 'Nigeria' },
  { code: 'CA', label: 'Canada' },
];
const CURRENCIES = ['GBP', 'USD', 'GHS', 'NGN', 'CAD', 'EUR'];

export default function Settings() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState('profile');
  const [saved, setSaved] = useState('');
  const [saveError, setSaveError] = useState('');
  const [aiBusy, setAiBusy] = useState('');
  const [aiMenuOpen, setAiMenuOpen] = useState(false);

  const [store, setStore] = useState(() => load(STORE_KEY, {
    displayName: '',
    handle: '',
    headline: '',
    subheadline: '',
    bio: '',
    about: '',
    website: '',
    accent: 'Violet',
    contactEmail: '',
    contactPhone: '',
    whatsapp: '',
    socials: { instagram: '', x: '', facebook: '', linkedin: '', youtube: '', tiktok: '', website: '' },
  }));

  const [prefs, setPrefs] = useState(() => load(PREFS_KEY, {
    orderEmails: true,
    bookingEmails: true,
    bookingReminders: true,
    marketingTips: false,
    productUpdates: false,
    weeklyDigest: true,
  }));

  const [billing, setBilling] = useState(() => loadBilling());
  const [billingErrors, setBillingErrors] = useState({});
  const [isSavingBilling, setIsSavingBilling] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showDisconnectConfirm, setShowDisconnectConfirm] = useState(false);
  const [showUpgradeConfirm, setShowUpgradeConfirm] = useState(false);
  const [isUpdatingPlan, setIsUpdatingPlan] = useState(false);
  const [planVerifyState, setPlanVerifyState] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState('');

  const handleAvatarUpload = async (file) => {
    if (!file) return;
    setAvatarBusy(true);
    setAvatarError('');
    try {
      const up = await uploadImage(file);
      if (!up.ok) { setAvatarError(up.error || 'Upload failed.'); return; }
      const url = up.url || up.data?.url;
      if (!url) { setAvatarError('Upload did not return an image URL.'); return; }
      const saved = await updateMyProfile({ avatar: url });
      if (!saved.ok) { setAvatarError(saved.error || 'Could not save your photo.'); return; }
      await refreshUser();
    } catch {
      setAvatarError('Something went wrong uploading your photo.');
    } finally {
      setAvatarBusy(false);
    }
  };

  useEffect(() => {
    if (location.pathname.includes('/billing')) setTab('billing');
    else if (location.pathname.includes('/profile')) setTab('profile');
    else if (location.pathname.includes('/notifications')) setTab('notifications');
  }, [location.pathname]);

  useEffect(() => {
    let on = true;
    (async () => {
      const [s, b, p] = await Promise.all([getMyStore(), getMyBilling(), getMyPreferences()]);
      if (!on) return;
      if (s.ok) {
        const st = s.store || {};
        const next = {
          displayName: st.displayName || s.name || '',
          handle: s.handle || '',
          headline: st.headline || '',
          subheadline: st.subheadline || '',
          bio: st.bio || '',
          about: st.about || '',
          website: st.socials?.website || st.website || '',
          accent: st.accent || 'Violet',
          contactEmail: st.contactEmail || '',
          contactPhone: st.contactPhone || '',
          whatsapp: st.whatsapp || '',
          socials: {
            instagram: st.socials?.instagram || '',
            x: st.socials?.x || '',
            facebook: st.socials?.facebook || '',
            linkedin: st.socials?.linkedin || '',
            youtube: st.socials?.youtube || '',
            tiktok: st.socials?.tiktok || '',
            website: st.socials?.website || st.website || '',
          },
        };
        setStore((cur) => ({ ...cur, ...next }));
        save(STORE_KEY, { ...load(STORE_KEY, {}), ...next });
      }
      if (b.ok && b.billing && Object.keys(b.billing).length) {
        const nextBilling = { ...loadBilling(), ...b.billing };
        const plan = b.billing.plan || {};
        applyPlanState(nextBilling, plan);
        const merged = saveBilling(nextBilling);
        setBilling(merged);
      }
      if (p.ok && p.preferences && Object.keys(p.preferences).length) {
        setPrefs((cur) => { const n = { ...cur, ...p.preferences }; save(PREFS_KEY, n); return n; });
      }
    })();
    return () => { on = false; };
  }, []);

  useEffect(() => {
    if (user?.name && !store.displayName) setStore((s) => ({ ...s, displayName: user.name }));
    if (user?.handle && !store.handle) setStore((s) => ({ ...s, handle: user.handle }));
  }, [user, store.displayName, store.handle]);

  useEffect(() => {
    if (!billing.billingEmail && user?.email) setBilling((b) => ({ ...b, billingEmail: user.email }));
    if (!billing.legalName && (store.displayName || user?.name)) setBilling((b) => ({ ...b, legalName: store.displayName || user?.name || '' }));
  }, [user, store.displayName, billing.billingEmail, billing.legalName]);

  useEffect(() => {
    const ref = searchParams.get('planReference') || searchParams.get('reference') || searchParams.get('trxref');
    if (!ref || location.pathname !== '/dashboard/settings/billing') return;
    let on = true;
    (async () => {
      setPlanVerifyState('verifying');
      const r = await verifyPlanUpgrade(ref);
      if (!on) return;
      if (r.ok && (r.verified || r.ok)) {
        const next = { ...loadBilling(), ...(r.billing || {}) };
        const plan = r.plan || r.billing?.plan || {};
        applyPlanState(next, plan);
        setBilling(saveBilling(next));
        setPlanVerifyState('success');
        flash('Payment confirmed. Paid plan is active.');
      } else {
        setPlanVerifyState('failed');
        flashError(r.error || 'Could not confirm the plan payment.');
      }
      // clean URL param
      const url = new URL(window.location.href);
      url.searchParams.delete('planReference');
      url.searchParams.delete('reference');
      url.searchParams.delete('trxref');
      window.history.replaceState({}, '', url.pathname + (url.search ? `?${url.searchParams.toString()}` : ''));
    })();
    return () => { on = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, searchParams]);

  const initials = useMemo(() => {
    const name = store.displayName || user?.name || 'U';
    return name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || 'U';
  }, [store.displayName, user]);

  const flash = (msg) => { setSaveError(''); setSaved(msg); window.clearTimeout(flash._t); flash._t = window.setTimeout(() => setSaved(''), 2200); };
  const flashError = (msg) => { setSaved(''); setSaveError(msg); window.clearTimeout(flash._t); flash._t = window.setTimeout(() => setSaveError(''), 3200); };

  const handleSaveStore = async () => {
    save(STORE_KEY, store);
    const payload = {
      displayName: store.displayName,
      headline: store.headline,
      subheadline: store.subheadline,
      bio: store.bio,
      about: store.about,
      accent: store.accent,
      contactEmail: store.contactEmail,
      contactPhone: store.contactPhone,
      whatsapp: store.whatsapp,
      socials: {
        instagram: store.socials?.instagram || '',
        x: store.socials?.x || '',
        facebook: store.socials?.facebook || '',
        linkedin: store.socials?.linkedin || '',
        youtube: store.socials?.youtube || '',
        tiktok: store.socials?.tiktok || '',
        website: store.socials?.website || store.website || '',
      },
    };
    const r = await updateMyStore(payload);
    if (!r.ok) { flashError(r.error || 'Failed to save store settings.'); return; }
    if (store.displayName && store.displayName !== user?.name) await updateMyProfile({ name: store.displayName });
    flash('Settings saved.');
  };

  const buildAIContext = () => [
    `Store name: ${store.displayName || user?.name || ''}`,
    `Headline: ${store.headline || ''}`,
    `Subheadline: ${store.subheadline || ''}`,
    `Handle: ${store.handle || ''}`,
    `Current bio: ${store.bio || ''}`,
    `Current about: ${store.about || ''}`,
    `Contact email: ${store.contactEmail || ''}`,
    `Phone/WhatsApp: ${store.contactPhone || store.whatsapp || ''}`,
    `Website: ${store.socials?.website || store.website || ''}`,
    `Instagram: ${store.socials?.instagram || ''}`,
    `X: ${store.socials?.x || ''}`,
    `Facebook: ${store.socials?.facebook || ''}`,
    `LinkedIn: ${store.socials?.linkedin || ''}`,
    `YouTube: ${store.socials?.youtube || ''}`,
    `TikTok: ${store.socials?.tiktok || ''}`,
  ].join('\n');

  const runAI = async (prompt) => {
    const r = await rewriteText({ prompt, context: buildAIContext() });
    return (r && (r.text || r.data?.text) || '').trim();
  };

  const generateProfileWithAI = async (target) => {
    if (aiBusy) return;
    setAiMenuOpen(false);
    setAiBusy(target);
    setSaveError('');
    try {
      if (target === 'subheadline') {
        const text = await runAI('Write one short public-store subheadline (max 18 words). It should support the headline and make the offer clear. Return only the subheadline text.');
        if (!text) { flashError('AI returned an empty subheadline.'); return; }
        setStore((s) => ({ ...s, subheadline: text.replace(/^subheadline:\\s*/i, '').trim() }));
        flash('Subheadline drafted with AI. Review and save.');
      } else if (target === 'about') {
        const text = await runAI('Write a public store About section in 2-4 short sentences. Friendly, clear, trustworthy. Use the provided store details; do not invent fake credentials or contact details. Return only the about text.');
        if (!text) { flashError('AI returned an empty about section.'); return; }
        setStore((s) => ({ ...s, about: text.replace(/^about:\\s*/i, '').trim() }));
        flash('About drafted with AI. Review and save.');
      } else if (target === 'bio') {
        const text = await runAI('Write a public store biography in this exact structure with short sections and line breaks:\nAbout: (2-3 sentences)\nWhy buy from us: (3 bullet points)\nContact: (one short line inviting contact; do not invent fake details). Use the provided store details and social/contact info if present. Return only the bio text.');
        if (!text) { flashError('AI returned an empty bio.'); return; }
        setStore((s) => ({ ...s, bio: text }));
        flash('Biography drafted with AI. Review and save.');
      } else if (target === 'all') {
        const [subheadline, bio, about] = await Promise.all([
          runAI('Write one short public-store subheadline (max 18 words). It should support the headline and make the offer clear. Return only the subheadline text.'),
          runAI('Write a public store biography in this exact structure with short sections and line breaks:\nAbout: (2-3 sentences)\nWhy buy from us: (3 bullet points)\nContact: (one short line inviting contact; do not invent fake details). Use the provided store details and social/contact info if present. Return only the bio text.'),
          runAI('Write a public store About section in 2-4 short sentences. Friendly, clear, trustworthy. Use the provided store details; do not invent fake credentials or contact details. Return only the about text.'),
        ]);
        if (!subheadline && !bio && !about) { flashError('AI returned empty content.'); return; }
        setStore((s) => ({
          ...s,
          subheadline: (subheadline || s.subheadline).replace(/^subheadline:\\s*/i, '').trim(),
          bio: bio || s.bio,
          about: (about || s.about).replace(/^about:\\s*/i, '').trim(),
        }));
        flash('Profile fields drafted with AI. Review and save.');
      }
    } catch {
      flashError('Could not generate profile content with AI.');
    } finally {
      setAiBusy('');
    }
  };
  const handleSavePrefs = async () => {
    save(PREFS_KEY, prefs);
    const r = await updateMyPreferences(prefs);
    if (!r.ok) { flashError(r.error || 'Failed to save preferences.'); return; }
    flash('Preferences saved.');
  };
  const handleLogout = () => { logout(); navigate('/login', { replace: true }); };

  const updateBilling = (patch) => setBilling((b) => ({ ...b, ...patch }));
  const updatePayout = (patch) => setBilling((b) => ({ ...b, payout: { ...b.payout, ...patch } }));

  const syncBillingFromServer = async () => {
    const r = await getMyBilling();
    if (!r.ok) return false;
    const plan = r.plan || r.billing?.plan || {};
    const next = { ...billing, ...(r.billing || {}) };
    applyPlanState(next, plan);
    setBilling(saveBilling(next));
    return true;
  };

  const persistBilling = async (next, okMsg) => {
    const savedValue = saveBilling(next);
    setBilling(savedValue);
    const r = await updateMyBilling(savedValue);
    if (!r.ok) { flashError(r.error || 'Failed to save billing.'); return false; }
    if (okMsg) flash(okMsg);
    return true;
  };

  const handlePlanChange = async (tier) => {
    if (isUpdatingPlan) return;
    if (tier === 'paid') {
      setIsUpdatingPlan(true);
      try {
        const r = await initializePlanUpgrade();
        const authUrl = r.authorizationUrl || r.data?.authorizationUrl;
        if (!r.ok) {
          if (r.code === 'PLAN_ALREADY_ACTIVE') {
            await syncBillingFromServer();
            flashError('Your paid plan is already active.');
          } else {
            flashError(r.error || 'Could not start Paystack checkout for the plan upgrade.');
          }
          return;
        }
        if (!authUrl) {
          flashError('Paystack checkout did not return a payment link. Please try again.');
          return;
        }
        window.location.assign(authUrl);
        return;
      } finally {
        setIsUpdatingPlan(false);
      }
    }
    // Downgrade/cancel to free (no payment)
    setIsUpdatingPlan(true);
    try {
      const r = await updateMyPlan('free');
      if (!r.ok) { flashError(r.error || 'Failed to update plan.'); return; }
      const next = { ...billing, ...(r.billing || {}) };
      const plan = r.plan || r.billing?.plan || {};
      applyPlanState(next, plan);
      setBilling(saveBilling(next));
      setShowUpgradeConfirm(false);
      flash('Switched to Free plan. A 5% platform fee applies to future sales.');
    } finally {
      setIsUpdatingPlan(false);
    }
  };

  const handleStartTrial = async () => {
    if (isUpdatingPlan) return;
    setIsUpdatingPlan(true);
    try {
      const r = await startProTrial();
      if (!r.ok) {
        if (r.code === 'PLAN_ALREADY_ACTIVE') {
          await syncBillingFromServer();
          flashError('Your paid plan is already active.');
        } else if (r.code === 'TRIAL_ALREADY_USED') {
          await syncBillingFromServer();
          flashError('This Pro trial has already been used. You can upgrade to the Paid plan.');
        } else {
          flashError(r.error || 'Could not start your Pro trial.');
        }
        return;
      }
      const plan = r.plan || r.billing?.plan || {};
      const next = { ...billing, ...(r.billing || {}) };
      applyPlanState(next, plan);
      setBilling(saveBilling(next));
      setShowUpgradeConfirm(false);
      flash('14-day Pro trial started. The 0% platform fee applies during the trial.');
    } finally {
      setIsUpdatingPlan(false);
    }
  };

  const handleSaveBilling = async () => {
    const next = { ...billing, billingEmail: billing.billingEmail.trim(), legalName: billing.legalName.trim(), paymentPhone: billing.paymentPhone.trim() };
    const { errors, valid } = validateBilling(next);
    setBillingErrors(errors);
    if (!valid) { flashError('Fix the highlighted billing fields before saving.'); return; }
    setIsSavingBilling(true);
    await persistBilling({ ...next, payout: { ...next.payout, lastSyncedAt: next.payout.lastSyncedAt || '' } }, 'Billing details saved.');
    setIsSavingBilling(false);
  };

  const ensureBillingValidForConnect = () => {
    const next = { ...billing, billingEmail: billing.billingEmail.trim(), legalName: billing.legalName.trim(), paymentPhone: billing.paymentPhone.trim() };
    const { errors, valid } = validateBilling(next);
    setBillingErrors(errors);
    if (!valid) { flashError('Complete billing details before connecting payouts.'); setTab('billing'); return false; }
    setBilling(next);
    return true;
  };

  const handleConnectPayout = async () => {
    if (!ensureBillingValidForConnect() || isConnecting) return;
    setIsConnecting(true);
    await persistBilling({ ...billing, payout: { ...billing.payout, status: 'pending', provider: 'paystack', lastSyncedAt: new Date().toISOString() } }, 'Payout setup started. Finish verification to activate payouts.');
    setIsConnecting(false);
  };

  const handleRetryConnection = async () => {
    if (!ensureBillingValidForConnect() || isConnecting) return;
    setIsConnecting(true);
    await persistBilling({ ...billing, payout: { ...billing.payout, status: 'connected', provider: 'paystack', lastSyncedAt: new Date().toISOString(), accountLabel: billing.payout?.accountLabel || '', accountId: billing.payout?.accountId || '', nextPayoutDate: billing.payout?.nextPayoutDate || '' } }, 'Payout connection verified.');
    setIsConnecting(false);
  };

  const handleDisconnect = async () => {
    const p = billing.payout || {};
    if (Number(p.pendingPayoutAmount || 0) > 0) { flashError('Cannot disconnect while a payout is pending.'); return; }
    await persistBilling({ ...billing, payout: { ...p, status: 'disconnected', accountId: '', accountLabel: '', nextPayoutDate: '', lastSyncedAt: new Date().toISOString() } }, 'Payout account disconnected.');
    setShowDisconnectConfirm(false);
  };

  const handleScheduleChange = async (schedule) => {
    await persistBilling({ ...billing, payout: { ...billing.payout, schedule, lastSyncedAt: new Date().toISOString() } }, 'Payout schedule updated.');
  };

  const payoutReady = isPayoutReady(billing);
  const payoutMeta = payoutStatusMeta(billing.payout?.status);
  const planTier = getEffectivePlanTier(billing);
  const planTrial = isTrialPlan(billing);
  const planBadge = planTrial
    ? `Trial${billing.trialEndsAt ? ` · ends ${new Date(billing.trialEndsAt).toLocaleDateString()}` : ''}`
    : planTier === 'paid' ? 'Paid · Active' : 'Free plan';
  const planTitle = planTrial ? 'Pro Coach · Trial' : planTier === 'paid' ? 'Pro Coach · Active' : 'Free';
  const planPrice = planTrial ? 'GHS0' : planTier === 'paid' ? 'GHS19' : 'GHS0';
  const planPriceSuffix = planTrial ? '/ trial (14 days)' : planTier === 'paid' ? 'one-time' : '/ month';
  const planDescription = planTrial
    ? '0% platform fee during the trial. GHS19 one-time after the trial ends.'
    : planTier === 'paid'
      ? 'No 5% platform transaction fee on subsequent successful sales. One-time activation; no auto-renewal in the current build.'
      : 'A 5% platform transaction fee is deducted from every successful payment.';
  const fromSales = searchParams.get('from') === 'sales';

const currentTab = TABS.find((t) => t.key === tab) || TABS[0];
  const publicStoreUrl = store.handle ? `${window.location.origin}/store/${store.handle}` : '';
  const publicStoreLabel = publicStoreUrl ? publicStoreUrl.replace(/^https?:\/\//, '') : '';

  return (
    <DashboardLayout>
      <div className="flex-1 flex flex-col min-w-0 bg-surface-container-low/40">
        <header className="border-b border-outline-variant/60 bg-surface/85 backdrop-blur-md px-4 sm:px-6 lg:px-gutter-xl py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-2 font-body text-body-sm text-on-surface-variant">
              <span>Workspace</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-on-surface">Settings</span>
            </div>
            <h1 className="font-headline text-headline-md text-on-surface">Settings</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {saved ? <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint text-on-primary-tint px-3 py-1.5 font-label text-label-sm"><Check className="h-3.5 w-3.5" aria-hidden="true" />{saved}</span> : null}
            {saveError ? <span className="inline-flex items-center gap-1.5 rounded-full bg-coral-tint text-on-coral-tint px-3 py-1.5 font-label text-label-sm"><AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />{saveError}</span> : null}
            <a href={publicStoreUrl || '#'} target="_blank" rel="noreferrer" aria-disabled={!publicStoreUrl} onClick={(e) => { if (!publicStoreUrl) e.preventDefault(); }} className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              View store
            </a>
          </div>
        </header>

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:p-gutter-xl max-w-7xl w-full mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-gutter-lg">
            <aside className="lg:col-span-3 flex flex-col gap-gutter-md">
              <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary-container text-on-primary inline-flex items-center justify-center font-headline text-title-md shrink-0">{initials}</div>
                <div className="min-w-0">
                  <p className="font-title text-title-md text-on-surface truncate">{store.displayName || user?.fullName || 'Your name'}</p>
                  <p className="font-body text-body-sm text-on-surface-variant truncate">{user?.email || 'you@example.com'}</p>
                </div>
              </div>

              <nav className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-2 flex flex-col gap-1" aria-label="Settings sections">
                {TABS.map((t) => {
                  const Icon = t.icon;
                  const active = tab === t.key;
                  return (
                    <button key={t.key} type="button" onClick={() => setTab(t.key)} className={`flex items-center gap-3 rounded-lg px-3.5 py-3 font-label text-label-lg text-left transition-colors ${active ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'}`}>
                      <Icon className={`h-4 w-4 ${active ? 'text-on-primary' : ''}`} aria-hidden="true" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="rounded-xl border border-primary/15 bg-gradient-to-br from-primary-tint/60 to-surface-container-lowest p-5 flex flex-col gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary inline-flex items-center justify-center"><Sparkles className="h-4 w-4" aria-hidden="true" /></div>
                <div>
                  <p className="font-title text-title-md text-on-surface">Your store is live</p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-1">A complete profile builds trust and converts more visitors.</p>
                </div>
                <Link to="/dashboard/store-editor" className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline">Open store editor <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
              </div>
            </aside>

            <section className="lg:col-span-9 flex flex-col gap-gutter-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary-tint text-primary inline-flex items-center justify-center"><currentTab.icon className="h-5 w-5" aria-hidden="true" /></div>
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">{currentTab.label}</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">{tab === 'profile' ? 'Manage your personal details and public identity.' : tab === 'store' ? 'Control how your storefront looks and reads.' : tab === 'billing' ? 'Manage payouts, plan, and invoices.' : tab === 'notifications' ? 'Choose what updates you receive.' : 'Protect your account and sessions.'}</p>
                </div>
              </div>
              {tab === 'profile' && (
                <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-outline-variant/60 flex flex-col sm:flex-row sm:items-center gap-5">
<div className="shrink-0">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={store.displayName || user?.fullName || 'Profile'} className="w-20 h-20 rounded-2xl object-cover ring-1 ring-black/[0.06] shadow-sm" />
                    ) : (
                      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-primary-container text-on-primary inline-flex items-center justify-center font-headline text-headline-md shrink-0">{initials}</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-title text-title-lg text-on-surface">{store.displayName || 'Your profile'}</p>
                    <p className="font-body text-body-sm text-on-surface-variant mt-0.5">This appears on your public store and receipts.</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <label className={`inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1.5 font-label text-label-sm text-on-surface cursor-pointer hover:bg-surface-container-low transition-colors ${avatarBusy ? 'opacity-60 pointer-events-none' : ''}`}>
                        {avatarBusy ? 'Uploading...' : 'Upload photo'}
                        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={avatarBusy} className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; handleAvatarUpload(f); }} />
                      </label>
                      {avatarError ? <span className="font-body text-[12px] text-error">{avatarError}</span> : null}
                      <span className="inline-flex items-center rounded-full bg-primary-tint px-3 py-1 font-label text-label-sm text-on-primary-tint">Creator account</span>
                    </div>
                  </div>
                  </div>
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                    <Field label="Display name" hint="Shown on your store header and checkout.">
                      <Input value={store.displayName} onChange={(e) => setStore({ ...store, displayName: e.target.value })} placeholder="Your name" />
                    </Field>
                    <Field label="Email address" hint="Used for login and order notifications.">
                      <Input value={user?.email || ''} readOnly className="bg-surface-container-low text-on-surface-variant cursor-not-allowed" />
                    </Field>
                    <div className="md:col-span-2">
                      <Field label="Headline" hint="A short line under your name.">
                        <Input value={store.headline || ''} onChange={(e) => setStore({ ...store, headline: e.target.value })} placeholder="What you help people achieve" />
                      </Field>
                    </div>
                    <div className="md:col-span-2">
                      <Field label="Subheadline" hint="Optional supporting line shown under the headline.">
                        <Input value={store.subheadline || ''} onChange={(e) => setStore({ ...store, subheadline: e.target.value })} placeholder="Small-batch, ethically sourced skincare for simple daily routines." />
                      </Field>
                    </div>
                    <div className="md:col-span-2">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <span className="font-label text-label-md text-on-surface">Biography</span>
                          <p className="font-body text-label-sm text-on-surface-variant mt-1">Use the editor for bullets, bold text, and links. This appears on your public store.</p>
                        </div>
                        <div className="relative shrink-0">
                          <button type="button" onClick={() => setAiMenuOpen((v) => !v)} disabled={!!aiBusy} className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary-tint/50 px-4 py-2 font-label text-label-sm text-on-primary-tint hover:bg-primary-tint transition-colors disabled:opacity-60">
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                            {aiBusy ? 'Generating...' : 'Generate with AI'}
                          </button>
                          {aiMenuOpen && !aiBusy ? (
                            <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-outline-variant bg-surface-container-lowest shadow-lg p-1.5 z-20">
                              <p className="px-3 py-2 font-label text-label-sm text-on-surface-variant">What should AI generate?</p>
                              <button type="button" onClick={() => generateProfileWithAI('subheadline')} className="w-full text-left rounded-lg px-3 py-2 font-body text-body-sm text-on-surface hover:bg-surface-container-low">Subheadline</button>
                              <button type="button" onClick={() => generateProfileWithAI('bio')} className="w-full text-left rounded-lg px-3 py-2 font-body text-body-sm text-on-surface hover:bg-surface-container-low">Biography</button>
                              <button type="button" onClick={() => generateProfileWithAI('about')} className="w-full text-left rounded-lg px-3 py-2 font-body text-body-sm text-on-surface hover:bg-surface-container-low">About</button>
                              <div className="my-1 border-t border-outline-variant/60" />
                              <button type="button" onClick={() => generateProfileWithAI('all')} className="w-full text-left rounded-lg px-3 py-2 font-body text-body-sm text-primary hover:bg-primary-tint/40">Generate all</button>
                            </div>
                          ) : null}
                        </div>
                      </div>
                      <RichTextEditor
                        value={store.bio || ''}
                        onChange={(html) => setStore({ ...store, bio: html })}
                        placeholder={"About: I make calming essentials for busy schedules.\n\nWhy buy from us:\n- Small-batch quality\n- Ethical ingredients\n- Minimalist packaging"}
                        minHeight={220}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Field label="About" hint="Optional longer about section (plain text).">
                        <textarea value={store.about || ''} onChange={(e) => setStore({ ...store, about: e.target.value })} rows={4} placeholder="More about your story, values, or what customers can expect." className="w-full rounded-md border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 font-body text-body-sm text-on-surface outline-none transition-colors focus:border-primary resize-y" />
                      </Field>
                    </div>
                    <div className="md:col-span-2 rounded-xl border border-outline-variant/60 bg-surface-container-low/30 p-4">
                      <p className="font-title text-title-sm text-on-surface">Bio preview</p>
                      <div
                        className="mt-3 font-body text-body-sm text-on-surface-variant leading-7 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_a]:text-primary [&_a]:underline [&_strong]:font-semibold"
                        dangerouslySetInnerHTML={{ __html: store.bio?.trim() ? store.bio : 'Your bio preview will appear here.' }}
                      />
                    </div>
                  </div>
                  <div className="px-6 py-4 bg-surface-container-low/40 border-t border-outline-variant/60 flex items-center justify-end gap-3">
                    <button type="button" onClick={handleSaveStore} className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-primary-container transition-colors">Save changes</button>
                  </div>
                </div>
              )}

              {tab === 'store' && (
                <div className="flex flex-col gap-gutter-lg">
                  <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm overflow-hidden">
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                      <Field label="Store handle" hint="Your public store URL.">
                        <div className="flex rounded-md border border-outline-variant bg-surface-container-lowest overflow-hidden focus-within:border-primary">
                          <span className="inline-flex items-center px-3 bg-surface-container-low border-r border-outline-variant font-body text-body-sm text-on-surface-variant">kofiLartey.com/</span>
                          <input value={store.handle} onChange={(e) => setStore({ ...store, handle: e.target.value.replace(/[^a-z0-9-]/gi, '').toLowerCase() })} className="flex-1 min-w-0 px-3.5 py-2.5 font-body text-body-sm text-on-surface outline-none bg-transparent" placeholder="kofi" />
                        </div>
                      </Field>
                      <Field label="Website / store link">
                        <div className="relative">
                          <Globe className="h-4 w-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                          <Input value={store.socials?.website || store.website || ''} onChange={(e) => setStore({ ...store, website: e.target.value, socials: { ...(store.socials || {}), website: e.target.value } })} className="pl-10" placeholder="https://..." />
                        </div>
                      </Field>

                      <div className="md:col-span-2 pt-2 border-t border-outline-variant/50">
                        <p className="font-title text-title-md text-on-surface">Contact & social links</p>
                        <p className="font-body text-body-sm text-on-surface-variant mt-1">Shown on your public store so buyers can reach you.</p>
                      </div>

                      <Field label="Contact email"><Input value={store.contactEmail || ''} onChange={(e) => setStore({ ...store, contactEmail: e.target.value })} placeholder="you@example.com" /></Field>
                      <Field label="Phone / WhatsApp"><Input value={store.contactPhone || ''} onChange={(e) => setStore({ ...store, contactPhone: e.target.value })} placeholder="+233..." /></Field>
                      <Field label="WhatsApp link or number"><Input value={store.whatsapp || ''} onChange={(e) => setStore({ ...store, whatsapp: e.target.value })} placeholder="https://wa.me/..." /></Field>
                      <Field label="Instagram"><Input value={store.socials?.instagram || ''} onChange={(e) => setStore({ ...store, socials: { ...(store.socials || {}), instagram: e.target.value } })} placeholder="https://instagram.com/yourhandle" /></Field>
                      <Field label="X (Twitter)"><Input value={store.socials?.x || ''} onChange={(e) => setStore({ ...store, socials: { ...(store.socials || {}), x: e.target.value } })} placeholder="https://x.com/yourhandle" /></Field>
                      <Field label="Facebook"><Input value={store.socials?.facebook || ''} onChange={(e) => setStore({ ...store, socials: { ...(store.socials || {}), facebook: e.target.value } })} placeholder="https://facebook.com/yourpage" /></Field>
                      <Field label="LinkedIn"><Input value={store.socials?.linkedin || ''} onChange={(e) => setStore({ ...store, socials: { ...(store.socials || {}), linkedin: e.target.value } })} placeholder="https://linkedin.com/in/..." /></Field>
                      <Field label="YouTube"><Input value={store.socials?.youtube || ''} onChange={(e) => setStore({ ...store, socials: { ...(store.socials || {}), youtube: e.target.value } })} placeholder="https://youtube.com/@..." /></Field>
                      <Field label="TikTok"><Input value={store.socials?.tiktok || ''} onChange={(e) => setStore({ ...store, socials: { ...(store.socials || {}), tiktok: e.target.value } })} placeholder="https://tiktok.com/@..." /></Field>

                      <div className="md:col-span-2">
                        <Field label="Brand accent" hint="Pick a color or gradient. Click Save store settings to apply it to your public store.">
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                            {ACCENT_OPTIONS.map((c) => {
                              const active = (store.accent || 'Violet') === c.key;
                              return (
                                <button key={c.key} type="button" onClick={() => setStore({ ...store, accent: c.key })} className={`group flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition-all ${active ? 'border-primary bg-primary-tint/30 ring-1 ring-primary/30' : 'border-outline-variant bg-surface-container-lowest hover:border-primary/25 hover:bg-surface-container-low'}`}>
                                  <span className={`w-8 h-8 rounded-full shrink-0 ${c.swatch} ring-1 ring-black/10`} aria-hidden="true" />
                                  <span className="min-w-0">
                                    <span className={`block font-label text-label-md ${active ? 'text-on-surface' : 'text-on-surface-variant group-hover:text-on-surface'}`}>{c.label}</span>
                                    {active ? <span className="block font-body text-[11px] text-primary">Selected</span> : null}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                          <div className="mt-4 rounded-xl border border-outline-variant/60 bg-surface-container-low/30 p-4">
                            <p className="font-label text-label-sm text-on-surface-variant mb-2">Preview</p>
                            <div className="flex flex-wrap items-center gap-3">
                              <span className={`inline-flex items-center rounded-full px-4 py-2 font-label text-label-md ${getAccentStyle(store.accent || 'Violet').btn}`}>Shop now</span>
                              <span className={`inline-flex items-center rounded-full border px-3 py-1.5 font-label text-label-sm ${getAccentStyle(store.accent || 'Violet').badge}`}>Brand accent</span>
                              <span className={`w-10 h-10 rounded-xl inline-flex items-center justify-center ${getAccentStyle(store.accent || 'Violet').icon}`}><span className="w-2.5 h-2.5 rounded-full bg-current" /></span>
                            </div>
                          </div>
                        </Field>
                      </div>
                    </div>
                    <div className="px-6 py-4 bg-surface-container-low/40 border-t border-outline-variant/60 flex items-center justify-between gap-3">
                      <p className="font-body text-body-sm text-on-surface-variant">Changes are saved locally.</p>
                      <button type="button" onClick={handleSaveStore} className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-primary-container transition-colors">Save store settings</button>
                    </div>
                  </div>

                  <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-coral-tint text-primary inline-flex items-center justify-center shrink-0"><Palette className="h-5 w-5" aria-hidden="true" /></div>
                      <div>
                        <p className="font-title text-title-md text-on-surface">Store editor</p>
                        <p className="font-body text-body-sm text-on-surface-variant mt-0.5">Edit your hero, products, links, and layout in the visual editor.</p>
                      </div>
                    </div>
                    <Link to="/dashboard/store-editor" className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">Open editor <ChevronRight className="h-4 w-4" aria-hidden="true" /></Link>
                  </div>
                </div>
              )}

              {tab === 'billing' && (
                <div className="flex flex-col gap-gutter-lg">
                  {fromSales ? (
                    <div className="rounded-xl border border-primary/15 bg-primary-tint/30 px-4 py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Landmark className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                        <p className="font-body text-body-sm text-on-surface"><span className="font-title">Sales payout setup.</span> Configure billing and payout details used by your Sales page.</p>
                      </div>
                      <Link to="/dashboard/sales/orders" className="font-label text-label-sm text-primary hover:underline shrink-0">Back to Sales</Link>
                    </div>
                  ) : null}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                    <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-6 flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Current plan</p>
                          <p className="font-headline text-headline-sm text-on-surface mt-1">{planTitle}</p>
                          <p className="font-body text-body-sm text-on-surface-variant mt-1">{planDescription}</p>
                        </div>
                        <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center rounded-full px-3 py-1 font-label text-label-sm ${planTier === 'paid' ? 'bg-primary-tint text-on-primary-tint' : 'bg-surface-container text-on-surface-variant'}`}>{planBadge}</span>
                        <button type="button" title="Refresh plan status" onClick={async () => { const ok = await syncBillingFromServer(); if (ok) flash('Plan status refreshed.'); else flashError('Could not refresh plan status.'); }} className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest p-2 text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface" aria-label="Refresh plan status">
                          <RefreshCw className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      </div>
                      <div className="flex items-baseline gap-1"><span className="font-headline text-headline-lg text-on-surface">{planPrice}</span><span className="font-body text-body-sm text-on-surface-variant">{planPriceSuffix}</span></div>
                      {planTrial && billing.trialEndsAt ? (
                        <p className="font-body text-label-sm text-on-surface-variant">Trial ends {new Date(billing.trialEndsAt).toLocaleDateString()}</p>
                      ) : null}
                      {!planTrial && planTier === 'paid' && billing.planActivatedAt ? (
                        <p className="font-body text-label-sm text-on-surface-variant">Activated {new Date(billing.planActivatedAt).toLocaleDateString()}</p>
                      ) : null}
                      <ul className="flex flex-col gap-2">
                        {(planTier === 'paid'
                          ? ['Everything in Free', '0% platform fee during trial or on paid plans', 'Priority billing support (manual)']
                          : ['Public store page', 'Digital products & bookings', 'Order tracking', '5% platform fee on successful payments']
                        ).map((f) => (
                          <li key={f} className="flex items-center gap-2 font-body text-body-sm text-on-surface-variant"><Check className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />{f}</li>
                        ))}
                      </ul>
                      <div className="pt-2 border-t border-outline-variant/50 flex flex-col gap-3">
                        {planTier === 'free' ? (
                          <>
                            <p className="font-body text-body-sm text-on-surface-variant">Try Pro for 14 days with 0% platform fee. No payment is taken to start the trial. After the trial, the Free 5% fee applies unless you upgrade. Existing orders keep the fee that was applied at purchase time.</p>
                            {planVerifyState === 'verifying' ? <p className="font-body text-body-sm text-primary">Confirming your Paystack payment...</p> : null}
                            {planVerifyState === 'failed' ? <p className="font-body text-body-sm text-error">Payment was not confirmed. You can try again.</p> : null}
                            {!showUpgradeConfirm ? (
                              <div className="flex flex-col gap-2">
                                <button type="button" onClick={handleStartTrial} disabled={isUpdatingPlan} className="inline-flex w-fit items-center gap-2 rounded-full bg-primary text-on-primary px-4 py-2.5 font-label text-label-md hover:bg-primary-container transition-colors disabled:opacity-60">
                                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                                  {isUpdatingPlan ? 'Starting trial...' : 'Start 14-day Pro trial'}
                                </button>
                                <button type="button" onClick={() => setShowUpgradeConfirm(true)} className="inline-flex w-fit items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
                                  Upgrade to Paid with Paystack
                                </button>
                              </div>
                            ) : (
                              <div className="rounded-md border border-primary/20 bg-primary-tint/20 p-4 flex flex-col gap-3">
                                <div>
                                  <p className="font-title text-title-md text-on-surface">Pay for Paid plan</p>
                                  <p className="font-body text-body-sm text-on-surface-variant mt-1">You'll be redirected to Paystack to complete payment. After successful payment, your plan activates and the 5% platform transaction fee is removed for subsequent sales. Past order fees remain unchanged.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button type="button" onClick={() => handlePlanChange('paid')} disabled={isUpdatingPlan} className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-4 py-2 font-label text-label-sm hover:bg-primary-container disabled:opacity-60">{isUpdatingPlan ? 'Redirecting to Paystack...' : 'Continue to payment'}</button>
                                  <button type="button" onClick={() => setShowUpgradeConfirm(false)} className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">Cancel</button>
                                </div>
                              </div>
                            )}
                          </>
                        ) : planTrial ? (
                          <>
                            <div className="rounded-md border border-primary/15 bg-primary-tint/20 px-4 py-3 flex flex-col gap-1">
                              <p className="font-title text-title-sm text-on-surface">Pro trial active</p>
                              <p className="font-body text-body-sm text-on-surface-variant">The 0% platform fee applies until {billing.trialEndsAt ? new Date(billing.trialEndsAt).toLocaleDateString() : 'the trial end date'}. After the trial ends, the Free 5% fee applies unless you upgrade.</p>
                            </div>
                            <button type="button" onClick={() => handlePlanChange('free')} disabled={isUpdatingPlan} className="inline-flex w-fit items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors disabled:opacity-60">{isUpdatingPlan ? 'Updating...' : 'Switch to Free / end trial'}</button>
                            <p className="font-body text-label-sm text-on-surface-variant">No auto-renewing subscription is active yet. Upgrade when you’re ready.</p>
                          </>
                        ) : (
                          <>
                            <div className="rounded-md border border-primary/15 bg-primary-tint/20 px-4 py-3 flex flex-col gap-1">
                              <p className="font-title text-title-sm text-on-surface">Paid plan active</p>
                              <p className="font-body text-body-sm text-on-surface-variant">The 5% platform transaction fee is removed for subsequent sales.</p>
                              {billing.planLastPaymentReference ? <p className="font-body text-label-sm text-on-surface-variant">Reference: {billing.planLastPaymentReference}</p> : null}
                            </div>
                            <button type="button" onClick={() => handlePlanChange('free')} disabled={isUpdatingPlan} className="inline-flex w-fit items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors disabled:opacity-60">{isUpdatingPlan ? 'Updating...' : 'Switch to Free'}</button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-6 flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-label text-label-sm text-on-surface-variant uppercase tracking-wide">Payouts</p>
                          <p className="font-title text-title-lg text-on-surface mt-1">Paystack payout account</p>
                          <p className="font-body text-body-sm text-on-surface-variant mt-1">Payout destination and schedule are used by Sales and order payouts.</p>
                        </div>
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-label-sm ${payoutMeta.tone}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${payoutMeta.dot}`} aria-hidden="true" />
                          {payoutMeta.label}
                        </span>
                      </div>

                      <div className="rounded-md bg-surface-container-low border border-outline-variant/60 p-4 flex flex-col gap-2.5">
                        <div className="flex justify-between gap-4 font-body text-body-sm"><span className="text-on-surface-variant">Destination</span><span className="font-title text-on-surface text-right">{billing.payout.accountLabel || 'No payout account connected'}</span></div>
                        <div className="flex justify-between gap-4 font-body text-body-sm"><span className="text-on-surface-variant">Schedule</span><span className="font-title text-on-surface">{scheduleLabel(billing.payout.schedule)}</span></div>
                        <div className="flex justify-between gap-4 font-body text-body-sm"><span className="text-on-surface-variant">Next payout</span><span className="font-title text-on-surface tabular-nums">{payoutReady ? nextPayoutLabel(billing) : '-'}</span></div>
                        <div className="flex justify-between gap-4 font-body text-body-sm"><span className="text-on-surface-variant">Estimated amount</span><span className="font-title text-on-surface tabular-nums">{payoutReady ? formatMoney(2712.4, billing.currency) : '-'}</span></div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {(!payoutReady && billing.payout.status !== 'pending' && billing.payout.status !== 'action_required') ? (
                          <button type="button" onClick={handleConnectPayout} disabled={isConnecting} className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-4 py-2.5 font-label text-label-md hover:bg-primary-container transition-colors disabled:opacity-60">
                            <CreditCard className="h-4 w-4" aria-hidden="true" />
                            {isConnecting ? 'Connecting...' : 'Connect payout account'}
                          </button>
                        ) : null}
                        {(billing.payout.status === 'pending' || billing.payout.status === 'action_required') ? (
                          <button type="button" onClick={handleRetryConnection} disabled={isConnecting} className="inline-flex items-center gap-2 rounded-full bg-primary text-on-primary px-4 py-2.5 font-label text-label-md hover:bg-primary-container transition-colors disabled:opacity-60">
                            <RefreshCw className={`h-4 w-4 ${isConnecting ? 'animate-spin' : ''}`} aria-hidden="true" />
                            {isConnecting ? 'Checking...' : billing.payout.status === 'action_required' ? 'Continue setup' : 'Retry connection'}
                          </button>
                        ) : null}
                        {payoutReady ? (
                          <button type="button" onClick={() => flash('Payout details are managed by Paystack.')} className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            Edit payout details
                          </button>
                        ) : null}
                        {(payoutReady || billing.payout.status === 'disconnected') ? (
                          <button type="button" onClick={() => setShowDisconnectConfirm((v) => !v)} className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">
                            <Unplug className="h-4 w-4" aria-hidden="true" />
                            {payoutReady ? 'Disconnect' : 'Disconnected'}
                          </button>
                        ) : null}
                      </div>

                      {showDisconnectConfirm ? (
                        <div className="rounded-md border border-error/20 bg-error-container/20 p-4 flex flex-col gap-3">
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle className="h-4 w-4 text-error mt-0.5 shrink-0" aria-hidden="true" />
                            <div>
                              <p className="font-title text-title-md text-on-surface">Disconnect payout account?</p>
                              <p className="font-body text-body-sm text-on-surface-variant mt-0.5">Sales payouts will be paused until a payout account is connected again. You can't disconnect while payouts are pending.</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={handleDisconnect} className="inline-flex items-center justify-center rounded-full bg-error text-on-error px-4 py-2 font-label text-label-sm hover:opacity-90">Confirm disconnect</button>
                            <button type="button" onClick={() => setShowDisconnectConfirm(false)} className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 font-label text-label-sm text-on-surface hover:bg-surface-container-low">Cancel</button>
                          </div>
                        </div>
                      ) : null}

                      <Link to="/dashboard/sales/orders" className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:underline w-fit">View sales & payouts <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" /></Link>
                    </div>
                  </div>

                  <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-outline-variant/60">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-title text-title-lg text-on-surface">Billing details</p>
                          <p className="font-body text-body-sm text-on-surface-variant mt-1">Used for receipts, invoices, and payout compliance.</p>
                        </div>
                        {payoutReady ? <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint/70 text-on-primary-tint px-3 py-1 font-label text-label-sm"><BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />Used by Sales</span> : null}
                      </div>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                      <Field label="Billing email" hint="Invoices and receipts will be sent here.">
                        <Input value={billing.billingEmail} onChange={(e) => { updateBilling({ billingEmail: e.target.value }); setBillingErrors((p) => ({ ...p, billingEmail: undefined })); }} placeholder="billing@example.com" />
                        <FieldError message={billingErrors.billingEmail} />
                      </Field>
                      <Field label="Legal name" hint="Individual or business name for payouts.">
                        <Input value={billing.legalName} onChange={(e) => { updateBilling({ legalName: e.target.value }); setBillingErrors((p) => ({ ...p, legalName: undefined })); }} placeholder="Your legal name" />
                        <FieldError message={billingErrors.legalName} />
                      </Field>
                      <Field label="Business type">
                        <Select value={billing.businessType} onChange={(e) => updateBilling({ businessType: e.target.value })}>
                          <option value="individual">Individual</option>
                          <option value="business">Business</option>
                        </Select>
                        <FieldError message={billingErrors.businessType} />
                      </Field>
                      <Field label="Country">
                        <Select value={billing.country} onChange={(e) => { updateBilling({ country: e.target.value }); setBillingErrors((p) => ({ ...p, country: undefined })); }}>
                          {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
                        </Select>
                        <FieldError message={billingErrors.country} />
                      </Field>
                      <Field label="Currency" hint={payoutReady ? 'Currency is locked while a payout account is connected.' : 'Used for sales and payout amounts.'}>
                        <Select value={billing.currency} disabled={payoutReady} onChange={(e) => { updateBilling({ currency: e.target.value }); setBillingErrors((p) => ({ ...p, currency: undefined })); }} className={payoutReady ? 'bg-surface-container-low text-on-surface-variant cursor-not-allowed' : ''}>
                          {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </Select>
                        <FieldError message={billingErrors.currency} />
                      </Field>
                      <Field label="Tax ID (optional)" hint="Optional. Add if required for your country/business type.">
                        <Input value={billing.taxId} onChange={(e) => { updateBilling({ taxId: e.target.value }); setBillingErrors((p) => ({ ...p, taxId: undefined })); }} placeholder="Tax / VAT ID" />
                        <FieldError message={billingErrors.taxId} />
                      </Field>
                      <Field label="Address line (optional)">
                        <Input value={billing.addressLine1} onChange={(e) => updateBilling({ addressLine1: e.target.value })} placeholder="Street address" />
                      </Field>
                      <div className="grid grid-cols-2 gap-4">
                        <Field label="City (optional)">
                          <Input value={billing.city} onChange={(e) => updateBilling({ city: e.target.value })} placeholder="City" />
                        </Field>
                        <Field label="Postal code (optional)">
                          <Input value={billing.postalCode} onChange={(e) => updateBilling({ postalCode: e.target.value })} placeholder="Postal code" />
                        </Field>
                        <Field label="Payment phone number" hint="Mobile money number used to receive payouts (e.g. 024 123 4567).">
                          <Input value={billing.paymentPhone} onChange={(e) => { updateBilling({ paymentPhone: e.target.value }); setBillingErrors((p) => ({ ...p, paymentPhone: undefined })); }} placeholder="024 123 4567" />
                          <FieldError message={billingErrors.paymentPhone} />
                        </Field>
                      </div>
                    </div>
                    <div className="px-6 py-4 bg-surface-container-low/40 border-t border-outline-variant/60 flex items-center justify-between gap-3">
                      <p className="font-body text-body-sm text-on-surface-variant">Changes are saved locally.</p>
                      <button type="button" onClick={handleSaveBilling} disabled={isSavingBilling} className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-primary-container transition-colors disabled:opacity-60">{isSavingBilling ? 'Saving...' : 'Save billing details'}</button>
                    </div>
                  </div>

                  <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-6 flex flex-col gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-title text-title-md text-on-surface">Payout schedule</p>
                        <p className="font-body text-body-sm text-on-surface-variant mt-0.5">Choose how often eligible sales are paid out.</p>
                      </div>
                      {!payoutReady ? <span className="font-body text-label-sm text-on-surface-variant">Connect payout account to activate.</span> : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {['daily', 'weekly', 'manual'].map((s) => (
                        <button key={s} type="button" disabled={!payoutReady} onClick={() => handleScheduleChange(s)} className={`rounded-full px-4 py-2 font-label text-label-md border transition-colors ${billing.payout.schedule === s ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:text-on-surface'} disabled:opacity-50 disabled:cursor-not-allowed`}>
                          {scheduleLabel(s)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-surface-container text-on-surface inline-flex items-center justify-center shrink-0"><Mail className="h-5 w-5" aria-hidden="true" /></div>
                      <div>
                        <p className="font-title text-title-md text-on-surface">Billing email</p>
                        <p className="font-body text-body-sm text-on-surface-variant mt-0.5">Invoices and receipts go to <span className="text-on-surface">{billing.billingEmail || user?.email || 'your email'}</span>.</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => { setTab('billing'); window.requestAnimationFrame(() => document.querySelector('input[placeholder="billing@example.com"]')?.focus()); }} className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">Edit billing email <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
                  </div>
                </div>
              )}
              {tab === 'notifications' && (
                <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm overflow-hidden">
                  <div className="p-6 flex flex-col gap-3">
                    <Toggle checked={prefs.orderEmails} onChange={(v) => setPrefs({ ...prefs, orderEmails: v })} label="Order notifications" description="Get an email when someone buys from your store." />
                    <Toggle checked={prefs.bookingEmails} onChange={(v) => setPrefs({ ...prefs, bookingEmails: v })} label="Booking notifications" description="Get notified when a new coaching session is booked." />
                    <Toggle checked={prefs.bookingReminders} onChange={(v) => setPrefs({ ...prefs, bookingReminders: v })} label="Booking reminders" description="Receive reminders for your upcoming bookings." />
                    <Toggle checked={prefs.weeklyDigest} onChange={(v) => setPrefs({ ...prefs, weeklyDigest: v })} label="Weekly performance digest" description="A weekly summary of views, sales, and audience growth." />
                    <Toggle checked={prefs.marketingTips} onChange={(v) => setPrefs({ ...prefs, marketingTips: v })} label="Growth tips" description="Occasional tips to help you sell more with your store." />
                    <Toggle checked={prefs.productUpdates} onChange={(v) => setPrefs({ ...prefs, productUpdates: v })} label="Product updates" description="New features and improvements to kofiLartey." />
                    <p className="font-body text-label-sm text-on-surface-variant">Order and booking emails control updates about your store. Confirmations and reminders for purchases you make are separate and required to complete your transaction.</p>
                  </div>
                  <div className="px-6 py-4 bg-surface-container-low/40 border-t border-outline-variant/60 flex items-center justify-end gap-3">
                    <button type="button" onClick={handleSavePrefs} className="inline-flex items-center justify-center rounded-full bg-primary text-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-primary-container transition-colors">Save preferences</button>
                  </div>
                </div>
              )}

              {tab === 'security' && (
                <div className="flex flex-col gap-gutter-lg">
                  <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-surface-container text-on-surface inline-flex items-center justify-center shrink-0"><Lock className="h-5 w-5" aria-hidden="true" /></div>
                      <div>
                        <p className="font-title text-title-md text-on-surface">Password</p>
                        <p className="font-body text-body-sm text-on-surface-variant mt-0.5">Use a strong password to keep your account secure.</p>
                      </div>
                    </div>
                    <Link to="/forgot-password" className="inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2.5 font-label text-label-md text-on-surface hover:bg-surface-container-low transition-colors">Change password</Link>
                  </div>

                  <div className="rounded-xl border border-outline-variant/70 bg-surface-container-lowest shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-primary-tint text-primary inline-flex items-center justify-center shrink-0"><Shield className="h-5 w-5" aria-hidden="true" /></div>
                      <div>
                        <p className="font-title text-title-md text-on-surface">Active session</p>
                        <p className="font-body text-body-sm text-on-surface-variant mt-0.5">You&apos;re signed in on this device as <span className="text-on-surface">{user?.email || 'your account'}</span>.</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-tint text-on-primary-tint px-3 py-1.5 font-label text-label-sm"><span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />Active</span>
                  </div>

                  <div className="rounded-xl border border-error/20 bg-error-container/20 shadow-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-lg bg-error-container text-error inline-flex items-center justify-center shrink-0"><LogOut className="h-5 w-5" aria-hidden="true" /></div>
                      <div>
                        <p className="font-title text-title-md text-on-surface">Sign out</p>
                        <p className="font-body text-body-sm text-on-surface-variant mt-0.5">Sign out of your kofiLartey account on this device.</p>
                      </div>
                    </div>
                    <button type="button" onClick={handleLogout} className="inline-flex items-center justify-center rounded-full bg-error text-on-error px-4 py-2.5 font-label text-label-md hover:opacity-90 transition-opacity">Sign out</button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </DashboardLayout>
  );
}


