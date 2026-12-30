const RAW_API_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "";

const DEFAULT_API_URL = "http://localhost:7564/api/v1";
const TOKEN_KEY = "kl_auth_token";

function trimSlash(value) {
  return String(value || "").replace(/\/+$/, "");
}

export const API_URL = trimSlash(RAW_API_URL || DEFAULT_API_URL);

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export function clearAuthToken() {
  setAuthToken("");
}

export function resolveApiUrl(path = "") {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_URL}${normalized}`;
}

export async function apiRequest(path, options = {}) {
  const {
    method = "GET",
    body,
    headers,
    ...rest
  } = options;

  const token = getAuthToken();
  const res = await fetch(resolveApiUrl(path), {
    method,
    credentials: "include",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    ...rest,
  });

  let payload;
  try {
    payload = await res.json();
  } catch {
    payload = {};
  }

  if (!res.ok) {
    const err = payload.error || {};
    if (res.status === 401 && err.code === "UNAUTHENTICATED") {
      clearAuthToken();
      try { window.dispatchEvent(new CustomEvent("kl:auth-expired")); } catch {}
    }
    return {
      ok: false,
      status: res.status,
      code: err.code,
      error: err.message || "Request failed.",
      fields: err.fields,
    };
  }

  return { ok: true, status: res.status, ...(payload.data || {}) };
}
