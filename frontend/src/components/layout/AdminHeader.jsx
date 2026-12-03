"use client";

import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import ProfileDropdown from "./ProfileDropdown";

export default function AdminHeader() {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[var(--rs-border-subtle)] bg-[#FFFDF9]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--rs-brand-subtle)] px-3 py-1.5 text-sm font-bold text-[var(--rs-brand-text)]"
          >
            <ShieldCheck className="h-4 w-4" />
            RecipeShare Admin
          </Link>
          <span className="hidden text-xs font-medium text-[var(--rs-text-muted)] sm:inline">
            Moderation &amp; Trust Console
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/feed"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--rs-border-subtle)] px-3 text-xs font-semibold text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to App
          </Link>
          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
}
