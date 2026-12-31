import { apiRequest } from './api';

export const initializeCheckout = async (payload) =>
  apiRequest('/payments/initialize', { method: 'POST', body: payload });

export const verifyCheckout = async (reference) =>
  apiRequest(`/payments/verify/${encodeURIComponent(reference)}`);

export const initializeBookingCheckout = async (payload) =>
  apiRequest('/payments/booking/initialize', { method: 'POST', body: payload });

export const verifyBookingCheckout = async (reference) =>
  apiRequest(`/payments/booking/verify/${encodeURIComponent(reference)}`);

export const initializePlanUpgrade = async () =>
  apiRequest('/payments/billing/upgrade/initialize', { method: 'POST', body: {} });

export const verifyPlanUpgrade = async (reference) =>
  apiRequest(`/payments/billing/upgrade/verify/${encodeURIComponent(reference)}`);
