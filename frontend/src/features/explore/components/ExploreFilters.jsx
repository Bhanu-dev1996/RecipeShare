"use client";

import { useEffect } from "react";
import { Check, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import {
  CUISINE_FILTERS,
  DIETARY_FILTERS,
  DIFFICULTY_FILTERS,
  MAX_TIME_FILTERS,
} from "@/features/explore/exploreConfig";

function FilterGroup({ title, children }) {
  return (
    <fieldset className="border-t border-[#EFE8DC] pt-4 first:border-t-0 first:pt-0">
      <legend className="text-[11px] font-bold uppercase tracking-wider text-[#6E6C66]">
        {title}
      </legend>
      <div className="mt-2.5">{children}</div>
    </fieldset>
  );
}

export default function ExploreFilters({
  filters,
  hasCollectionConstraint,
  onToggleCuisine,
  onToggleDietary,
  onToggleDifficulty,
  onMaxTimeChange,
  onClearOptional,
  mobileOpen,
  onCloseMobile,
}) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  const optionalCount =
    filters.cuisines.length +
    filters.dietary.length +
    filters.difficulties.length +
    (filters.maxTime > 0 ? 1 : 0);

  const controls = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#252525]">
          <SlidersHorizontal className="h-4 w-4 text-[#B84420]" aria-hidden="true" />
          Refine results
        </h2>
        {optionalCount > 0 && (
          <button
            type="button"
            onClick={onClearOptional}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#B84420] hover:underline"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      {hasCollectionConstraint && (
        <p className="rounded-xl bg-[#FCEBE5]/70 px-3 py-2 text-[11px] font-medium leading-relaxed text-[#B84420]">
          Active collection constraint remains applied when clearing filters.
        </p>
      )}

      <FilterGroup title="Cuisine">
        <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
          {CUISINE_FILTERS.map((c) => {
            const checked = filters.cuisines.includes(c);
            return (
              <button
                key={c}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onToggleCuisine(c)}
                className={`flex min-h-[36px] items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                  checked
                    ? "bg-[#FCEBE5] font-semibold text-[#B84420]"
                    : "text-[#4A4A48] hover:bg-[#F7F3EC] hover:text-[#252525]"
                }`}
              >
                <span>{c}</span>
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    checked
                      ? "border-[#B84420] bg-[#B84420] text-white"
                      : "border-[#D4CBC0] bg-white"
                  }`}
                >
                  {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Dietary tags">
        <div className="flex flex-wrap gap-1.5">
          {DIETARY_FILTERS.map((tag) => {
            const checked = filters.dietary.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={checked}
                onClick={() => onToggleDietary(tag)}
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 text-xs font-semibold transition-colors ${
                  checked
                    ? "bg-[#58734B] text-white shadow-2xs"
                    : "border border-[#E5DDD0] bg-[#FFFDF9] text-[#4A4A48] hover:bg-[#EEF4EC] hover:text-[#3F5C33]"
                }`}
              >
                {checked && <Check className="h-3 w-3" />}
                {tag}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Difficulty">
        <div className="grid grid-cols-3 gap-1.5">
          {DIFFICULTY_FILTERS.map((d) => {
            const checked = filters.difficulties.includes(d.value);
            return (
              <button
                key={d.value}
                type="button"
                aria-pressed={checked}
                onClick={() => onToggleDifficulty(d.value)}
                className={`min-h-[36px] rounded-lg px-2 text-xs font-semibold transition-colors ${
                  checked
                    ? "bg-[#B84420] text-white"
                    : "border border-[#E5DDD0] bg-[#FFFDF9] text-[#4A4A48] hover:bg-[#F5F1EA]"
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      </FilterGroup>

      <FilterGroup title="Total cooking time">
        <div className="grid grid-cols-2 gap-1.5">
          {MAX_TIME_FILTERS.map((mins) => {
            const active = filters.maxTime === mins;
            return (
              <button
                key={mins}
                type="button"
                aria-pressed={active}
                onClick={() => onMaxTimeChange(active ? 0 : mins)}
                className={`min-h-[36px] rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#B84420] text-white"
                    : "border border-[#E5DDD0] bg-[#FFFDF9] text-[#4A4A48] hover:bg-[#F5F1EA]"
                }`}
              >
                ≤ {mins} min
              </button>
            );
          })}
        </div>
      </FilterGroup>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Recipe filters"
        className="hidden h-fit rounded-2xl border border-[#EAE3D8] bg-white p-5 shadow-[0_2px_10px_rgba(37,37,37,0.03)] lg:sticky lg:top-24 lg:block"
      >
        {controls}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Recipe filters">
          <div className="fixed inset-0 bg-black/45" onClick={onCloseMobile} />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#EAE4DA] pb-3">
              <span className="font-display text-lg font-bold text-[#252525]">Filters</span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close filters"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#4A4A48] hover:bg-[#F5F1EA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {controls}
            <button
              type="button"
              onClick={onCloseMobile}
              className="mt-6 h-11 w-full shrink-0 rounded-lg bg-[#B84420] text-sm font-semibold text-white hover:bg-[#9E3818]"
            >
              Show recipes
            </button>
          </div>
        </div>
      )}
    </>
  );
}
