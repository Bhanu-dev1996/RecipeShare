"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Lock, ShieldAlert } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { validateResetPasswordForm } from "@/features/auth/schemas/authSchema";
import PasswordInput from "./PasswordInput";
import PasswordStrength from "./PasswordStrength";

export default function ResetPasswordForm() {
  const router = useRouter();
  const { authService } = useAuth();

  const [checkingSession, setCheckingSession] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        // Accept recovery token either already persisted by /auth/callback or directly in URL hash
        let session = authService.getRecoverySession();
        if (!session?.access_token && typeof window !== "undefined" && window.location.hash) {
          const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
          const token = hashParams.get("access_token");
          const type = hashParams.get("type");
          if (token && type === "recovery") {
            session = {
              access_token: token,
              refresh_token: hashParams.get("refresh_token") || "",
              type: "recovery",
            };
            authService.saveRecoverySession(session);
            window.history.replaceState(null, "", window.location.pathname);
          }
        }

        if (!session?.access_token) {
          if (active) setHasValidSession(false);
          return;
        }

        await authService.getSupabaseUser(session.access_token);
        if (active) setHasValidSession(true);
      } catch {
        authService.saveRecoverySession(null);
        if (active) setHasValidSession(false);
      } finally {
        if (active) setCheckingSession(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [authService]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !hasValidSession) return;

    const errors = validateResetPasswordForm({ password, confirmPassword });
    setFieldErrors(errors);
    setFormError("");
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await authService.completeRecoveryPasswordReset(password);
      setCompleted(true);
      setTimeout(() => {
        router.replace("/login?reset=success");
      }, 1200);
    } catch (err) {
      if (err?.code === "EXPIRED_RECOVERY" || err?.status === 401) {
        setHasValidSession(false);
      }
      setFormError(err?.message || "Could not update password. Request a new reset link.");
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#E5E2DD] bg-white p-8 text-center shadow-sm">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#B84420]" />
        <p className="mt-3 text-sm font-medium text-[#4A4A48]">Verifying recovery link...</p>
      </div>
    );
  }

  if (!hasValidSession) {
    return (
      <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#E5E2DD] bg-white p-7 shadow-sm sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#C81E3A]">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <h1 className="font-display mt-5 text-[28px] leading-tight font-bold text-[#252525]">
          Reset link expired or invalid
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4A4A48]">
          For your security, password reset links can only be used once and expire quickly. Request a new link to continue.
        </p>
        <div className="mt-6 space-y-3">
          <Link
            href="/forgot-password"
            className="flex h-12 w-full items-center justify-center rounded-lg bg-[#B84420] text-sm font-semibold text-white hover:bg-[#9E3818]"
          >
            Request a new link
          </Link>
          <Link
            href="/login"
            className="flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-[#E5E2DD] text-sm font-semibold text-[#252525] hover:bg-[#F7F4EE]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#E5E2DD] bg-white p-7 shadow-sm sm:p-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FCEBE5] text-[#B84420]">
        <Lock className="h-6 w-6" />
      </span>

      <h1 className="font-display mt-5 text-[28px] leading-tight font-bold text-[#252525] sm:text-[32px]">
        Create a new password.
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#4A4A48]">
        Choose a strong password to keep your RecipeShare account secure.
      </p>

      {completed && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#58734B]/30 bg-[#EEF4EC] px-3.5 py-3 text-xs font-medium text-[#3F5C33]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Password updated! Redirecting you to sign in...</span>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-lg border border-[#C81E3A]/25 bg-[#FDF2F4] px-3.5 py-3 text-xs font-medium text-[#C81E3A]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <PasswordInput
            id="reset-password"
            name="password"
            label="New password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
            }}
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            error={fieldErrors.password}
          />
          <PasswordStrength password={password} />
        </div>

        <PasswordInput
          id="reset-confirm-password"
          name="confirmPassword"
          label="Confirm new password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (fieldErrors.confirmPassword) setFieldErrors((p) => ({ ...p, confirmPassword: "" }));
          }}
          placeholder="Re-enter your new password"
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
        />

        <button
          type="submit"
          disabled={submitting || completed}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#B84420] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9E3818] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B84420] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{submitting ? "Updating password..." : "Reset password"}</span>
        </button>
      </form>

      <div className="mt-6 border-t border-[#E5E2DD] pt-4 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B84420] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
