"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Loader2, ShieldAlert } from "lucide-react";
import AuthLayout from "@/layouts/AuthLayout";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { sanitizeReturnUrl } from "@/features/auth/schemas/authSchema";
import { consumePendingReturnTo, needsOnboarding } from "@/features/auth/services/authService";

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { authService, completeLiveSession } = useAuth();

  const [status, setStatus] = useState("processing"); // processing | error
  const [errorTitle, setErrorTitle] = useState("Could not complete authentication");
  const [errorDetail, setErrorDetail] = useState("");

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const hash = typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : "";
        const hashParams = new URLSearchParams(hash);

        const errParam =
          searchParams.get("error") || hashParams.get("error") || "";
        const errDesc =
          searchParams.get("error_description") || hashParams.get("error_description") || "";

        if (errParam) {
          const cancelled = errParam === "access_denied";
          if (active) {
            setStatus("error");
            setErrorTitle(cancelled ? "Sign-in was cancelled" : "Authentication link failed");
            setErrorDetail(
              cancelled
                ? "Google sign-in was cancelled before finishing. You can try again or sign in with email."
                : errDesc || "This link may have expired or already been used."
            );
          }
          return;
        }

        const nextParam = searchParams.get("next") || "";
        const tokenHash = searchParams.get("token_hash") || "";
        const queryType = searchParams.get("type") || "";
        const authCode = searchParams.get("code") || "";

        const hashToken = hashParams.get("access_token") || "";
        const hashRefresh = hashParams.get("refresh_token") || "";
        const hashType = hashParams.get("type") || "";

        const flowType = hashType || queryType || "";
        let session = null;

        if (hashToken) {
          session = {
            access_token: hashToken,
            refresh_token: hashRefresh,
            type: flowType,
          };
        } else if (tokenHash && flowType) {
          session = await authService.verifyOtpTokenHash(tokenHash, flowType);
        } else if (authCode) {
          session = await authService.exchangePkceCode(authCode);
        }

        if (!session?.access_token) {
          if (active) {
            setStatus("error");
            setErrorTitle("Invalid or expired link");
            setErrorDetail(
              "We could not verify this authentication link. Request a new verification or password reset email."
            );
          }
          return;
        }

        // Password recovery sessions stay isolated from persistent login sessions
        if (flowType === "recovery" || nextParam === "/reset-password") {
          authService.saveRecoverySession(session);
          router.replace("/reset-password");
          return;
        }

        const user = session.user || (await authService.getSupabaseUser(session.access_token));
        const enrichedSession = { ...session, user };
        const profile = await completeLiveSession(enrichedSession, { remember: true });

        const rawReturn =
          consumePendingReturnTo() || searchParams.get("returnTo") || nextParam || "/feed";
        const safeReturnTo = sanitizeReturnUrl(rawReturn, "/feed");

        if (needsOnboarding(user, profile)) {
          router.replace(`/onboarding?returnTo=${encodeURIComponent(safeReturnTo)}`);
        } else {
          router.replace(safeReturnTo);
        }
      } catch (err) {
        if (active) {
          setStatus("error");
          setErrorTitle("Authentication could not be completed");
          setErrorDetail(err?.message || "This link may have expired. Please request a fresh link.");
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [authService, completeLiveSession, router, searchParams]);

  if (status === "processing") {
    return (
      <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#E5E2DD] bg-white p-8 text-center shadow-sm">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#B84420]" />
        <h1 className="font-display mt-4 text-xl font-bold text-[#252525]">
          Completing sign-in...
        </h1>
        <p className="mt-1.5 text-xs text-[#6E6C66]">
          Verifying your session securely with RecipeShare.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#E5E2DD] bg-white p-7 shadow-sm sm:p-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#C81E3A]">
        <ShieldAlert className="h-6 w-6" />
      </span>

      <h1 className="font-display mt-5 text-[26px] leading-tight font-bold text-[#252525]">
        {errorTitle}
      </h1>
      <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-[#4A4A48]">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C81E3A]" />
        <span>{errorDetail}</span>
      </p>

      <div className="mt-6 space-y-3">
        <Link
          href="/login"
          className="flex h-12 w-full items-center justify-center rounded-lg bg-[#B84420] text-sm font-semibold text-white hover:bg-[#9E3818]"
        >
          Back to sign in
        </Link>
        <Link
          href="/forgot-password"
          className="flex h-11 w-full items-center justify-center rounded-lg border border-[#E5E2DD] text-sm font-semibold text-[#252525] hover:bg-[#F7F4EE]"
        >
          Request a password reset link
        </Link>
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <AuthLayout variant="centered">
      <Suspense fallback={<div className="py-12 text-sm text-[#6E6C66]">Verifying...</div>}>
        <AuthCallbackContent />
      </Suspense>
    </AuthLayout>
  );
}
