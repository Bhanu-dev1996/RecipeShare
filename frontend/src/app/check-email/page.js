"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail, RefreshCw } from "lucide-react";
import AuthLayout from "@/layouts/AuthLayout";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getCooldownRemaining } from "@/features/auth/services/authService";

function CheckEmailContent() {
  const searchParams = useSearchParams();
  const { authService } = useAuth();

  const mode = searchParams.get("mode") === "recovery" ? "recovery" : "verification";
  const email = searchParams.get("email") || "";
  const cooldownKey = mode === "recovery" ? "recovery" : "verification";

  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const [resentMessage, setResentMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setCooldown(getCooldownRemaining(cooldownKey));
  }, [cooldownKey]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (!email || resending || cooldown > 0) return;
    setResending(true);
    setError("");
    setResentMessage("");
    try {
      if (mode === "recovery") {
        await authService.requestPasswordReset(email);
        setResentMessage(
          "If an account exists for that email, a fresh reset link has been sent."
        );
      } else {
        await authService.resendVerification(email);
        setResentMessage("A new verification email has been sent to your inbox.");
      }
      setCooldown(60);
    } catch (err) {
      setError(err?.message || "Could not resend email right now. Please try again shortly.");
      setCooldown(getCooldownRemaining(cooldownKey));
    } finally {
      setResending(false);
    }
  };

  const changeEmailHref = mode === "recovery" ? "/forgot-password" : "/register";

  return (
    <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#E5E2DD] bg-white p-7 shadow-sm sm:p-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FCEBE5] text-[#B84420]">
        <Mail className="h-6 w-6" />
      </span>

      <h1 className="font-display mt-5 text-[28px] leading-tight font-bold text-[#252525] sm:text-[32px]">
        Check your email.
      </h1>

      <p className="mt-2.5 text-sm leading-relaxed text-[#4A4A48]">
        {mode === "recovery"
          ? "If an account exists for the email address you entered, you'll receive a password reset link shortly."
          : "Check your inbox for a link to verify your email address."}
      </p>

      {email && (
        <div className="mt-4 rounded-lg border border-[#E5E2DD] bg-[#FFFDF9] px-3.5 py-2.5 text-xs text-[#4A4A48]">
          Sent to <span className="font-semibold text-[#252525]">{email}</span>
        </div>
      )}

      {resentMessage && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-lg border border-[#58734B]/30 bg-[#EEF4EC] px-3.5 py-2.5 text-xs font-medium text-[#3F5C33]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{resentMessage}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-[#C81E3A]/25 bg-[#FDF2F4] px-3.5 py-2.5 text-xs font-medium text-[#C81E3A]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {email && (
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || cooldown > 0}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#E5E2DD] bg-white px-4 text-sm font-semibold text-[#252525] transition-colors hover:bg-[#F7F4EE] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {resending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>
              {cooldown > 0
                ? `Resend email in ${cooldown}s`
                : resending
                ? "Sending..."
                : "Resend email"}
            </span>
          </button>
        )}

        <Link
          href="/login"
          className="flex h-12 w-full items-center justify-center rounded-lg bg-[#B84420] text-sm font-semibold text-white transition-colors hover:bg-[#9E3818]"
        >
          Back to sign in
        </Link>
      </div>

      <p className="mt-5 text-center text-xs text-[#6E6C66]">
        Didn&apos;t receive it? Check spam or{" "}
        <Link href={changeEmailHref} className="inline-flex items-center gap-1 font-semibold text-[#B84420] hover:underline">
          <ArrowLeft className="h-3 w-3" />
          use a different email address
        </Link>
      </p>
    </div>
  );
}

export default function CheckEmailPage() {
  return (
    <AuthLayout variant="centered">
      <Suspense fallback={<div className="py-12 text-sm text-[#6E6C66]">Loading...</div>}>
        <CheckEmailContent />
      </Suspense>
    </AuthLayout>
  );
}
