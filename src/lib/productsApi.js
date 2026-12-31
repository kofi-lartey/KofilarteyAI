import { apiRequest } from './api';

export const listMyProducts = () => apiRequest('/products/mine');
export const getMyProduct = (id) => apiRequest(`/products/mine/${encodeURIComponent(id)}`);
export const listProducts = (storeHandle) => apiRequest(`/products?storeHandle=${encodeURIComponent(storeHandle || '')}`);
export const getPublicProduct = (handle, slug) => apiRequest(`/products/${encodeURIComponent(handle)}/${encodeURIComponent(slug)}`);
export const createProduct = (body) => apiRequest('/products', { method: 'POST', body });
export const updateProduct = (id, body) => apiRequest(`/products/${id}`, { method: 'PUT', body });
export const deleteProduct = (id) => apiRequest(`/products/${id}`, { method: 'DELETE' });
