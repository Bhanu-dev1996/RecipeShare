/**
 * Supabase Auth + Storage REST client (zero external dependencies).
 * Supports Publishable keys (sb_publishable_...) and Legacy anon keys,
 * Remember-me persistence, Google OAuth (PKCE + implicit), email resend,
 * and recovery session isolation.
 */

const SESSION_KEY = "recipeshare_supabase_session";
const RECOVERY_KEY = "recipeshare_recovery_session";
const PKCE_VERIFIER_KEY = "recipeshare_pkce_verifier";

export function getSupabaseConfig() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "";
  const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "recipe-media";
  return { url, key, bucket, configured: Boolean(url && key) };
}

export function getStoredSupabaseSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveSupabaseSession(session, { remember = true } = {}) {
  if (typeof window === "undefined") return;
  try {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      return;
    }
    const serialized = JSON.stringify(session);
    if (remember) {
      localStorage.setItem(SESSION_KEY, serialized);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, serialized);
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function getRecoverySession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(RECOVERY_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveRecoverySession(session) {
  if (typeof window === "undefined") return;
  try {
    if (!session) sessionStorage.removeItem(RECOVERY_KEY);
    else sessionStorage.setItem(RECOVERY_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

async function supabaseAuthRequest(path, { method = "POST", body, token } = {}) {
  const { url, key, configured } = getSupabaseConfig();
  if (!configured) {
    throw new Error("Supabase Auth is not configured. Check your environment settings.");
  }
  const headers = {
    apikey: key,
    "Content-Type": "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${url}/auth/v1${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const netErr = new Error("Network error. Check your connection and try again.");
    netErr.code = "NETWORK_ERROR";
    throw netErr;
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const rawMsg = data.msg || data.error_description || data.error || "Authentication failed.";
    const err = new Error(rawMsg);
    err.status = res.status;
    err.code = data.error_code || data.code || "";
    throw err;
  }
  return data;
}

export async function signUpWithEmail({
  email,
  password,
  username,
  displayName,
  redirectTo,
  termsAcceptedAt,
}) {
  const cleanUsername = username.toLowerCase().replace(/[^a-z0-9_]/g, "");
  const query = redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : "";
  const data = await supabaseAuthRequest(`/signup${query}`, {
    body: {
      email,
      password,
      data: {
        username: cleanUsername,
        display_name: displayName || cleanUsername,
        terms_accepted_at: termsAcceptedAt || new Date().toISOString(),
        onboarding_completed: true,
      },
    },
  });
  if (data.access_token) {
    saveSupabaseSession(data, { remember: true });
  }
  return data;
}

export async function signInWithEmail({ email, password, remember = true }) {
  const data = await supabaseAuthRequest("/token?grant_type=password", {
    body: { email, password },
  });
  saveSupabaseSession(data, { remember });
  return data;
}

export async function refreshSupabaseSession(refreshToken) {
  const wasLocal = typeof window !== "undefined" && Boolean(localStorage.getItem(SESSION_KEY));
  const data = await supabaseAuthRequest("/token?grant_type=refresh_token", {
    body: { refresh_token: refreshToken },
  });
  saveSupabaseSession(data, { remember: wasLocal });
  return data;
}

export async function sendPasswordResetEmail(email, redirectTo) {
  const query = redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : "";
  return supabaseAuthRequest(`/recover${query}`, { body: { email } });
}

export async function resendSignupVerification(email, redirectTo) {
  const query = redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : "";
  return supabaseAuthRequest(`/resend${query}`, {
    body: { type: "signup", email },
  });
}

export async function getSupabaseUser(accessToken) {
  return supabaseAuthRequest("/user", { method: "GET", token: accessToken });
}

export async function updatePasswordWithToken(accessToken, newPassword) {
  return supabaseAuthRequest("/user", {
    method: "PUT",
    token: accessToken,
    body: { password: newPassword },
  });
}

export async function updateSupabaseUserMetadata(accessToken, metadata) {
  return supabaseAuthRequest("/user", {
    method: "PUT",
    token: accessToken,
    body: { data: metadata },
  });
}

export async function exchangePkceCode(authCode) {
  const verifier =
    typeof window !== "undefined" ? sessionStorage.getItem(PKCE_VERIFIER_KEY) : null;
  if (!verifier) {
    throw new Error("Missing verification state. Please try signing in again.");
  }
  try {
    return await supabaseAuthRequest("/token?grant_type=pkce", {
      body: { auth_code: authCode, code_verifier: verifier },
    });
  } finally {
    if (typeof window !== "undefined") sessionStorage.removeItem(PKCE_VERIFIER_KEY);
  }
}

export async function verifyOtpTokenHash(tokenHash, type) {
  return supabaseAuthRequest("/verify", {
    body: { token_hash: tokenHash, type },
  });
}

function toBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let str = "";
  for (let i = 0; i < bytes.length; i += 1) {
    str += String.fromCharCode(bytes[i]);
  }
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function buildGoogleOAuthUrl(redirectTo) {
  const { url, configured } = getSupabaseConfig();
  if (!configured) {
    throw new Error("Supabase Auth is not configured. Check your environment settings.");
  }

  const params = new URLSearchParams({
    provider: "google",
    redirect_to: redirectTo,
  });

  if (typeof window !== "undefined" && window.isSecureContext && window.crypto?.subtle) {
    const raw = new Uint8Array(32);
    window.crypto.getRandomValues(raw);
    const verifier = toBase64Url(raw.buffer);
    const digest = await window.crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(verifier)
    );
    const challenge = toBase64Url(digest);
    sessionStorage.setItem(PKCE_VERIFIER_KEY, verifier);
    params.set("code_challenge", challenge);
    params.set("code_challenge_method", "s256");
  }

  return `${url}/auth/v1/authorize?${params.toString()}`;
}

export async function signOutSupabase(accessToken, scope = "local") {
  try {
    if (accessToken) {
      await supabaseAuthRequest(`/logout?scope=${encodeURIComponent(scope)}`, {
        token: accessToken,
      });
    }
  } finally {
    if (scope !== "others") {
      saveSupabaseSession(null);
    }
  }
}

export function getPublicStorageUrl(storagePath) {
  if (!storagePath) return "";
  if (/^https?:\/\//i.test(storagePath)) return storagePath;
  const { url, bucket } = getSupabaseConfig();
  if (!url) return storagePath;
  return `${url}/storage/v1/object/public/${bucket}/${storagePath.replace(/^\/+/, "")}`;
}

export async function uploadRecipeImageFile(file, userId, accessToken) {
  const { url, key, bucket, configured } = getSupabaseConfig();
  if (!configured) {
    throw new Error("Configure NEXT_PUBLIC_SUPABASE_URL and key in .env.local to upload images.");
  }
  if (!accessToken) {
    throw new Error("Please sign in to upload recipe images.");
  }
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    throw new Error("Only JPEG, PNG, and WebP images are supported.");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("Image must be 10 MB or smaller.");
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const objectPath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

  const res = await fetch(`${url}/storage/v1/object/${bucket}/${objectPath}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": file.type,
      "x-upsert": "true",
    },
    body: file,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || err.error || "Storage upload failed.");
  }

  return {
    storagePath: objectPath,
    publicUrl: getPublicStorageUrl(objectPath),
    contentType: file.type,
    sizeBytes: file.size,
  };
}
