"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Check, Loader2, Sparkles, User, UserCheck, X } from "lucide-react";
import AuthLayout from "@/layouts/AuthLayout";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  sanitizeReturnUrl,
  validateOnboardingForm,
  validateUsernameField,
} from "@/features/auth/schemas/authSchema";

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { authSession, isAuthenticated, authResolved, activeUser, authService, completeLiveSession } =
    useAuth();

  const returnTo = sanitizeReturnUrl(searchParams.get("returnTo"), "/feed");

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState({ state: "idle", message: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (authResolved && !isAuthenticated) {
      router.replace(`/login?returnTo=${encodeURIComponent(returnTo)}`);
    }
  }, [authResolved, isAuthenticated, router, returnTo]);

  useEffect(() => {
    if (!authSession?.access_token) return;
    const meta = authSession.user?.user_metadata || {};
    const suggestedName =
      activeUser?.displayName && !activeUser.displayName.startsWith("cook_")
        ? activeUser.displayName
        : meta.display_name || meta.full_name || meta.name || "";
    const suggestedUsername =
      activeUser?.handle && !activeUser.handle.startsWith("cook_")
        ? activeUser.handle
        : meta.username && !meta.username.startsWith("cook_")
        ? meta.username
        : "";

    setFullName((prev) => prev || suggestedName);
    setUsername((prev) => prev || suggestedUsername);
    if (meta.terms_accepted_at) setAcceptedTerms(true);
  }, [authSession, activeUser]);

  useEffect(() => {
    const clean = username.trim().toLowerCase();
    if (!clean) {
      setUsernameStatus({ state: "idle", message: "" });
      return;
    }
    const formatErr = validateUsernameField(clean);
    if (formatErr) {
      setUsernameStatus({ state: "invalid", message: formatErr });
      return;
    }

    if (activeUser?.handle === clean && !clean.startsWith("cook_")) {
      setUsernameStatus({ state: "available", message: `@${clean} is yours` });
      return;
    }

    let cancelled = false;
    setUsernameStatus({ state: "checking", message: "Checking availability..." });
    const timer = setTimeout(async () => {
      try {
        const res = await authService.checkUsernameAvailability(clean);
        if (cancelled) return;
        if (res.available) {
          setUsernameStatus({ state: "available", message: `@${res.username} is available` });
        } else {
          setUsernameStatus({
            state: "taken",
            message: res.reason || "This username is already taken.",
          });
        }
      } catch {
        if (!cancelled) setUsernameStatus({ state: "idle", message: "" });
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [username, activeUser, authService]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !authSession?.access_token) return;

    const cleanUsername = username.trim().toLowerCase();
    const errors = validateOnboardingForm({
      fullName,
      username: cleanUsername,
      acceptedTerms,
    });
    if (usernameStatus.state === "taken") {
      errors.username = usernameStatus.message || "This username is already taken.";
    }
    setFieldErrors(errors);
    setFormError("");
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await authService.completeOnboarding({
        accessToken: authSession.access_token,
        fullName,
        username: cleanUsername,
      });
      await completeLiveSession(authSession, { remember: true });
      router.replace(returnTo);
    } catch (err) {
      setFormError(err?.message || "Could not complete profile setup. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!authResolved || !isAuthenticated) {
    return (
      <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#E5E2DD] bg-white p-8 text-center shadow-sm">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#B84420]" />
        <p className="mt-3 text-sm text-[#4A4A48]">Preparing profile setup...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#E5E2DD] bg-white p-7 shadow-sm sm:p-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FCEBE5] text-[#B84420]">
        <Sparkles className="h-6 w-6" />
      </span>

      <h1 className="font-display mt-5 text-[28px] leading-tight font-bold text-[#252525] sm:text-[32px]">
        Finish setting up your kitchen.
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[#4A4A48]">
        Choose your chef display name and unique handle before entering RecipeShare.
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
          <label htmlFor="onb-fullname" className="text-xs font-semibold text-[#252525]">
            Display name *
          </label>
          <div
            className={`mt-1.5 flex h-12 items-center gap-2 rounded-lg border bg-white px-3 transition-colors focus-within:ring-2 focus-within:ring-[#D65B36]/25 ${
              fieldErrors.fullName
                ? "border-[var(--rs-status-danger)]"
                : "border-[#E5E2DD] focus-within:border-[#D65B36]"
            }`}
          >
            <User className="h-4 w-4 shrink-0 text-[#6E6C66]" aria-hidden="true" />
            <input
              id="onb-fullname"
              name="fullName"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: "" }));
              }}
              placeholder="Maya Lin"
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#252525] placeholder:text-[#8E8B84] focus:outline-none"
            />
          </div>
          {fieldErrors.fullName && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rs-status-danger)]">
              {fieldErrors.fullName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="onb-username" className="text-xs font-semibold text-[#252525]">
            Username *
          </label>
          <div
            className={`mt-1.5 flex h-12 items-center gap-2 rounded-lg border bg-white px-3 transition-colors focus-within:ring-2 focus-within:ring-[#D65B36]/25 ${
              fieldErrors.username || usernameStatus.state === "taken"
                ? "border-[var(--rs-status-danger)]"
                : "border-[#E5E2DD] focus-within:border-[#D65B36]"
            }`}
          >
            <UserCheck className="h-4 w-4 shrink-0 text-[#6E6C66]" aria-hidden="true" />
            <input
              id="onb-username"
              name="username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""));
                if (fieldErrors.username) setFieldErrors((p) => ({ ...p, username: "" }));
              }}
              placeholder="maya_cooks"
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#252525] placeholder:text-[#8E8B84] focus:outline-none"
            />
            {usernameStatus.state === "checking" && (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#6E6C66]" />
            )}
            {usernameStatus.state === "available" && (
              <Check className="h-4 w-4 shrink-0 text-[#58734B]" />
            )}
            {usernameStatus.state === "taken" && (
              <X className="h-4 w-4 shrink-0 text-[#C81E3A]" />
            )}
          </div>
          {fieldErrors.username ? (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rs-status-danger)]">
              {fieldErrors.username}
            </p>
          ) : usernameStatus.message ? (
            <p
              className={`mt-1.5 text-xs font-medium ${
                usernameStatus.state === "available"
                  ? "text-[#58734B]"
                  : usernameStatus.state === "checking"
                  ? "text-[#6E6C66]"
                  : "text-[var(--rs-status-danger)]"
              }`}
            >
              {usernameStatus.message}
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-[#6E6C66]">
              3–30 characters: lowercase letters, numbers, or underscores.
            </p>
          )}
        </div>

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#4A4A48]">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                if (fieldErrors.acceptedTerms) setFieldErrors((p) => ({ ...p, acceptedTerms: "" }));
              }}
              className="mt-0.5 h-4 w-4 rounded border-[#E5E2DD] accent-[#B84420]"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="font-semibold text-[#B84420] hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="font-semibold text-[#B84420] hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {fieldErrors.acceptedTerms && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--rs-status-danger)]">
              {fieldErrors.acceptedTerms}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#B84420] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9E3818] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{submitting ? "Saving profile..." : "Continue to RecipeShare"}</span>
        </button>
      </form>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <AuthLayout variant="centered">
      <Suspense fallback={<div className="py-12 text-sm text-[#6E6C66]">Loading onboarding...</div>}>
        <OnboardingContent />
      </Suspense>
    </AuthLayout>
  );
}
