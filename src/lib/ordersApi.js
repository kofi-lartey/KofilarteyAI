import { apiRequest } from './api';

export const listMyStoreOrders = async (params = {}) => {
  const q = new URLSearchParams();
  if (params.status) q.set('status', params.status);
  if (params.page) q.set('page', String(params.page));
  if (params.limit) q.set('limit', String(params.limit));
  const qs = q.toString();
  const res = await apiRequest(`/orders/store/mine${qs ? `?${qs}` : ''}`);
  return { ...res, items: res.items || res.data?.items || [] };
};

export const listMyOrders = async () => apiRequest('/orders');
export const getOrder = async (id) => apiRequest(`/orders/${id}`);
export const updateStoreOrder = async (id, patch) => apiRequest(`/orders/store/${id}`, { method: 'PUT', body: { ...patch } });
export const resendStoreOrder = async (id) => apiRequest(`/orders/store/${id}/resend`, { method: 'POST' });
