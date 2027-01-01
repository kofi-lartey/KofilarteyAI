import { apiRequest } from "./api";

function qs(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, String(value));
  });
  const text = search.toString();
  return text ? `?${text}` : "";
}

async function request(path, options = {}) {
  const result = await apiRequest(path, options);
  if (!result.ok) {
    const error = new Error(result.error || "Request failed.");
    error.code = result.code;
    error.status = result.status;
    throw error;
  }
  return result;
}

export function getOverview() {
  return request("/admin/overview");
}

export function getMonitoring({ from, to, granularity } = {}) {
  return request(`/admin/monitoring${qs({ from, to, granularity })}`);
}

export function getFinanceSummary() {
  return request("/admin/finance/summary");
}

export function getTransactions(params = {}) {
  return request(`/admin/finance/transactions${qs(params)}`);
}

export function adjustBalance(payload) {
  return request("/admin/finance/adjustments", { method: "POST", body: payload });
}

export function getRefunds(params = {}) {
  return request(`/admin/refunds${qs(params)}`);
}

export function createRefund(payload) {
  return request("/admin/refunds", { method: "POST", body: payload });
}

export function refundAction(refundId, action) {
  return request(`/admin/refunds/${refundId}/${action}`, { method: "POST" });
}

export function getDisbursements(params = {}) {
  return request(`/admin/disbursements${qs(params)}`);
}

export function createDisbursement(payload) {
  return request("/admin/disbursements", { method: "POST", body: payload });
}

export function disbursementAction(disbursementId, action) {
  return request(`/admin/disbursements/${disbursementId}/${action}`, { method: "POST" });
}

export function getSettings() {
  return request("/admin/settings");
}

export function updateDisbursementPolicy(payload) {
  return request("/admin/settings/disbursement-rules", { method: "PATCH", body: payload });
}

export function getPlans() {
  return request("/admin/plans");
}

export function updatePlan(key, payload) {
  return request(`/admin/plans/${encodeURIComponent(key)}`, { method: "PATCH", body: payload });
}

export function getUsers(params = {}) {
  return request(`/admin/users${qs(params)}`);
}

export function getUser(userId) {
  return request(`/admin/users/${encodeURIComponent(userId)}`);
}

export function updateUser(userId, payload) {
  return request(`/admin/users/${encodeURIComponent(userId)}`, { method: "PATCH", body: payload });
}

export function suspendUser(userId) {
  return request(`/admin/users/${encodeURIComponent(userId)}/suspend`, { method: "POST" });
}

export function restoreUser(userId) {
  return request(`/admin/users/${encodeURIComponent(userId)}/restore`, { method: "POST" });
}

export function verifyUser(userId) {
  return request(`/admin/users/${encodeURIComponent(userId)}/verify`, { method: "POST" });
}

export function adjustUserBalance(userId, payload) {
  return request(`/admin/users/${encodeURIComponent(userId)}/balance`, { method: "POST", body: payload });
}

export function getUserLinks() {
  return request("/admin/user-links");
}

export function createUserLink(payload) {
  return request("/admin/user-links", { method: "POST", body: payload });
}

export function updateUserLink(linkId, payload) {
  return request(`/admin/user-links/${encodeURIComponent(linkId)}`, { method: "PATCH", body: payload });
}

export function getReviews(params = {}) {
  return request(`/admin/reviews${qs(params)}`);
}

export function updateReview(reviewId, payload) {
  return request(`/admin/reviews/${encodeURIComponent(reviewId)}`, { method: "PATCH", body: payload });
}

export function updateReviewComment(reviewId, commentId, payload) {
  return request(`/admin/reviews/${encodeURIComponent(reviewId)}/comments/${encodeURIComponent(commentId)}`, {
    method: "PATCH",
    body: payload,
  });
}

export function getAudit(params = {}) {
  return request(`/admin/audit${qs(params)}`);
}