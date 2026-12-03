import { apiClient } from "@/lib/apiClient";
import {
  buildGoogleOAuthUrl,
  exchangePkceCode,
  getRecoverySession,
  getSupabaseUser,
  resendSignupVerification,
  saveRecoverySession,
  saveSupabaseSession,
  sendPasswordResetEmail,
  signInWithEmail,
  signOutSupabase,
  signUpWithEmail,
  updatePasswordWithToken,
  updateSupabaseUserMetadata,
  verifyOtpTokenHash,
} from "@/lib/supabaseClient";

const RETURN_TO_STORAGE_KEY = "recipeshare_auth_return_to";
const COOLDOWN_PREFIX = "recipeshare_auth_cooldown_";

export function normalizeLoginError(err) {
  const msg = String(err?.message || "").toLowerCase();
  if (err?.code === "NETWORK_ERROR" || msg.includes("failed to fetch") || msg.includes("network")) {
    return {
      code: "NETWORK_ERROR",
      message: "Unable to connect right now. Check your internet connection and try again.",
    };
  }
  if (msg.includes("email not confirmed") || err?.code === "email_not_confirmed") {
    return {
      code: "EMAIL_NOT_CONFIRMED",
      message: "Please verify your email address before signing in.",
    };
  }
  if (msg.includes("rate limit") || err?.status === 429) {
    return {
      code: "RATE_LIMITED",
      message: "Too many attempts. Please wait a moment before trying again.",
    };
  }
  return {
    code: "INVALID_CREDENTIALS",
    message: "Invalid email or password. Please check your credentials and try again.",
  };
}

export function savePendingReturnTo(path) {
  if (typeof window === "undefined") return;
  try {
    if (path) sessionStorage.setItem(RETURN_TO_STORAGE_KEY, path);
    else sessionStorage.removeItem(RETURN_TO_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function consumePendingReturnTo() {
  if (typeof window === "undefined") return null;
  try {
    const val = sessionStorage.getItem(RETURN_TO_STORAGE_KEY);
    sessionStorage.removeItem(RETURN_TO_STORAGE_KEY);
    return val;
  } catch {
    return null;
  }
}

export function getCooldownRemaining(key) {
  if (typeof window === "undefined") return 0;
  try {
    const until = Number(sessionStorage.getItem(`${COOLDOWN_PREFIX}${key}`) || 0);
    return Math.max(0, Math.ceil((until - Date.now()) / 1000));
  } catch {
    return 0;
  }
}

export function setCooldownSeconds(key, seconds = 60) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(`${COOLDOWN_PREFIX}${key}`, String(Date.now() + seconds * 1000));
  } catch {
    // Ignore storage errors
  }
}

export function needsOnboarding(supabaseUser, backendProfile) {
  const username = backendProfile?.username || supabaseUser?.user_metadata?.username || "";
  const displayName =
    backendProfile?.display_name || supabaseUser?.user_metadata?.display_name || "";
  const hasTerms = Boolean(supabaseUser?.user_metadata?.terms_accepted_at);
  const completed = Boolean(supabaseUser?.user_metadata?.onboarding_completed);

  if (!username || username.startsWith("cook_")) return true;
  if (!displayName || displayName.trim().length < 2) return true;
  if (!completed && !hasTerms) return true;
  return false;
}

export const authService = {
  async login({ email, password, remember = true }) {
    try {
      return await signInWithEmail({ email: email.trim(), password, remember });
    } catch (err) {
      throw normalizeLoginError(err);
    }
  },

  async register({ fullName, username, email, password }) {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const redirectTo = origin ? `${origin}/auth/callback` : undefined;
    return signUpWithEmail({
      email: email.trim(),
      password,
      username: username.trim().toLowerCase(),
      displayName: fullName.trim(),
      redirectTo,
      termsAcceptedAt: new Date().toISOString(),
    });
  },

  async startGoogleOAuth(returnTo = "/feed") {
    savePendingReturnTo(returnTo);
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const redirectTo = `${origin}/auth/callback`;
    const url = await buildGoogleOAuthUrl(redirectTo);
    window.location.assign(url);
  },

  async requestPasswordReset(email) {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const redirectTo = origin ? `${origin}/auth/callback?next=/reset-password` : undefined;
    try {
      await sendPasswordResetEmail(email.trim(), redirectTo);
    } catch (err) {
      // Never disclose account existence; only surface network errors or explicit rate limits
      const msg = String(err?.message || "").toLowerCase();
      if (err?.code === "NETWORK_ERROR" || msg.includes("network")) {
        throw new Error("Network error. Please try again in a moment.");
      }
      if (err?.status === 429 || msg.includes("rate limit")) {
        throw new Error("Please wait before requesting another password reset email.");
      }
    }
    setCooldownSeconds("recovery", 60);
  },

  async resendVerification(email) {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const redirectTo = origin ? `${origin}/auth/callback` : undefined;
    await resendSignupVerification(email.trim(), redirectTo);
    setCooldownSeconds("verification", 60);
  },

  async completeRecoveryPasswordReset(newPassword) {
    const recovery = getRecoverySession();
    if (!recovery?.access_token) {
      const err = new Error("Your recovery session has expired. Please request a new reset link.");
      err.code = "EXPIRED_RECOVERY";
      throw err;
    }
    await updatePasswordWithToken(recovery.access_token, newPassword);
    // Revoke other active sessions where supported, then end the recovery session
    await signOutSupabase(recovery.access_token, "others").catch(() => null);
    await signOutSupabase(recovery.access_token, "local").catch(() => null);
    saveRecoverySession(null);
    saveSupabaseSession(null);
  },

  async completeOnboarding({ accessToken, fullName, username }) {
    const normalizedUsername = username.trim().toLowerCase();
    const cleanName = fullName.trim();
    const updatedProfile = await apiClient.updateMyProfile(
      {
        username: normalizedUsername,
        display_name: cleanName,
      },
      accessToken
    );
    await updateSupabaseUserMetadata(accessToken, {
      username: normalizedUsername,
      display_name: cleanName,
      terms_accepted_at: new Date().toISOString(),
      onboarding_completed: true,
    }).catch(() => null);
    return updatedProfile;
  },

  checkUsernameAvailability(username) {
    return apiClient.checkUsername(username);
  },

  exchangePkceCode,
  verifyOtpTokenHash,
  getSupabaseUser,
  getRecoverySession,
  saveRecoverySession,
};
