"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Globe2, Utensils } from "lucide-react";
import PublicLayout from "@/layouts/PublicLayout";
import { useAppStore } from "@/features/store/AppStoreContext";
import { CUISINE_OPTIONS } from "@/lib/seedData";
import RecipeCard from "@/components/domain/RecipeCard";

function CuisinesContent() {
  const searchParams = useSearchParams();
  const selected = searchParams.get("cuisine") || "";
  const { recipes, cuisines } = useAppStore();

  const cuisineNames = cuisines?.length > 0 ? cuisines.map((c) => c.name) : CUISINE_OPTIONS;

  const filtered = selected
    ? recipes.filter((r) => r.cuisine?.toLowerCase() === selected.toLowerCase())
    : recipes;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rs-bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--rs-brand-primary)]">
            <Globe2 className="h-3.5 w-3.5" /> Global Kitchens
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-[var(--rs-text-primary)] sm:text-4xl">
            {selected ? `${selected} Cuisine` : "Browse Global Cuisines"}
          </h1>
          <p className="mt-1 text-sm text-[var(--rs-text-secondary)]">
            Explore authentic flavors, spices, and regional home-cooking traditions.
          </p>
        </div>
        {selected && (
          <Link
            href="/cuisines"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--rs-text-primary)] hover:bg-[var(--rs-bg-subtle)]"
          >
            View All Cuisines
          </Link>
        )}
      </div>

      {/* Cuisine Chips */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/cuisines"
          className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            !selected
              ? "bg-[var(--rs-brand-primary)] text-white"
              : "border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
          }`}
        >
          All Cuisines
        </Link>
        {cuisineNames.map((name) => {
          const isActive = selected.toLowerCase() === name.toLowerCase();
          return (
            <Link
              key={name}
              href={`/cuisines?cuisine=${encodeURIComponent(name)}`}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                isActive
                  ? "bg-[var(--rs-brand-primary)] text-white"
                  : "border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
              }`}
            >
              {name}
            </Link>
          );
        })}
      </div>

      {/* Recipe Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-12 text-center">
          <Utensils className="mx-auto h-8 w-8 text-[var(--rs-text-muted)]" />
          <p className="mt-3 text-sm font-semibold text-[var(--rs-text-primary)]">
            No {selected} recipes yet
          </p>
          <p className="mt-1 text-xs text-[var(--rs-text-muted)]">
            Be the first home cook to share a {selected} dish with the community.
          </p>
          <Link
            href="/recipes/create"
            className="mt-4 inline-flex rounded-lg bg-[var(--rs-brand-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--rs-brand-primary-hover)]"
          >
            Share a Recipe
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((recipe, index) => (
            <RecipeCard key={recipe.id} recipe={recipe} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CuisinesPage() {
  return (
    <PublicLayout footer="full">
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[var(--rs-text-muted)]">Loading cuisines...</div>}>
        <CuisinesContent />
      </Suspense>
    </PublicLayout>
  );
}
