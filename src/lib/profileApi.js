import { apiRequest } from './api';

export const getMyStore = async () => apiRequest('/profile/store');
export const updateMyStore = async (store) => apiRequest('/profile/store', { method: 'PUT', body: { ...store } });
export const getMyBilling = async () => apiRequest('/profile/billing');
export const updateMyBilling = async (billing) => apiRequest('/profile/billing', { method: 'PUT', body: { ...billing } });
export const updateMyPlan = async (tier) => apiRequest('/profile/billing/plan', { method: 'PUT', body: { tier } });
export const startProTrial = async () => apiRequest('/profile/billing/plan/trial', { method: 'POST', body: {} });
export const getMyPreferences = async () => apiRequest('/profile/preferences');
export const updateMyPreferences = async (preferences) => apiRequest('/profile/preferences', { method: 'PUT', body: { ...preferences } });
export const getMyOnboarding = async () => apiRequest('/profile/onboarding');
export const updateMyOnboarding = async (onboarding) => apiRequest('/profile/onboarding', { method: 'PUT', body: { ...onboarding } });
export const getPublicStore = async (handle) => apiRequest(`/profile/public/${encodeURIComponent(handle)}`);
export const updateMyProfile = async (patch) => apiRequest('/profile/me', { method: 'PUT', body: { ...patch } });
export const getMyCustomers = async () => apiRequest('/profile/customers');
export const getMyAudience = async () => apiRequest('/profile/audience');
