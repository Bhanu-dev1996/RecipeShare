"use client";

import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import RecipeCard from "@/components/domain/RecipeCard";
import RecipeGridSkeleton from "./RecipeGridSkeleton";

export default function TrendingRecipes({
  items,
  loading,
  error,
  isFallbackLatest,
  onRetry,
}) {
  return (
    <section
      data-section="trending"
      aria-labelledby="trending-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="trending-heading"
            className="font-display text-2xl font-bold text-[#252525] sm:text-3xl"
          >
            {isFallbackLatest ? "Latest Published Recipes" : "Trending recipes"}
          </h2>
          <p className="mt-1 text-sm text-[#4A4A48]">
            {isFallbackLatest
              ? "Freshly published recipes from our community kitchens."
              : "Ranked by recent community likes and saves."}
          </p>
        </div>

        <Link
          href="/explore?sort=trending"
          className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-[#B84420] hover:underline"
        >
          View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <RecipeGridSkeleton count={8} />
      ) : error ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-[#E5E2DD] bg-white p-8 text-center">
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
        <div className="mt-6 rounded-2xl border border-dashed border-[#D4CBC0] bg-white p-8 text-center text-sm text-[#4A4A48]">
          No published recipes are available yet.
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.slice(0, 8).map((recipe, idx) => (
            <div key={recipe.id} data-reveal-trending className="flex flex-col">
              <RecipeCard recipe={recipe} index={idx} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
