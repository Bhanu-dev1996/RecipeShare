"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Compass, Home, Plus, User } from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";

export default function MobileNavigation() {
  const pathname = usePathname();
  const { activeUser } = useAppStore();

  const items = [
    { href: "/feed", label: "Feed", icon: Home },
    { href: "/explore", label: "Explore", icon: Compass },
    { href: "/recipes/create", label: "Create", icon: Plus, primary: true },
    { href: "/saved", label: "Saved", icon: Bookmark },
    { href: `/u/${activeUser?.handle || "maya_cooks"}`, label: "Profile", icon: User },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[var(--rs-border-subtle)] bg-[#FFFDF9]/95 backdrop-blur-sm lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          if (item.primary) {
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label="Create Recipe"
                className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--rs-brand-primary)] text-white shadow-sm"
              >
                <Icon className="h-5 w-5" />
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                active ? "text-[var(--rs-brand-primary)]" : "text-[var(--rs-text-muted)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
