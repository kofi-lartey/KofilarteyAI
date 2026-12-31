import { apiRequest } from './api';

export const generateOnboardingDraft = ({ profile, ai }) =>
  apiRequest('/ai/generate-onboarding', { method: 'POST', body: { profile, ai } });

export const rewriteText = ({ prompt, context }) =>
  apiRequest('/ai/rewrite', { method: 'POST', body: { prompt, context } });
