const KEY = 'kofilartey.onboarding';

const defaults = {
  profile: {
    name: 'Kofi Lartey',
    headline: 'Ex-Tech Recruiter & Career Coach',
    handle: 'kofi',
    sellerType: 'digital',
    avatar: 'https://lh3.googleusercontent.com/aida/ALJJyrBCsKx0kkb_9V9E7J1beuJLiIGX47-_UfFdiIuPOGuDv-J7d1aeoIpoFsKx4syAIVpx_JoWVTxBDR6lTVEaATCVZAJNm35h1aSzx1GCBy2CM3fF85x8lOf5HgrDJIGNq14HBWK7NrOiBQEX0inJaAkgLHdIiQw-8uDLxaTwqHN8wEPB8Ul-ORQ7WEV-t7yvyDlEc_lqMCYaTg7C0Ra-dAYVtmClR4h3i9Zb1juN4z2YKjQq54BiWdTs2WM',
    niches: ['Tech & Product', 'Executive Leadership'],
    links: { linkedin: 'https://linkedin.com/in/kofilartey', x: 'https://x.com/kofilartey', website: '' },
  },
  ai: {
    goal: 'Sell digital products and 1:1 coaching',
    audience: 'Mid-career tech and ops leaders',
    tone: 'Warm & practical',
    prompt: 'I help mid-career tech and ops leaders land senior roles. I want to sell an Executive CV Template (£29), a Hiring Manager Playbook (£39), and a 45-min 1:1 CV & LinkedIn Audit (£95).',
  },
  draft: {
    intro: { approved: true, title: 'Kofi Lartey', body: 'Ex-Tech Recruiter helping mid-career product & ops leaders land senior roles with practical CV systems and 1:1 feedback.' },
    products: [
      { id: 'cv', type: 'Digital Product · CV Template', title: 'Executive CV Template Pack', price: '$29', description: 'Clean, ATS-tested Word and Figma templates built for senior IC and director applications. Includes a 1-page and 2-page layout plus metrics prompts.', approved: false },
      { id: 'guide', type: 'Digital Product · Guide', title: 'Hiring Manager Playbook', price: '$39', description: '62-page PDF covering how recruiters screen applications, real interview scoring rubrics, and word-for-word salary negotiation scripts.', approved: false },
      { id: 'call', type: 'Booking · 1:1 Call', title: '1:1 CV & LinkedIn Audit (45 min)', price: '$95', description: 'Live 45-minute teardown of your CV and LinkedIn profile. Intake question: “Share your LinkedIn URL or attach your current CV.”', approved: false },
    ],
  },
  payment: { provider: 'paystack', connected: false, skipped: false },
      status: { state: 'pending' },
};

export function loadOnboarding() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      ...defaults,
      ...parsed,
      profile: { ...defaults.profile, ...(parsed.profile || {}), links: { ...defaults.profile.links, ...((parsed.profile || {}).links || {}) } },
      ai: { ...defaults.ai, ...(parsed.ai || {}) },
      draft: { ...defaults.draft, ...(parsed.draft || {}), intro: { ...defaults.draft.intro, ...((parsed.draft || {}).intro || {}) }, products: ((parsed.draft || {}).products || defaults.draft.products) },
      payment: { ...defaults.payment, ...(parsed.payment || {}) },
      status: { ...defaults.status, ...(parsed.status || {}) },
    };
  } catch {
    return defaults;
  }
}

export function saveOnboarding(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function patchOnboarding(patch) {
  const next = { ...loadOnboarding(), ...patch };
  saveOnboarding(next);
  return next;
}

export function resetOnboarding() {
  localStorage.removeItem(KEY);
}

export const onboardingDefaults = defaults;
