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
