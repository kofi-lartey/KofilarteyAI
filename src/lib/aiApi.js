import { apiRequest } from './api';

export const generateOnboardingDraft = ({ profile, ai }) =>
  apiRequest('/ai/generate-onboarding', { method: 'POST', body: { profile, ai } });
