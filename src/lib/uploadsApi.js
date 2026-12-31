import { resolveApiUrl, getAuthToken, clearAuthToken } from './api';

async function parse(res) {
  let payload;
  try { payload = await res.json(); } catch { payload = {}; }
  if (!res.ok) {
    const err = payload.error || {};
    if (res.status === 401 && err.code === 'UNAUTHENTICATED') {
      clearAuthToken();
      try { window.dispatchEvent(new CustomEvent('kl:auth-expired')); } catch {}
    }
    return { ok: false, status: res.status, code: err.code, error: err.message || 'Upload failed.', fields: err.fields };
  }
  return { ok: true, status: res.status, ...(payload.data || {}) };
}

function authHeaders() {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function uploadImage(file) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(resolveApiUrl('/uploads/image'), {
    method: 'POST',
    credentials: 'include',
    headers: authHeaders(),
    body: form,
  });
  return parse(res);
}

export async function uploadProductFile(file) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(resolveApiUrl('/uploads/file'), {
    method: 'POST',
    credentials: 'include',
    headers: authHeaders(),
    body: form,
  });
  return parse(res);
}
