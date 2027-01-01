import { apiRequest, clearAuthToken, setAuthToken } from "../lib/api";

const AUTH_BASE = "/auth";

function authPath(path) {
  return `${AUTH_BASE}${path}`;
}

async function request(path, options = {}) {
  return apiRequest(authPath(path), options);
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
    role: user.role || "user",
    isSuperAdmin: Boolean(user.isSuperAdmin),
    status: user.status || "active",
    avatar: user.avatar || null,
    emailVerified: user.emailVerified,
    onboardingCompleted: Boolean(user.onboardingCompleted || user.onboarding?.completed),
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
    body: { email: normalizedEmail, handle: normalizedHandle, password },
  });

  if (!result.ok) {
    return { ok: false, error: result.error || "Signup failed.", code: result.code };
  }

  if (result.token) setAuthToken(result.token);

  return {
    ok: true,
    user: publicUser(result.user || {}),
    emailSent: result.emailSent !== false,
    emailError: result.emailError,
  };
}

export async function login({ email, password }) {
  const normalizedEmail = normalizeEmail(email);

  const result = await request("/login", {
    method: "POST",
    body: { email: normalizedEmail, password },
  });

  if (!result.ok) {
    const error = { ok: false, error: result.error || "Login failed.", code: result.code };
    if (result.code === "EMAIL_NOT_VERIFIED") {
      error.email = result.email || normalizedEmail;
    }
    return error;
  }

  if (result.token) setAuthToken(result.token);

  return { ok: true, user: publicUser(result.user || {}) };
}

export function logout() {
  return request("/logout", { method: "POST" }).then(() => {
    clearAuthToken();
  }).catch(() => {
    clearAuthToken();
  });
}

export function getCurrentUser() {
  return request("/me").then((result) => {
    if (!result.ok) return null;
    return result.user || null;
  });
}

export function verifyEmail({ email, code }) {
  return request("/verify-email", {
    method: "POST",
    body: { email: normalizeEmail(email), code: String(code).trim() },
  }).then((result) => {
    if (!result.ok) return { ok: false, error: result.error || "Verification failed.", code: result.code, fields: result.fields };
    if (result.token) setAuthToken(result.token);
    return { ok: true, user: publicUser(result.user || {}), alreadyVerified: Boolean(result.alreadyVerified) };
  });
}

export function resendVerification(email) {
  const normalizedEmail = normalizeEmail(email);
  return request("/resend-verification", {
    method: "POST",
    body: { email: normalizedEmail },
  }).then((result) => {
    if (!result.ok) return { ok: false, error: result.error || "Resend failed." };
    return { ok: true };
  });
}

export function forgotPassword(email) {
  const normalizedEmail = normalizeEmail(email);
  return request("/forgot-password", {
    method: "POST",
    body: { email: normalizedEmail },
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
    body: { token, password },
  });

  if (!result.ok) {
    return { ok: false, error: result.error || "Password reset failed." };
  }

  clearAuthToken();
  return { ok: true };
}
