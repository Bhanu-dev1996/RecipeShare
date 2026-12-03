"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { sanitizeReturnUrl, validateLoginForm } from "@/features/auth/schemas/authSchema";
import { needsOnboarding } from "@/features/auth/services/authService";
import GoogleAuthButton from "./GoogleAuthButton";
import PasswordInput from "./PasswordInput";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signInWithSupabase, authService } = useAuth();

  const returnTo = sanitizeReturnUrl(searchParams.get("returnTo"), "/feed");
  const resetSuccess = searchParams.get("reset") === "success";
  const callbackError = searchParams.get("error") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(callbackError);
  const [unverifiedEmail, setUnverifiedEmail] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (callbackError) setFormError(callbackError);
  }, [callbackError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const errors = validateLoginForm({ email, password });
    setFieldErrors(errors);
    setFormError("");
    setUnverifiedEmail(false);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const { session, profile } = await signInWithSupabase({
        email: email.trim(),
        password,
        remember: rememberMe,
      });
      if (needsOnboarding(session?.user, profile)) {
        router.replace(`/onboarding?returnTo=${encodeURIComponent(returnTo)}`);
      } else {
        router.replace(returnTo);
      }
    } catch (err) {
      const normalized =
        err?.code === "EMAIL_NOT_CONFIRMED" || err?.code === "NETWORK_ERROR" || err?.code === "RATE_LIMITED"
          ? err
          : { code: "INVALID_CREDENTIALS", message: "Invalid email or password. Please check your credentials and try again." };

      const msg = String(err?.message || "").toLowerCase();
      if (normalized.code === "EMAIL_NOT_CONFIRMED" || msg.includes("email not confirmed")) {
        setUnverifiedEmail(true);
        setFormError("Your email address is not verified yet.");
      } else if (msg.includes("network") || msg.includes("failed to fetch")) {
        setFormError("Unable to connect right now. Check your internet connection and try again.");
      } else {
        setFormError(normalized.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[420px]">
      <h1 className="font-display text-[32px] leading-tight font-bold tracking-tight text-[#252525]">
        Welcome back!
      </h1>
      <p className="mt-2 text-sm text-[#4A4A48]">
        Sign in to discover, cook and share your favorite recipes.
      </p>

      {resetSuccess && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#58734B]/30 bg-[#EEF4EC] px-3.5 py-3 text-xs font-medium text-[#3F5C33]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Your password has been updated. Sign in with your new password.</span>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-[#C81E3A]/25 bg-[#FDF2F4] px-3.5 py-3 text-xs font-medium text-[#C81E3A]"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
          {unverifiedEmail && email && (
            <button
              type="button"
              onClick={async () => {
                await authService.resendVerification(email).catch(() => null);
                router.push(
                  `/check-email?mode=verification&email=${encodeURIComponent(email.trim())}`
                );
              }}
              className="mt-2 inline-flex font-semibold underline hover:no-underline"
            >
              Resend verification email
            </button>
          )}
        </div>
      )}

      <div className="mt-6">
        <GoogleAuthButton
          label="Continue with Google"
          returnTo={returnTo}
          disabled={submitting}
          onError={(msg) => setFormError(msg)}
        />
      </div>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E5E2DD]" />
        <span className="text-xs font-medium text-[#6E6C66]">or sign in with email</span>
        <div className="h-px flex-1 bg-[#E5E2DD]" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="login-email" className="text-xs font-semibold text-[#252525]">
            Email address *
          </label>
          <div
            className={`mt-1.5 flex h-12 items-center gap-2 rounded-lg border bg-white px-3 transition-colors focus-within:ring-2 focus-within:ring-[#D65B36]/25 ${
              fieldErrors.email
                ? "border-[var(--rs-status-danger)]"
                : "border-[#E5E2DD] focus-within:border-[#D65B36]"
            }`}
          >
            <Mail className="h-4 w-4 shrink-0 text-[#6E6C66]" aria-hidden="true" />
            <input
              id="login-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#252525] placeholder:text-[#8E8B84] focus:outline-none"
            />
          </div>
          {fieldErrors.email && (
            <p id="login-email-error" role="alert" className="mt-1.5 text-xs font-medium text-[var(--rs-status-danger)]">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
          }}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={fieldErrors.password}
          rightLabel={
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#B84420] hover:underline"
            >
              Forgot password?
            </Link>
          }
        />

        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[#4A4A48]">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-[#E5E2DD] accent-[#B84420]"
          />
          <span>Remember me on this device</span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#B84420] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9E3818] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B84420] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{submitting ? "Signing in..." : "Sign in"}</span>
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#4A4A48]">
        New to RecipeShare?{" "}
        <Link href="/register" className="font-semibold text-[#B84420] hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
