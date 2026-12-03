"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bookmark,
  ChefHat,
  ChevronDown,
  FileText,
  HelpCircle,
  LogOut,
  Settings,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";

export default function ProfileDropdown() {
  const router = useRouter();
  const { activeUser, signOut } = useAppStore();
  const [open, setOpen] = useState(false);

  const isMod = activeUser?.role === "ADMIN" || activeUser?.role === "MODERATOR";
  const profileBase = `/u/${encodeURIComponent(activeUser?.handle || "")}`;

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Profile menu"
        className="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-2 text-sm font-medium text-[var(--rs-text-primary)] transition-colors hover:bg-[var(--rs-bg-subtle)]"
      >
        <img
          src={activeUser.avatarUrl}
          alt={activeUser.displayName}
          className="h-7 w-7 rounded-full object-cover"
        />
        <span className="hidden max-w-[100px] truncate text-xs font-semibold xl:inline">
          @{activeUser.handle}
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-[var(--rs-text-muted)]" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            role="menu"
            className="animate-rs-modal absolute right-0 z-50 mt-2 w-60 rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-1.5 shadow-xl"
          >
            <div className="border-b border-[var(--rs-border-subtle)] px-3 py-2.5">
              <p className="truncate text-sm font-bold text-[var(--rs-text-primary)]">
                {activeUser.displayName}
              </p>
              <p className="truncate text-xs text-[var(--rs-text-muted)]">@{activeUser.handle}</p>
            </div>

            <div className="space-y-0.5 py-1.5 text-sm">
              <Link
                href={profileBase}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
              >
                <User className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                My Profile
              </Link>
              <Link
                href={`${profileBase}?tab=published`}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
              >
                <ChefHat className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                My Recipes
              </Link>
              <Link
                href={`${profileBase}?tab=drafts`}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
              >
                <FileText className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                Draft Recipes
              </Link>
              <Link
                href="/saved"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
              >
                <Bookmark className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                Saved Recipes
              </Link>
              <Link
                href="/community"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
              >
                <Users className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                Following
              </Link>
              <Link
                href="/settings"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
              >
                <Settings className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                Settings
              </Link>
              <Link
                href="/help"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
              >
                <HelpCircle className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                Help &amp; Support
              </Link>
              {isMod && (
                <Link
                  href="/admin"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 font-medium text-[var(--rs-brand-text)] hover:bg-[var(--rs-brand-subtle)]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin Dashboard
                </Link>
              )}
            </div>

            <div className="border-t border-[var(--rs-border-subtle)] pt-1">
              <button
                type="button"
                role="menuitem"
                onClick={async () => {
                  await signOut();
                  setOpen(false);
                  router.push("/");
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-[var(--rs-status-danger)] hover:bg-[var(--rs-status-danger-bg)]"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
