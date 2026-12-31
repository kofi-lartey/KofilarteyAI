import { apiRequest } from './api';

export const listMyStoreBookings = async (params = {}) => {
  const q = new URLSearchParams();
  if (params.status) q.set('status', params.status);
  if (params.page) q.set('page', String(params.page));
  if (params.limit) q.set('limit', String(params.limit));
  const qs = q.toString();
  const res = await apiRequest(`/bookings/store/mine${qs ? `?${qs}` : ''}`);
  return { ...res, items: res.items || res.data?.items || [] };
};

export const listMyBookings = async () => apiRequest('/bookings');
export const getBooking = async (id) => apiRequest(`/bookings/${id}`);
export const updateStoreBooking = async (id, patch) => apiRequest(`/bookings/store/${id}`, { method: 'PUT', body: { ...patch } });

// Public (no account required) booking flow
export const createPublicBooking = async (payload) => apiRequest('/bookings/public', { method: 'POST', body: payload });
export const getPublicAvailability = async (productId, { from, to } = {}) => {
  const q = new URLSearchParams();
  if (from) q.set('from', from);
  if (to) q.set('to', to);
  const qs = q.toString();
  return apiRequest(`/bookings/availability/${productId}${qs ? `?${qs}` : ''}`);
};
export const cancelPublicBooking = async (id, email) => apiRequest(`/bookings/public/${id}/cancel`, { method: 'POST', body: { email } });
