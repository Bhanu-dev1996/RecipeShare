"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, Check, Loader2, Mail, User, UserCheck, X } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  sanitizeReturnUrl,
  validateRegisterForm,
  validateUsernameField,
} from "@/features/auth/schemas/authSchema";
import { needsOnboarding } from "@/features/auth/services/authService";
import GoogleAuthButton from "./GoogleAuthButton";
import PasswordInput from "./PasswordInput";
import PasswordStrength from "./PasswordStrength";

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signUpWithSupabase, authService } = useAuth();

  const returnTo = sanitizeReturnUrl(searchParams.get("returnTo"), "/feed");

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [usernameStatus, setUsernameStatus] = useState({ state: "idle", message: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const clean = username.trim().toLowerCase();
    if (!clean) {
      setUsernameStatus({ state: "idle", message: "" });
      return;
    }
    const formatError = validateUsernameField(clean);
    if (formatError) {
      setUsernameStatus({ state: "invalid", message: formatError });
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
  }, [username, authService]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const normalizedUsername = username.trim().toLowerCase();
    const errors = validateRegisterForm({
      fullName,
      username: normalizedUsername,
      email,
      password,
      confirmPassword,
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
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const res = await signUpWithSupabase({
        email: email.trim(),
        password,
        username: normalizedUsername,
        displayName: fullName.trim(),
        redirectTo: origin ? `${origin}/auth/callback` : undefined,
        termsAcceptedAt: new Date().toISOString(),
      });

      if (res?.access_token) {
        if (needsOnboarding(res.user, res.profile)) {
          router.replace(`/onboarding?returnTo=${encodeURIComponent(returnTo)}`);
        } else {
          router.replace(returnTo);
        }
      } else {
        router.push(
          `/check-email?mode=verification&email=${encodeURIComponent(email.trim())}`
        );
      }
    } catch (err) {
      const msg = String(err?.message || "").toLowerCase();
      if (msg.includes("network") || msg.includes("failed to fetch")) {
        setFormError("Unable to connect right now. Check your internet connection and try again.");
      } else {
        // Avoid exposing whether an email already exists when registration fails
        router.push(
          `/check-email?mode=verification&email=${encodeURIComponent(email.trim())}`
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[440px]">
      <h1 className="font-display text-[26px] leading-tight font-bold tracking-tight text-[#252525] sm:text-[30px]">
        Join the food community.
      </h1>
      <p className="mt-1 text-sm text-[#4A4A48]">
        Create your free account and start your culinary journey.
      </p>

      {formError && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-[#C81E3A]/25 bg-[#FDF2F4] px-3 py-2 text-xs font-medium text-[#C81E3A]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div className="mt-3.5">
        <GoogleAuthButton
          label="Sign up with Google"
          returnTo={returnTo}
          disabled={submitting}
          compact
          onError={(msg) => setFormError(msg)}
        />
      </div>

      <div className="my-3 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E5E2DD]" />
        <span className="text-xs font-medium text-[#6E6C66]">or register with email</span>
        <div className="h-px flex-1 bg-[#E5E2DD]" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-fullname" className="text-xs font-semibold text-[#252525]">
              Full name *
            </label>
            <div
              className={`mt-1 flex h-10 items-center gap-2 rounded-lg border bg-white px-3 transition-colors focus-within:ring-2 focus-within:ring-[#D65B36]/25 ${
                fieldErrors.fullName
                  ? "border-[var(--rs-status-danger)]"
                  : "border-[#E5E2DD] focus-within:border-[#D65B36]"
              }`}
            >
              <User className="h-4 w-4 shrink-0 text-[#6E6C66]" aria-hidden="true" />
              <input
                id="reg-fullname"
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
                aria-invalid={Boolean(fieldErrors.fullName)}
                aria-describedby={fieldErrors.fullName ? "reg-fullname-error" : undefined}
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#252525] placeholder:text-[#8E8B84] focus:outline-none"
              />
            </div>
            {fieldErrors.fullName && (
              <p id="reg-fullname-error" role="alert" className="mt-1 text-[11px] font-medium text-[var(--rs-status-danger)]">
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-username" className="text-xs font-semibold text-[#252525]">
              Username *
            </label>
            <div
              className={`mt-1 flex h-10 items-center gap-2 rounded-lg border bg-white px-3 transition-colors focus-within:ring-2 focus-within:ring-[#D65B36]/25 ${
                fieldErrors.username || usernameStatus.state === "taken"
                  ? "border-[var(--rs-status-danger)]"
                  : "border-[#E5E2DD] focus-within:border-[#D65B36]"
              }`}
            >
              <UserCheck className="h-4 w-4 shrink-0 text-[#6E6C66]" aria-hidden="true" />
              <input
                id="reg-username"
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
                aria-invalid={Boolean(fieldErrors.username || usernameStatus.state === "taken")}
                aria-describedby="reg-username-hint"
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
              <p id="reg-username-hint" role="alert" className="mt-1 text-[11px] font-medium text-[var(--rs-status-danger)]">
                {fieldErrors.username}
              </p>
            ) : usernameStatus.message ? (
              <p
                id="reg-username-hint"
                className={`mt-1 text-[11px] font-medium ${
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
              <p id="reg-username-hint" className="mt-1 text-[11px] text-[#6E6C66]">
                3–30 chars (a-z, 0-9, _)
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="reg-email" className="text-xs font-semibold text-[#252525]">
            Email address *
          </label>
          <div
            className={`mt-1 flex h-10 items-center gap-2 rounded-lg border bg-white px-3 transition-colors focus-within:ring-2 focus-within:ring-[#D65B36]/25 ${
              fieldErrors.email
                ? "border-[var(--rs-status-danger)]"
                : "border-[#E5E2DD] focus-within:border-[#D65B36]"
            }`}
          >
            <Mail className="h-4 w-4 shrink-0 text-[#6E6C66]" aria-hidden="true" />
            <input
              id="reg-email"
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
              aria-describedby={fieldErrors.email ? "reg-email-error" : undefined}
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#252525] placeholder:text-[#8E8B84] focus:outline-none"
            />
          </div>
          {fieldErrors.email && (
            <p id="reg-email-error" role="alert" className="mt-1 text-[11px] font-medium text-[var(--rs-status-danger)]">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <PasswordInput
            id="reg-password"
            name="password"
            label="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
            }}
            placeholder="Min 8 chars"
            autoComplete="new-password"
            error={fieldErrors.password}
            compact
          />

          <PasswordInput
            id="reg-confirm-password"
            name="confirmPassword"
            label="Confirm password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirmPassword) setFieldErrors((p) => ({ ...p, confirmPassword: "" }));
            }}
            placeholder="Re-enter password"
            autoComplete="new-password"
            error={fieldErrors.confirmPassword}
            compact
          />
        </div>

        <PasswordStrength password={password} compact />

        <div>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-[#4A4A48]">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                if (fieldErrors.acceptedTerms) setFieldErrors((p) => ({ ...p, acceptedTerms: "" }));
              }}
              className="h-4 w-4 rounded border-[#E5E2DD] accent-[#B84420]"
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
            <p role="alert" className="mt-1 text-[11px] font-medium text-[var(--rs-status-danger)]">
              {fieldErrors.acceptedTerms}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#B84420] text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9E3818] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B84420] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{submitting ? "Creating account..." : "Create account"}</span>
        </button>
      </form>

      <p className="mt-3 text-center text-sm text-[#4A4A48]">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#B84420] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
