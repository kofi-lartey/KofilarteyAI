import { apiRequest } from './api';

export const initializeCheckout = async (payload) =>
  apiRequest('/payments/initialize', { method: 'POST', body: payload });

export const verifyCheckout = async (reference) =>
  apiRequest(`/payments/verify/${encodeURIComponent(reference)}`);
