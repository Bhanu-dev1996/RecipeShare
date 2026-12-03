"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, Info, Search, SlidersHorizontal, X } from "lucide-react";
import { EXPLORE_MENU_ITEMS } from "@/features/explore/exploreConfig";

export default function ExploreHero({
  activeConfig,
  query,
  onQueryChange,
  onQuerySubmit,
  onOpenMobileFilters,
  activeFilterCount = 0,
}) {
  const [draftQuery, setDraftQuery] = useState(query || "");

  useEffect(() => {
    setDraftQuery(query || "");
  }, [query]);

  useEffect(() => {
    const trimmed = draftQuery.trim();
    if (trimmed === (query || "")) return;
    const timer = setTimeout(() => {
      onQueryChange(trimmed);
    }, 320);
    return () => clearTimeout(timer);
  }, [draftQuery, query, onQueryChange]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onQuerySubmit(draftQuery.trim());
  };

  return (
    <section
      className="border-b border-[#EAE3D8] px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
      style={{
        background:
          "linear-gradient(180deg, #FAF4EB 0%, #FFFDF9 100%)",
      }}
    >
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#6E6C66]">
          <Link href="/" className="hover:text-[#B84420] hover:underline">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link href="/explore" className="hover:text-[#B84420] hover:underline">
            Explore
          </Link>
          {activeConfig.key !== "all" && (
            <>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-semibold text-[#252525]">{activeConfig.label}</span>
            </>
          )}
        </nav>

        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-[#FCEBE5] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#B84420]">
              {activeConfig.label}
            </span>
            <h1 className="font-display mt-2.5 text-3xl font-bold tracking-tight text-[#252525] sm:text-4xl">
              {activeConfig.heading}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#55524B] sm:text-base">
              {activeConfig.description}
            </p>
            {activeConfig.collectionNote && (
              <p className="mt-3 inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#E7DFD2] bg-white/90 px-3.5 py-2 text-xs text-[#4A4A48] shadow-2xs">
                <Info className="h-3.5 w-3.5 shrink-0 text-[#B84420]" aria-hidden="true" />
                <span>{activeConfig.collectionNote}</span>
                {activeConfig.key === "healthy" && (
                  <Link href="/disclaimer" className="ml-1 font-semibold text-[#B84420] underline">
                    Food Safety Disclaimer
                  </Link>
                )}
              </p>
            )}
          </div>

          {/* Search Bar + Mobile Filter Trigger */}
          <div className="flex w-full items-center gap-2.5 lg:w-auto">
            <form
              onSubmit={handleSubmit}
              role="search"
              aria-label={`Search within ${activeConfig.label}`}
              className="flex h-12 flex-1 items-center gap-2 rounded-xl border border-[#D4CBC0] bg-white px-3.5 shadow-sm transition-colors focus-within:border-[#B84420] lg:w-96"
            >
              <Search className="h-4 w-4 shrink-0 text-[#B84420]" aria-hidden="true" />
              <label htmlFor="explore-search-input" className="sr-only">
                Search within {activeConfig.label}
              </label>
              <input
                id="explore-search-input"
                type="search"
                value={draftQuery}
                onChange={(e) => setDraftQuery(e.target.value)}
                placeholder={`Search ${activeConfig.label.toLowerCase()}...`}
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#252525] placeholder:text-[#8E8B84] focus:outline-none"
              />
              {draftQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftQuery("");
                    onQuerySubmit("");
                  }}
                  aria-label="Clear search"
                  className="rounded-md p-1 text-[#6E6C66] hover:bg-[#F5F1EA]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>

            <button
              type="button"
              onClick={onOpenMobileFilters}
              className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-xl border border-[#D4CBC0] bg-white px-4 text-xs font-semibold text-[#252525] shadow-sm hover:bg-[#F5F1EA] lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#B84420]" aria-hidden="true" />
              Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-[#B84420] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Category / Collection Quick Pills */}
        <div
          className="mt-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Explore collections and categories"
        >
          {EXPLORE_MENU_ITEMS.map((item) => {
            const active = activeConfig.key === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-9 shrink-0 items-center rounded-full px-4 text-xs font-semibold transition-all ${
                  active
                    ? "bg-[#B84420] text-white shadow-xs"
                    : "border border-[#E5DDD0] bg-white text-[#4A4A48] hover:border-[#D65B36]/50 hover:bg-[#FCEBE5]/40 hover:text-[#B84420]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
