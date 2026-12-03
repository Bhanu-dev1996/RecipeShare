"use client";

import { evaluatePasswordStrength } from "@/features/auth/schemas/authSchema";

export default function PasswordStrength({ password = "", compact = false }) {
  if (!password) return null;

  const { score, label, isCommon, checks } = evaluatePasswordStrength(password);

  const barColor =
    score <= 1
      ? "bg-[#C81E3A]"
      : score === 2
      ? "bg-[#D97706]"
      : score === 3
      ? "bg-[#58734B]"
      : "bg-[#3F5C33]";

  const hint = isCommon
    ? "Too common — choose a unique password"
    : !checks.minLength
    ? "Use at least 8 characters"
    : !(checks.hasUpper && checks.hasLower)
    ? "Add uppercase & lowercase letters"
    : !(checks.hasNumber || checks.hasSymbol)
    ? "Add a number or symbol"
    : checks.recommendedLength
    ? "Great password strength"
    : "Good — 12+ chars makes it stronger";

  return (
    <div
      className={`rounded-lg border border-[#E5E2DD] bg-[#FFFDF9] ${
        compact ? "px-3 py-2" : "mt-2 p-3"
      }`}
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="text-[#4A4A48]">{hint}</span>
        <span
          className={`shrink-0 font-semibold ${
            score <= 1 ? "text-[#C81E3A]" : score === 2 ? "text-[#B45309]" : "text-[#58734B]"
          }`}
        >
          {isCommon ? "Common" : label}
        </span>
      </div>

      <div className="mt-1.5 grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              score >= step ? barColor : "bg-[#E5E2DD]"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
