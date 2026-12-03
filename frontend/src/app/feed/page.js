"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Flame, Plus, Sparkles, Users } from "lucide-react";
import AppLayout from "@/layouts/AppLayout";
import CompactFooter from "@/components/layout/CompactFooter";
import RecipeCard from "@/components/domain/RecipeCard";
import { useAppStore } from "@/features/store/AppStoreContext";

export default function FeedPage() {
  const { recipes, users, activeUser, toggleFollowCreator, openProfile } = useAppStore();
  const [tab, setTab] = useState("all"); // "all" | "following"

  const publishedRecipes = useMemo(
    () =>
      recipes
        .filter((r) => r.status?.toUpperCase() === "PUBLISHED")
        .sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0)),
    [recipes]
  );

  const feedRecipes = useMemo(() => {
    if (tab === "following") {
      const following = activeUser?.followingIds || [];
      return publishedRecipes.filter(
        (r) => following.includes(r.authorId) || r.authorId === activeUser?.id
      );
    }
    return publishedRecipes;
  }, [publishedRecipes, tab, activeUser]);

  const suggestedChefs = useMemo(
    () => users.filter((u) => u.id !== activeUser?.id).slice(0, 4),
    [users, activeUser]
  );

  return (
    <AppLayout footer="none">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
        {/* Main Feed Column */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[var(--rs-text-primary)] sm:text-3xl">
                Home Feed
              </h1>
              <p className="mt-0.5 text-sm text-[var(--rs-text-secondary)]">
                Fresh dishes and community updates from your kitchen circle.
              </p>
            </div>
            <Link
              href="/recipes/create"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--rs-brand-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--rs-brand-primary-hover)]"
            >
              <Plus className="h-4 w-4" />
              Create Recipe
            </Link>
          </div>

          {/* Feed Filter Tabs */}
          <div className="mt-5 flex items-center gap-2 border-b border-[var(--rs-border-subtle)] pb-3">
            <button
              type="button"
              onClick={() => setTab("all")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                tab === "all"
                  ? "bg-[var(--rs-brand-primary)] text-white"
                  : "bg-[var(--rs-bg-subtle)] text-[var(--rs-text-secondary)] hover:text-[var(--rs-text-primary)]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              For You
            </button>
            <button
              type="button"
              onClick={() => setTab("following")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                tab === "following"
                  ? "bg-[var(--rs-brand-primary)] text-white"
                  : "bg-[var(--rs-bg-subtle)] text-[var(--rs-text-secondary)] hover:text-[var(--rs-text-primary)]"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Following
            </button>
          </div>

          {/* Feed Grid */}
          {feedRecipes.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-10 text-center">
              <Flame className="mx-auto h-8 w-8 text-[var(--rs-brand-primary)]" />
              <p className="mt-3 text-sm font-semibold text-[var(--rs-text-primary)]">
                Follow a few food creators to fill this feed
              </p>
              <p className="mt-1 text-xs text-[var(--rs-text-muted)]">
                Discover creators in the sidebar or explore all community recipes.
              </p>
              <Link
                href="/explore"
                className="mt-4 inline-flex rounded-lg bg-[var(--rs-brand-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--rs-brand-primary-hover)]"
              >
                Explore Recipes
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {feedRecipes.map((recipe, idx) => (
                <RecipeCard key={recipe.id} recipe={recipe} index={idx} />
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar with Suggested Creators + Compact Footer */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--rs-text-primary)]">Chefs to Follow</h2>
              <Link
                href="/community"
                className="text-xs font-semibold text-[var(--rs-brand-primary)] hover:underline"
              >
                See all
              </Link>
            </div>
            <ul className="mt-4 space-y-3.5">
              {suggestedChefs.map((chef) => {
                const isFollowing = activeUser?.followingIds?.includes(chef.id);
                return (
                  <li key={chef.id} className="flex items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => openProfile(chef.handle)}
                      className="flex min-w-0 items-center gap-2.5 text-left"
                    >
                      {chef.avatarUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={chef.avatarUrl}
                          alt={chef.displayName}
                          className="h-9 w-9 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--rs-brand-primary)]/15 text-xs font-bold text-[var(--rs-brand-primary)]">
                          {(chef.displayName || "C").slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[var(--rs-text-primary)]">
                          {chef.displayName}
                        </p>
                        <p className="truncate text-[11px] text-[var(--rs-text-muted)]">
                          @{chef.handle}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFollowCreator(chef.id)}
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        isFollowing
                          ? "border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-subtle)] text-[var(--rs-text-secondary)]"
                          : "bg-[var(--rs-brand-primary)] text-white hover:bg-[var(--rs-brand-primary-hover)]"
                      }`}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-5 py-2">
            <CompactFooter align="left" />
          </div>
        </aside>
      </div>
    </AppLayout>
  );
}
