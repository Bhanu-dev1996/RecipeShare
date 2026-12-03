"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookMarked, CalendarDays, ChefHat, Compass, Plus, Search, X } from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";
import { DIETARY_OPTIONS } from "@/lib/seedData";

export default function CommandPalette() {
  const {
    isCommandOpen,
    setIsCommandOpen,
    recipes,
    users,
    goTo,
    openExplore,
    openRecipe,
    openComposer,
    openProfile,
  } = useAppStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isCommandOpen) setQuery("");
  }, [isCommandOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const published = recipes.filter((r) => r.status === "PUBLISHED");
    if (!q) {
      return {
        recipes: published.slice(0, 4),
        diets: DIETARY_OPTIONS.slice(0, 4),
        creators: users.slice(0, 2),
      };
    }
    return {
      recipes: published
        .filter(
          (r) =>
            r.title.toLowerCase().includes(q) ||
            r.cuisine.toLowerCase().includes(q) ||
            r.ingredientGroups.some((g) => g.items.some((i) => i.displayName.toLowerCase().includes(q)))
        )
        .slice(0, 5),
      diets: DIETARY_OPTIONS.filter((d) => d.toLowerCase().includes(q)),
      creators: users.filter(
        (u) => u.displayName.toLowerCase().includes(q) || u.handle.toLowerCase().includes(q)
      ),
    };
  }, [query, recipes, users]);

  if (!isCommandOpen) return null;

  const runAction = (fn) => {
    setIsCommandOpen(false);
    fn();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-20 backdrop-blur-sm"
      onClick={() => setIsCommandOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command search"
    >
      <div
        className="animate-rs-modal w-full max-w-xl overflow-hidden rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--rs-border-subtle)] px-4 py-3.5">
          <Search className="h-5 w-5 text-[var(--rs-brand-primary)]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setIsCommandOpen(false);
              if (e.key === "Enter" && query.trim()) {
                runAction(() => openExplore({ q: query.trim() }));
              }
            }}
            placeholder="Search dishes, ingredients, cuisines, or chefs..."
            className="flex-1 bg-transparent text-sm text-[var(--rs-text-primary)] placeholder:text-[var(--rs-text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setIsCommandOpen(false)}
            className="rounded-lg p-1 text-[var(--rs-text-muted)] hover:bg-[var(--rs-bg-subtle)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[62vh] space-y-4 overflow-y-auto p-3">
          <div>
            <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--rs-text-muted)]">
              Quick Jump
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => runAction(() => openExplore({}))}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
              >
                <Compass className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                Explore All Recipes
              </button>
              <button
                type="button"
                onClick={() => runAction(() => openComposer())}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
              >
                <Plus className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                Publish New Recipe
              </button>
              <button
                type="button"
                onClick={() => runAction(() => goTo("planner"))}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
              >
                <CalendarDays className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                Weekly Meal Planner
              </button>
              <button
                type="button"
                onClick={() => runAction(() => goTo("cookbooks"))}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
              >
                <BookMarked className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                My Cookbooks
              </button>
            </div>
          </div>

          {results.recipes.length > 0 && (
            <div>
              <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--rs-text-muted)]">
                Recipes
              </p>
              <div className="space-y-1">
                {results.recipes.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => runAction(() => openRecipe(r.id))}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[var(--rs-bg-subtle)]"
                  >
                    <img src={r.coverImageUrl} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[var(--rs-text-primary)]">
                        {r.title}
                      </p>
                      <p className="text-xs text-[var(--rs-text-muted)]">
                        {r.cuisine} · {r.prepMinutes + r.cookMinutes}m · ★ {r.ratingAvg}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[var(--rs-text-muted)]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.diets.length > 0 && (
            <div>
              <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--rs-text-muted)]">
                Filter by Dietary Tag
              </p>
              <div className="flex flex-wrap gap-1.5 px-2">
                {results.diets.map((diet) => (
                  <button
                    key={diet}
                    type="button"
                    onClick={() => runAction(() => openExplore({ diet: [diet] }))}
                    className="rounded-full bg-[var(--rs-status-success-bg)] px-3 py-1 text-xs font-medium text-[var(--rs-status-success)] transition-transform active:scale-95"
                  >
                    {diet}
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.creators.length > 0 && (
            <div>
              <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--rs-text-muted)]">
                Chefs
              </p>
              <div className="space-y-1">
                {results.creators.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => runAction(() => openProfile(u.handle))}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-sm hover:bg-[var(--rs-bg-subtle)]"
                  >
                    <ChefHat className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                    <span className="font-medium text-[var(--rs-text-primary)]">{u.displayName}</span>
                    <span className="text-xs text-[var(--rs-text-muted)]">@{u.handle}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
