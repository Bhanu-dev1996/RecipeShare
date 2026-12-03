"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, KeyRound, Loader2, Mail } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { validateEmailField } from "@/features/auth/schemas/authSchema";
import { getCooldownRemaining } from "@/features/auth/services/authService";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const { authService } = useAuth();

  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    setCooldown(getCooldownRemaining("recovery"));
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || cooldown > 0) return;

    const emailErr = validateEmailField(email);
    setFieldError(emailErr || "");
    setFormError("");
    if (emailErr) return;

    setSubmitting(true);
    try {
      await authService.requestPasswordReset(email);
      router.push(
        `/check-email?mode=recovery&email=${encodeURIComponent(email.trim())}`
      );
    } catch (err) {
      setFormError(err?.message || "Unable to send reset link right now.");
      setCooldown(getCooldownRemaining("recovery"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#E5E2DD] bg-white p-7 shadow-sm sm:p-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FCEBE5] text-[#B84420]">
        <KeyRound className="h-6 w-6" />
      </span>

      <h1 className="font-display mt-5 text-[28px] leading-tight font-bold text-[#252525] sm:text-[32px]">
        Forgot your password?
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#4A4A48]">
        Enter your registered email address and we&apos;ll send you a password reset link.
      </p>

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
          <label htmlFor="forgot-email" className="text-xs font-semibold text-[#252525]">
            Email address *
          </label>
          <div
            className={`mt-1.5 flex h-12 items-center gap-2 rounded-lg border bg-white px-3 transition-colors focus-within:ring-2 focus-within:ring-[#D65B36]/25 ${
              fieldError
                ? "border-[var(--rs-status-danger)]"
                : "border-[#E5E2DD] focus-within:border-[#D65B36]"
            }`}
          >
            <Mail className="h-4 w-4 shrink-0 text-[#6E6C66]" aria-hidden="true" />
            <input
              id="forgot-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldError) setFieldError("");
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(fieldError)}
              aria-describedby={fieldError ? "forgot-email-error" : undefined}
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#252525] placeholder:text-[#8E8B84] focus:outline-none"
            />
          </div>
          {fieldError && (
            <p id="forgot-email-error" role="alert" className="mt-1.5 text-xs font-medium text-[var(--rs-status-danger)]">
              {fieldError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting || cooldown > 0}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#B84420] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9E3818] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B84420] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>
            {cooldown > 0
              ? `Try again in ${cooldown}s`
              : submitting
              ? "Sending link..."
              : "Send reset link"}
          </span>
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
