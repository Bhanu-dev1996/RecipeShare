"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";

export default function PasswordInput({
  id,
  name,
  label,
  value,
  onChange,
  placeholder = "Enter password",
  autoComplete = "current-password",
  error = "",
  required = true,
  rightLabel = null,
  compact = false,
}) {
  const [visible, setVisible] = useState(false);
  const errId = `${id}-error`;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-[#252525]">
          {label}
          {required ? " *" : ""}
        </label>
        {rightLabel}
      </div>

      <div
        className={`mt-1 flex items-center gap-2 rounded-lg border bg-white px-3 transition-colors focus-within:ring-2 focus-within:ring-[#D65B36]/25 ${
          compact ? "h-10" : "h-12"
        } ${
          error
            ? "border-[var(--rs-status-danger)] focus-within:border-[var(--rs-status-danger)]"
            : "border-[#E5E2DD] focus-within:border-[#D65B36]"
        }`}
      >
        <Lock className="h-4 w-4 shrink-0 text-[#6E6C66]" aria-hidden="true" />
        <input
          id={id}
          name={name || id}
          type={visible ? "text" : "password"}
          required={required}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#252525] placeholder:text-[#8E8B84] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#6E6C66] hover:bg-[#F5F1EA] hover:text-[#252525] focus-visible:outline-2 focus-visible:outline-[#D65B36]"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {error && (
        <p id={errId} role="alert" className="mt-1 text-[11px] font-medium text-[var(--rs-status-danger)]">
          {error}
        </p>
      )}
    </div>
  );
}
