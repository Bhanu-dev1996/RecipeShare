"use client";

import { useState } from "react";
import { Bookmark, Globe, Lock, Plus, X } from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";
import RecipeCard from "@/components/domain/RecipeCard";

export default function CookbooksView() {
  const { cookbooks, activeUser, recipesById, createCookbook, openCookbook, savedRecipeIds } =
    useAppStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState("PRIVATE");

  const myCookbooks = cookbooks.filter((c) => c.ownerId === activeUser?.id);
  const liveSavedRecipes = (savedRecipeIds || [])
    .map((id) => recipesById.get(id))
    .filter(Boolean);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">My Cookbooks</h1>
          <p className="mt-1 text-sm text-[var(--rs-text-muted)]">
            Organize saved dishes into private kitchens or shareable public collections.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rs-brand-primary)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> New Cookbook
        </button>
      </div>

      {liveSavedRecipes.length > 0 && (
        <section className="mb-12">
          <h2 className="font-display mb-4 inline-flex items-center gap-2 text-xl font-bold">
            <Bookmark className="h-5 w-5 text-[var(--rs-brand-primary)]" />
            Saved Recipes ({liveSavedRecipes.length})
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {liveSavedRecipes.map((rec, idx) => (
              <RecipeCard key={rec.id} recipe={rec} index={idx} />
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {myCookbooks.map((cb) => {
          const thumbs = cb.recipeIds
            .map((id) => recipesById.get(id)?.coverImageUrl)
            .filter(Boolean)
            .slice(0, 4);

          return (
            <button
              key={cb.id}
              type="button"
              onClick={() => openCookbook(cb.slug)}
              className="animate-rs-rise group overflow-hidden rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="grid h-44 grid-cols-2 grid-rows-2 gap-0.5 bg-[var(--rs-bg-subtle)]">
                {[0, 1, 2, 3].map((slot) =>
                  thumbs[slot] ? (
                    <img key={slot} src={thumbs[slot]} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div key={slot} className="bg-[var(--rs-bg-subtle)]" />
                  )
                )}
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold group-hover:text-[var(--rs-brand-primary)]">
                    {cb.title}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--rs-bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold">
                    {cb.visibility === "PUBLIC" ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                    {cb.visibility}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm text-[var(--rs-text-muted)]">
                  {cb.description || "Personal saved collection"}
                </p>
                <p className="mt-3 text-xs font-semibold text-[var(--rs-brand-text)] tabular-nums">
                  {cb.recipeIds.length} saved {cb.recipeIds.length === 1 ? "recipe" : "recipes"}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-rs-modal w-full max-w-md rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">Create Cookbook</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              className="mt-4 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!title.trim()) return;
                createCookbook({ title: title.trim(), description: description.trim(), visibility });
                setTitle("");
                setDescription("");
                setModalOpen(false);
              }}
            >
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Cookbook title (e.g. Cozy Autumn Soups)"
                className="w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Description (optional)"
                className="w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-3 text-sm"
              />
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
                className="w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-2 text-sm"
              >
                <option value="PRIVATE">Private (Only me)</option>
                <option value="PUBLIC">Public (Shareable)</option>
              </select>
              <button
                type="submit"
                className="w-full rounded-full bg-[var(--rs-brand-primary)] py-2.5 text-sm font-semibold text-white"
              >
                Create Cookbook
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
