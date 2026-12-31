import { apiRequest } from './api';

export const listProductReviews = async (productId, { page = 1, limit = 10 } = {}) =>
  apiRequest(`/reviews/product/${encodeURIComponent(productId)}?page=${page}&limit=${limit}`);

export const createReview = async (productId, payload) =>
  apiRequest(`/reviews/product/${encodeURIComponent(productId)}`, { method: 'POST', body: payload });

export const addReviewComment = async (reviewId, payload) =>
  apiRequest(`/reviews/${encodeURIComponent(reviewId)}/comments`, { method: 'POST', body: payload });

export const markReviewHelpful = async (reviewId) =>
  apiRequest(`/reviews/${encodeURIComponent(reviewId)}/helpful`, { method: 'POST' });
