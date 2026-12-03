"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, ChefHat, Home, Plus } from "lucide-react";
import ExploreDropdown from "./ExploreDropdown";
import GlobalSearch from "./GlobalSearch";
import NotificationDropdown from "./NotificationDropdown";
import ProfileDropdown from "./ProfileDropdown";

export default function AuthenticatedHeader() {
  const pathname = usePathname();

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[var(--rs-border-subtle)] bg-[#FFFDF9]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        {/* Left: Brand -> /feed + Global Search */}
        <div className="flex min-w-0 items-center gap-4">
          <Link href="/feed" className="flex shrink-0 items-center gap-2 whitespace-nowrap">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--rs-brand-primary)] text-white">
              <ChefHat className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[var(--rs-text-primary)] sm:text-xl">
              RecipeShare
            </span>
          </Link>

          <div className="hidden md:block">
            <GlobalSearch variant="bar" />
          </div>
        </div>

        {/* Center: Authenticated Nav Links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Authenticated navigation">
          <Link
            href="/feed"
            aria-current={pathname === "/feed" ? "page" : undefined}
            className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors ${
              pathname === "/feed"
                ? "bg-[var(--rs-brand-subtle)] text-[var(--rs-brand-text)]"
                : "text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)] hover:text-[var(--rs-text-primary)]"
            }`}
          >
            <Home className="h-4 w-4 shrink-0" />
            Home Feed
          </Link>

          <ExploreDropdown showIcon />

          <Link
            href="/saved"
            aria-current={pathname === "/saved" ? "page" : undefined}
            className={`inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors ${
              pathname === "/saved"
                ? "bg-[var(--rs-brand-subtle)] text-[var(--rs-brand-text)]"
                : "text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)] hover:text-[var(--rs-text-primary)]"
            }`}
          >
            <Bookmark className="h-4 w-4 shrink-0" />
            Saved Recipes
          </Link>
        </nav>

        {/* Right: Mobile Search Icon, Notifications, Create Recipe CTA & Profile */}
        <div className="flex shrink-0 items-center gap-2">
          <div className="md:hidden">
            <GlobalSearch variant="icon" />
          </div>

          <NotificationDropdown />

          <Link
            href="/recipes/create"
            className="hidden h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[var(--rs-brand-primary)] px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[var(--rs-brand-primary-hover)] sm:inline-flex"
          >
            <Plus className="h-4 w-4 shrink-0" />
            Create Recipe
          </Link>

          <ProfileDropdown />
        </div>
      </div>
    </header>
  );
}
