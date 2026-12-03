"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChefHat, LogIn, UserPlus, X } from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";
import { sanitizeReturnUrl } from "@/features/auth/schemas/authSchema";

export default function AuthModal() {
  const pathname = usePathname();
  const { isAuthModalOpen, setIsAuthModalOpen } = useAppStore();

  if (!isAuthModalOpen) return null;

  const returnTo = sanitizeReturnUrl(pathname || "/", "/feed");
  const qs = `?returnTo=${encodeURIComponent(returnTo)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={() => setIsAuthModalOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Account authentication prompt"
    >
      <div
        className="animate-rs-modal w-full max-w-sm rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--rs-brand-primary)] text-white">
              <ChefHat className="h-5 w-5" />
            </span>
            <h2 className="font-display text-lg font-bold text-[var(--rs-text-primary)]">
              Chef Account Required
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(false)}
            className="rounded-lg p-1.5 text-[var(--rs-text-muted)] hover:bg-[var(--rs-bg-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm text-[var(--rs-text-secondary)]">
          Log in or join for free to publish recipes, save favorites, comment, or report content.
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            href={`/login${qs}`}
            onClick={() => setIsAuthModalOpen(false)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#B84420] text-sm font-semibold text-white hover:bg-[#9E3818]"
          >
            <LogIn className="h-4 w-4" />
            Log in
          </Link>
          <Link
            href={`/register${qs}`}
            onClick={() => setIsAuthModalOpen(false)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[var(--rs-border-strong)] text-sm font-semibold text-[var(--rs-text-primary)] hover:bg-[var(--rs-bg-subtle)]"
          >
            <UserPlus className="h-4 w-4" />
            Join for Free
          </Link>
          <Link
            href="/forgot-password"
            onClick={() => setIsAuthModalOpen(false)}
            className="mt-1 text-center text-xs font-semibold text-[var(--rs-brand-primary)] hover:underline"
          >
            Forgot password? Reset here
          </Link>
        </div>
      </div>
    </div>
  );
}
