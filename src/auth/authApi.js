const API_BASE =
  import.meta.env.VITE_AUTH_API_BASE ||
  import.meta.env.VITE_API_BASE ||
  "http://localhost:7564/api/v1/auth";

const headers = {
  "Content-Type": "application/json",
};

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { ...headers, ...(options.headers || {}) },
    ...options,
  });

  let body;
  try {
    body = await res.json();
  } catch {
    body = {};
  }

  if (!res.ok) {
    const err = body.error || {};
    return {
      ok: false,
      error: err.message || "Request failed.",
      code: err.code,
      fields: err.fields,
      status: res.status,
    };
  }

  const data = body.data || {};
  return { ok: true, ...data, status: res.status };
}

export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export function sanitizeHandle(value) {
  return value.toLowerCase().replace(/[^a-z0-9_-]/g, "");
}

export function publicUser(user) {
  return {
    id: user.id || user._id,
    email: user.email,
    handle: user.handle,
    name: user.name,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function checkHandle(handle) {
  const normalized = sanitizeHandle(handle);
  if (!normalized) return { state: "empty" };
  if (!/^[a-z0-9_-]{3,30}$/.test(normalized)) return { state: "invalid" };

  const result = await request(`/check-handle?handle=${encodeURIComponent(normalized)}`);
  if (!result.ok) return { state: "taken" };
  return { state: result.state || "available" };
}

export async function signup({ handle, email, password }) {
  const normalizedEmail = normalizeEmail(email);
  const normalizedHandle = sanitizeHandle(handle);

  const result = await request("/signup", {
    method: "POST",
    body: JSON.stringify({ email: normalizedEmail, handle: normalizedHandle, password }),
  });

  if (!result.ok) {
    return { ok: false, error: result.error || "Signup failed.", code: result.code };
  }

  return {
    ok: true,
    user: publicUser(result.user || {}),
  };
}

export async function login({ email, password }) {
  const normalizedEmail = normalizeEmail(email);

  const result = await request("/login", {
    method: "POST",
    body: JSON.stringify({ email: normalizedEmail, password }),
  });

  if (!result.ok) {
    const error = { ok: false, error: result.error || "Login failed.", code: result.code };
    if (result.code === "EMAIL_NOT_VERIFIED") {
      error.email = result.email || normalizedEmail;
    }
    return error;
  }

  return { ok: true, user: publicUser(result.user || {}) };
}

export function logout() {
  return request("/logout", { method: "POST" }).then(() => undefined);
}

export function getCurrentUser() {
  return request("/me").then((result) => {
    if (!result.ok) return null;
    return result.user || null;
  });
}

export function verifyEmail(token) {
  return request("/verify-email", {
    method: "POST",
    body: JSON.stringify({ token }),
  }).then((result) => {
    if (!result.ok) return { ok: false, error: result.error || "Verification failed." };
    return { ok: true, user: publicUser(result.user || {}) };
  });
}

export function resendVerification(email) {
  const normalizedEmail = normalizeEmail(email);
  return request("/resend-verification", {
    method: "POST",
    body: JSON.stringify({ email: normalizedEmail }),
  }).then((result) => {
    if (!result.ok) return { ok: false, error: result.error || "Resend failed." };
    return { ok: true };
  });
}

export function forgotPassword(email) {
  const normalizedEmail = normalizeEmail(email);
  return request("/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email: normalizedEmail }),
  }).then((result) => {
    if (!result.ok) return { ok: false, error: result.error || "Password reset request failed." };
    return { ok: true };
  });
}

export function validateResetToken(token) {
  return request(`/validate-reset-token?token=${encodeURIComponent(token)}`).then((result) => {
    if (!result.ok) return { ok: false, error: result.error || "Invalid reset token." };
    return { ok: true };
  });
}

export async function resetPassword({ token, password }) {
  const result = await request("/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });

  if (!result.ok) {
    return { ok: false, error: result.error || "Password reset failed." };
  }

  return { ok: true };
}
