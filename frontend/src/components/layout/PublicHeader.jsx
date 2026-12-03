"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChefHat, ChevronDown, Menu, X } from "lucide-react";
import ExploreDropdown from "./ExploreDropdown";
import GlobalSearch from "./GlobalSearch";
import { EXPLORE_MENU_ITEMS } from "@/features/explore/exploreConfig";

const CUISINE_ITEMS = [
  { label: "Indian", href: "/cuisines?cuisine=Indian" },
  { label: "Italian", href: "/cuisines?cuisine=Italian" },
  { label: "Chinese", href: "/cuisines?cuisine=Chinese" },
  { label: "Japanese", href: "/cuisines?cuisine=Japanese" },
  { label: "Mexican", href: "/cuisines?cuisine=Mexican" },
  { label: "Mediterranean", href: "/cuisines?cuisine=Mediterranean" },
  { label: "American", href: "/cuisines?cuisine=American" },
  { label: "Thai", href: "/cuisines?cuisine=Thai" },
  { label: "View All Cuisines", href: "/cuisines", highlight: true },
];

export default function PublicHeader() {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState(null); // "explore" | "cuisines" | null
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[var(--rs-border-subtle)] bg-[#FFFDF9]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        {/* Left: Logo + Public Nav */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--rs-brand-primary)] text-white">
              <ChefHat className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-[var(--rs-text-primary)]">
              RecipeShare
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Public navigation">
            <Link
              href="/"
              className={`rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                pathname === "/"
                  ? "bg-[var(--rs-brand-subtle)] text-[var(--rs-brand-text)]"
                  : "text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)] hover:text-[var(--rs-text-primary)]"
              }`}
            >
              Home
            </Link>

            <ExploreDropdown />

            {/* Cuisines Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === "cuisines" ? null : "cuisines"))}
                aria-expanded={openMenu === "cuisines"}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  pathname?.startsWith("/cuisines")
                    ? "bg-[var(--rs-brand-subtle)] text-[var(--rs-brand-text)]"
                    : "text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)] hover:text-[var(--rs-text-primary)]"
                }`}
              >
                Cuisines
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {openMenu === "cuisines" && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setOpenMenu(null)} />
                  <div className="animate-rs-modal absolute left-0 z-40 mt-2 grid w-56 grid-cols-1 gap-0.5 rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-2 shadow-xl">
                    {CUISINE_ITEMS.map((item) => (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setOpenMenu(null)}
                        className={`rounded-lg px-3 py-2 text-sm ${
                          item.highlight
                            ? "mt-1 border-t border-[var(--rs-border-subtle)] pt-2 font-semibold text-[var(--rs-brand-primary)]"
                            : "text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)] hover:text-[var(--rs-text-primary)]"
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>

            <Link
              href="/community"
              className={`rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                pathname?.startsWith("/community")
                  ? "bg-[var(--rs-brand-subtle)] text-[var(--rs-brand-text)]"
                  : "text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)] hover:text-[var(--rs-text-primary)]"
              }`}
            >
              Community
            </Link>
          </nav>
        </div>

        {/* Right: Search Icon, Log in, Join for Free & Mobile Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <GlobalSearch variant="icon" />

          <Link
            href="/login"
            className="hidden h-10 items-center rounded-lg border border-[var(--rs-border-strong)] bg-[var(--rs-bg-surface)] px-4 text-sm font-semibold text-[var(--rs-text-primary)] whitespace-nowrap transition-colors hover:bg-[var(--rs-bg-subtle)] sm:inline-flex"
          >
            Log in
          </Link>

          <Link
            href="/register"
            className="hidden h-10 items-center rounded-lg bg-[var(--rs-brand-primary)] px-4 text-sm font-semibold text-white whitespace-nowrap shadow-xs transition-colors hover:bg-[var(--rs-brand-primary-hover)] sm:inline-flex"
          >
            Join for Free
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label="Toggle public menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Public Mobile Menu */}
      {mobileOpen && (
        <nav
          aria-label="Mobile public navigation"
          className="border-t border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-4 py-4 lg:hidden"
        >
          <div className="space-y-1">
            <Link href="/" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold">
              Home
            </Link>
            <div className="px-3 pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--rs-text-muted)]">
                Explore
              </p>
              <div className="mt-1.5 grid grid-cols-2 gap-1">
                {EXPLORE_MENU_ITEMS.map((item) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
            <Link href="/cuisines" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold">
              Cuisines
            </Link>
            <Link href="/community" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold">
              Community
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--rs-border-subtle)] pt-4">
            <Link
              href="/login"
              className="flex h-10 items-center justify-center rounded-lg border border-[var(--rs-border-strong)] text-sm font-semibold"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="flex h-10 items-center justify-center rounded-lg bg-[var(--rs-brand-primary)] text-sm font-semibold text-white"
            >
              Join for Free
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
