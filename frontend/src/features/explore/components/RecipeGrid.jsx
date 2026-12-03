"use client";

import Link from "next/link";
import { RefreshCw, Utensils, X } from "lucide-react";
import RecipeCard from "@/components/domain/RecipeCard";
import { EXPLORE_MENU_ITEMS, SORT_OPTIONS } from "@/features/explore/exploreConfig";
import Pagination from "./Pagination";

function ExploreSkeletonGrid() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div key={idx} className="overflow-hidden rounded-2xl border border-[#E5E2DD] bg-white">
          <div className="rs-shimmer aspect-[4/3] w-full bg-[#F5F1EA]" />
          <div className="space-y-3 p-4">
            <div className="rs-shimmer h-3 w-20 rounded bg-[#F5F1EA]" />
            <div className="rs-shimmer h-5 w-4/5 rounded bg-[#F5F1EA]" />
            <div className="rs-shimmer h-4 w-1/2 rounded bg-[#F5F1EA]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function RecipeGrid({
  items,
  total,
  loading,
  isRefreshing,
  error,
  filters,
  pageSize,
  onSortChange,
  onRemoveChip,
  onClearOptional,
  onPageChange,
  onRetry,
}) {
  const startIdx = total === 0 ? 0 : (filters.page - 1) * pageSize + 1;
  const endIdx = Math.min(total, filters.page * pageSize);

  const removableChips = [
    ...(filters.q ? [{ key: "q", label: `Search: "${filters.q}"` }] : []),
    ...filters.cuisines.map((c) => ({ key: "cuisine", value: c, label: c })),
    ...filters.dietary.map((d) => ({ key: "dietary", value: d, label: d })),
    ...filters.difficulties.map((d) => ({
      key: "difficulty",
      value: d,
      label: d.charAt(0).toUpperCase() + d.slice(1),
    })),
    ...(filters.maxTime > 0 ? [{ key: "maxTime", label: `≤ ${filters.maxTime} min` }] : []),
  ];

  return (
    <div className="min-w-0">
      {/* Top Toolbar: Result count + Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAE3D8] bg-white px-4 py-3 shadow-[0_1px_4px_rgba(37,37,37,0.03)]">
        <p className="text-sm text-[#4A4A48]">
          {loading ? (
            "Loading recipes..."
          ) : total === 0 ? (
            "0 matching recipes"
          ) : (
            <>
              Showing <span className="font-bold text-[#252525] tabular-nums">{startIdx}–{endIdx}</span> of{" "}
              <span className="font-bold text-[#252525] tabular-nums">{total}</span> recipes
            </>
          )}
        </p>

        <div className="flex items-center gap-2">
          <label htmlFor="explore-sort" className="text-xs font-semibold text-[#6E6C66]">
            Sort by
          </label>
          <select
            id="explore-sort"
            value={filters.sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="h-9 rounded-lg border border-[#D4CBC0] bg-[#FFFDF9] px-3 text-xs font-semibold text-[#252525] focus:border-[#B84420] focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filter Chips */}
      {removableChips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {removableChips.map((chip) => (
            <button
              key={`${chip.key}-${chip.value || chip.label}`}
              type="button"
              onClick={() => onRemoveChip(chip.key, chip.value)}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#D4CBC0] bg-white px-3 text-xs font-medium text-[#252525] hover:bg-[#FCEBE5] hover:text-[#B84420]"
            >
              <span>{chip.label}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={onClearOptional}
            className="text-xs font-semibold text-[#B84420] hover:underline"
          >
            Clear optional
          </button>
        </div>
      )}

      {/* Results Area */}
      <div className={`mt-6 transition-opacity duration-150 ${isRefreshing ? "opacity-65" : "opacity-100"}`}>
        {loading && items.length === 0 ? (
          <ExploreSkeletonGrid />
        ) : error ? (
          <div className="rounded-2xl border border-[#EAE4DA] bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#4A4A48]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-[#D4CBC0] bg-white px-4 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D4CBC0] bg-white p-10 text-center">
            <Utensils className="mx-auto h-8 w-8 text-[#B84420]" aria-hidden="true" />
            <h2 className="font-display mt-3 text-xl font-bold text-[#252525]">
              No matching recipes found
            </h2>
            <p className="mt-1 text-sm text-[#4A4A48]">
              Try clearing optional filters or exploring another recipe collection below.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {removableChips.length > 0 && (
                <button
                  type="button"
                  onClick={onClearOptional}
                  className="h-10 rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
                >
                  Clear optional filters
                </button>
              )}
              {EXPLORE_MENU_ITEMS.slice(0, 5).map((alt) => (
                <Link
                  key={alt.key}
                  href={alt.href}
                  className="inline-flex h-10 items-center rounded-lg border border-[#D4CBC0] bg-white px-3.5 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
                >
                  {alt.label}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((recipe, idx) => (
              <RecipeCard key={recipe.id} recipe={recipe} index={idx} />
            ))}
          </div>
        )}
      </div>

      <Pagination
        page={filters.page}
        total={total}
        pageSize={pageSize}
        onPageChange={onPageChange}
      />
    </div>
  );
}
