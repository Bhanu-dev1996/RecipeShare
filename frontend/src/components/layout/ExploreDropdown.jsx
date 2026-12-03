"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronDown, Compass } from "lucide-react";
import {
  EXPLORE_MENU_ITEMS,
  resolveActiveExploreItem,
} from "@/features/explore/exploreConfig";

function ExploreDropdownInner({ showIcon = false }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const containerRef = useRef(null);
  const itemRefs = useRef([]);

  const isExploreRoute = pathname === "/explore" || pathname?.startsWith("/explore/");
  const activeItem = isExploreRoute
    ? resolveActiveExploreItem({
        collection: searchParams.get("collection") || "",
        category: searchParams.get("category") || searchParams.get("course") || "",
        sort: searchParams.get("sort") || "",
      })
    : null;

  useEffect(() => {
    setOpen(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const focusItem = (index) => {
    const items = itemRefs.current.filter(Boolean);
    if (items.length === 0) return;
    const clamped = (index + items.length) % items.length;
    items[clamped]?.focus();
  };

  const handleTriggerKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => focusItem(0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => focusItem(EXPLORE_MENU_ITEMS.length - 1));
    }
  };

  const handleItemKeyDown = (e, idx) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusItem(idx + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusItem(idx - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusItem(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusItem(EXPLORE_MENU_ITEMS.length - 1);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={handleTriggerKeyDown}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D65B36] ${
          isExploreRoute
            ? "bg-[var(--rs-brand-subtle)] text-[var(--rs-brand-text)]"
            : "text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)] hover:text-[var(--rs-text-primary)]"
        }`}
      >
        {showIcon && <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />}
        <span>Explore</span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Explore recipe categories and collections"
          className="animate-rs-modal absolute left-0 z-50 mt-2 grid w-64 grid-cols-1 gap-0.5 rounded-xl border border-[#EAE4DA] bg-white p-2 shadow-xl"
        >
          {EXPLORE_MENU_ITEMS.map((item, idx) => {
            const isActive = activeItem?.key === item.key;
            return (
              <Link
                key={item.key}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                href={item.href}
                role="menuitem"
                aria-current={isActive ? "page" : undefined}
                onClick={() => setOpen(false)}
                onKeyDown={(e) => handleItemKeyDown(e, idx)}
                className={`rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#D65B36] ${
                  isActive
                    ? "bg-[#FCEBE5] font-semibold text-[#B84420]"
                    : "text-[#4A4A48] hover:bg-[#F5F1EA] hover:text-[#252525]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ExploreDropdown({ showIcon = false }) {
  return (
    <Suspense
      fallback={
        <Link
          href="/explore"
          className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-[var(--rs-text-secondary)]"
        >
          {showIcon && <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />}
          Explore
        </Link>
      }
    >
      <ExploreDropdownInner showIcon={showIcon} />
    </Suspense>
  );
}
