"use client";

import { CheckCircle2, X } from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";

export default function ToastViewport() {
  const { toasts, dismissToast } = useAppStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print pointer-events-none fixed bottom-5 right-5 z-50 flex flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-rs-rise pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] px-4 py-3 text-sm font-medium text-[var(--rs-text-primary)] shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-[var(--rs-status-success)]" />
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="ml-1 rounded-md p-0.5 text-[var(--rs-text-muted)] hover:bg-[var(--rs-bg-subtle)]"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
