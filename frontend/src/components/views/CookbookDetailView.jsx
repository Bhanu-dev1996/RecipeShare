"use client";

import { ArrowLeft } from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";
import RecipeCard from "@/components/domain/RecipeCard";

export default function CookbookDetailView({ slug }) {
  const { cookbooks, recipesById, goTo, openExplore } = useAppStore();

  const cookbook = cookbooks.find((c) => c.slug === slug);

  if (!cookbook) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">Cookbook Not Found</h1>
        <button
          type="button"
          onClick={() => goTo("cookbooks")}
          className="mt-4 inline-block text-sm text-[var(--rs-brand-primary)] underline"
        >
          Back to Cookbooks
        </button>
      </main>
    );
  }

  const items = cookbook.recipeIds.map((id) => recipesById.get(id)).filter(Boolean);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => goTo("cookbooks")}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--rs-text-muted)] hover:text-[var(--rs-brand-primary)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Cookbooks
      </button>
      <div className="mt-3 mb-8">
        <h1 className="font-display text-3xl font-bold">{cookbook.title}</h1>
        <p className="mt-1 text-sm text-[var(--rs-text-muted)]">{cookbook.description}</p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--rs-border-strong)] p-12 text-center">
          <p className="text-sm text-[var(--rs-text-muted)]">This cookbook has no recipes yet.</p>
          <button
            type="button"
            onClick={() => openExplore({})}
            className="mt-4 inline-block rounded-full bg-[var(--rs-brand-primary)] px-5 py-2 text-xs font-semibold text-white"
          >
            Browse Recipes
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((r, idx) => (
            <RecipeCard key={r.id} recipe={r} index={idx} />
          ))}
        </div>
      )}
    </main>
  );
}
