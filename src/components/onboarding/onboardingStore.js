import { getMyOnboarding, updateMyOnboarding } from '../../lib/profileApi';

const KEY = 'kofilartey.onboarding';

const defaults = {
  profile: {
    name: '',
    headline: '',
    handle: '',
    sellerType: 'digital',
    sellerTypes: ['digital'],
    avatar: '',
    niches: [],
    links: { linkedin: '', x: '', website: '', instagram: '', youtube: '', tiktok: '', facebook: '' },
  },
  ai: {
    goal: '',
    audience: '',
    tone: 'Warm & practical',
    prompt: '',
  },
  draft: {
    intro: { approved: false, title: '', body: '' },
    products: [],
  },
  payment: { provider: 'paystack', connected: false, skipped: false },
  status: { state: 'pending' },
};

export function loadOnboarding() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(defaults);
    const parsed = JSON.parse(raw);
    const profile = { ...defaults.profile, ...(parsed.profile || {}), links: { ...defaults.profile.links, ...((parsed.profile || {}).links || {}) } };
    if (!Array.isArray(profile.sellerTypes)) {
      profile.sellerTypes = profile.sellerType ? [profile.sellerType] : [...defaults.profile.sellerTypes];
    }
    if (!profile.sellerType && profile.sellerTypes.length) profile.sellerType = profile.sellerTypes[0];
    return {
      ...structuredClone(defaults),
      ...parsed,
      profile,
      ai: { ...defaults.ai, ...(parsed.ai || {}) },
      draft: { ...defaults.draft, ...(parsed.draft || {}), intro: { ...defaults.draft.intro, ...((parsed.draft || {}).intro || {}) }, products: ((parsed.draft || {}).products || defaults.draft.products) },
      payment: { ...defaults.payment, ...(parsed.payment || {}) },
      status: { ...defaults.status, ...(parsed.status || {}) },
    };
  } catch {
    return structuredClone(defaults);
  }
}

export async function fetchOnboarding() {
  try {
    const r = await getMyOnboarding();
    if (r.ok && r.onboarding) {
      const server = r.onboarding.data || r.onboarding;
      const merged = {
        ...loadOnboarding(),
        ...(server && typeof server === 'object' ? server : {}),
        status: r.onboarding.completed ? { state: 'complete' } : (server?.status || loadOnboarding().status),
      };
      localStorage.setItem(KEY, JSON.stringify(merged));
      return merged;
    }
  } catch {}
  return loadOnboarding();
}

export function isOnboardingComplete(data) {
  const d = data || loadOnboarding();
  return Boolean(d?.status?.completed || d?.status?.state === 'complete' || d?.status?.state === 'success');
}

export function saveOnboarding(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
  try {
    return updateMyOnboarding({ completed: isOnboardingComplete(data), step: data?.step || 1, data });
  } catch {
    return Promise.resolve({ ok: false });
  }
}

export function patchOnboarding(patch) {
  const next = { ...loadOnboarding(), ...patch };
  saveOnboarding(next);
  return next;
}

export function resetOnboarding() {
  localStorage.removeItem(KEY);
  try { updateMyOnboarding({ completed: false, step: 1, data: {} }); } catch {}
}

export const onboardingDefaults = defaults;
