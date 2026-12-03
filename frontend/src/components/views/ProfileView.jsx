"use client";

import { useEffect, useState } from "react";
import { Edit3, Trash2, UserPlus, Users, X } from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";
import RecipeCard from "@/components/domain/RecipeCard";
import { apiClient } from "@/lib/apiClient";
import { mapBackendProfileToUi, mapBackendRecipeToUi } from "@/lib/apiMappers";

export default function ProfileView({ handle, initialTab = "published" }) {
  const decodedHandle = (handle || "").replace(/^@/, "");
  const {
    users,
    recipes,
    cookbooks,
    activeUser,
    apiConnected,
    cuisines,
    categories,
    toggleFollowCreator,
    openCookbook,
    openExplore,
    openComposer,
    deleteRecipe,
    openProfile,
  } = useAppStore();

  const [liveCreator, setLiveCreator] = useState(null);
  const [liveRecipes, setLiveRecipes] = useState(null);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [recipeTab, setRecipeTab] = useState(
    initialTab === "drafts" ? "drafts" : "published"
  ); // published | drafts

  useEffect(() => {
    if (initialTab === "drafts" || initialTab === "published") {
      setRecipeTab(initialTab);
    }
  }, [initialTab]);
  const [followModal, setFollowModal] = useState(null); // "followers" | "following" | null

  const localCreator = users.find((u) => u.handle === decodedHandle) ||
    (activeUser?.handle === decodedHandle ? activeUser : null);

  useEffect(() => {
    if (!apiConnected || !decodedHandle) return;
    let cancelled = false;
    (async () => {
      try {
        const prof = await apiClient.getProfile(decodedHandle);
        if (cancelled) return;
        setLiveCreator(mapBackendProfileToUi(prof));
        const cMap = new Map((cuisines || []).map((c) => [c.id, c]));
        const catMap = new Map((categories || []).map((c) => [c.id, c]));
        const [recs, flwrs, flwng] = await Promise.all([
          apiClient.getProfileRecipes(decodedHandle).catch(() => []),
          apiClient.getProfileFollowers(decodedHandle).catch(() => []),
          apiClient.getProfileFollowing(decodedHandle).catch(() => []),
        ]);
        if (cancelled) return;
        setLiveRecipes((recs || []).map((r) => mapBackendRecipeToUi(r, cMap, catMap)));
        setFollowers((flwrs || []).map(mapBackendProfileToUi));
        setFollowing((flwng || []).map(mapBackendProfileToUi));
      } catch {
        // Fallback to local state if profile is only local
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [apiConnected, decodedHandle, cuisines, categories]);

  const creator = liveCreator || localCreator;

  if (!creator) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Creator Not Found</h1>
        <button
          type="button"
          onClick={() => openExplore({})}
          className="mt-4 inline-block text-sm text-[var(--rs-brand-primary)] underline"
        >
          Explore Recipes
        </button>
      </main>
    );
  }

  const isMe = activeUser?.id === creator.id || activeUser?.handle === creator.handle;
  const isFollowing = activeUser?.followingIds?.includes(creator.id);

  const myDrafts = isMe
    ? recipes.filter((r) => r.authorId === creator.id && r.status === "DRAFT")
    : [];
  const publishedList =
    liveRecipes && liveRecipes.length > 0
      ? liveRecipes
      : recipes.filter((r) => r.authorId === creator.id && r.status === "PUBLISHED");

  const displayedRecipes = recipeTab === "drafts" && isMe ? myDrafts : publishedList;

  const publicCookbooks = cookbooks.filter(
    (c) => c.ownerId === creator.id && (c.visibility === "PUBLIC" || isMe)
  );

  const followerCount = followers.length > 0 ? followers.length : creator.followersCount || 0;
  const followingCount =
    following.length > 0 ? following.length : creator.followingIds?.length || 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="animate-rs-rise flex flex-col gap-6 rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-center gap-5">
          <img
            src={creator.avatarUrl}
            alt={creator.displayName}
            className="h-20 w-20 rounded-full object-cover ring-4 ring-[var(--rs-brand-subtle)]"
          />
          <div>
            <h1 className="font-display text-3xl font-bold">{creator.displayName}</h1>
            <p className="text-sm font-medium text-[var(--rs-text-muted)]">@{creator.handle}</p>
            <p className="mt-2 max-w-xl text-sm text-[var(--rs-text-secondary)]">{creator.bio}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-[var(--rs-text-muted)] tabular-nums">
              <span>{publishedList.length} published</span>
              {isMe && <span>{myDrafts.length} drafts</span>}
              <button
                type="button"
                onClick={() => setFollowModal("followers")}
                className="hover:text-[var(--rs-brand-primary)]"
              >
                {followerCount} followers
              </button>
              <button
                type="button"
                onClick={() => setFollowModal("following")}
                className="hover:text-[var(--rs-brand-primary)]"
              >
                {followingCount} following
              </button>
            </div>
          </div>
        </div>

        {!isMe && (
          <button
            type="button"
            onClick={() => toggleFollowCreator(creator.id)}
            className={`inline-flex items-center gap-2 self-start rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
              isFollowing
                ? "border border-[var(--rs-border-strong)] bg-[var(--rs-bg-surface)]"
                : "bg-[var(--rs-brand-primary)] text-white"
            }`}
          >
            <UserPlus className="h-4 w-4" />
            {isFollowing ? "Following" : "Follow Chef"}
          </button>
        )}
      </section>

      <section className="mt-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold">Recipes by {creator.displayName}</h2>
          {isMe && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRecipeTab("published")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                  recipeTab === "published"
                    ? "bg-[var(--rs-brand-primary)] text-white"
                    : "bg-[var(--rs-bg-subtle)] text-[var(--rs-text-secondary)]"
                }`}
              >
                Published ({publishedList.length})
              </button>
              <button
                type="button"
                onClick={() => setRecipeTab("drafts")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                  recipeTab === "drafts"
                    ? "bg-[var(--rs-brand-primary)] text-white"
                    : "bg-[var(--rs-bg-subtle)] text-[var(--rs-text-secondary)]"
                }`}
              >
                Drafts ({myDrafts.length})
              </button>
            </div>
          )}
        </div>

        {displayedRecipes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--rs-border-strong)] p-10 text-center text-sm text-[var(--rs-text-muted)]">
            {recipeTab === "drafts" ? "No draft recipes right now." : "No published recipes yet."}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {displayedRecipes.map((r, idx) => (
              <div key={r.id} className="space-y-2">
                <RecipeCard recipe={r} index={idx} />
                {isMe && (
                  <div className="flex justify-end gap-2 px-1">
                    <button
                      type="button"
                      onClick={() => openComposer({ recipeId: r.id })}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-1 text-xs font-semibold hover:border-[var(--rs-brand-primary)]"
                    >
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete "${r.title}"?`)) deleteRecipe(r.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--rs-status-danger)]/30 bg-[var(--rs-status-danger-bg)] px-3 py-1 text-xs font-semibold text-[var(--rs-status-danger)]"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {publicCookbooks.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display mb-4 text-2xl font-bold">Cookbooks</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {publicCookbooks.map((cb) => (
              <button
                key={cb.id}
                type="button"
                onClick={() => openCookbook(cb.slug)}
                className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-5 text-left hover:border-[var(--rs-brand-primary)]"
              >
                <h3 className="font-display text-lg font-bold">{cb.title}</h3>
                <p className="mt-1 text-xs text-[var(--rs-text-muted)]">{cb.description}</p>
                <p className="mt-3 text-xs font-semibold text-[var(--rs-brand-text)] tabular-nums">
                  {cb.recipeIds.length} recipes
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {followModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setFollowModal(null)}
        >
          <div
            className="animate-rs-modal w-full max-w-sm rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="inline-flex items-center gap-2 font-display text-lg font-bold capitalize">
                <Users className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                {followModal}
              </h3>
              <button type="button" onClick={() => setFollowModal(null)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-72 space-y-2 overflow-y-auto">
              {(followModal === "followers" ? followers : following).length === 0 ? (
                <p className="text-xs text-[var(--rs-text-muted)]">No {followModal} to display yet.</p>
              ) : (
                (followModal === "followers" ? followers : following).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setFollowModal(null);
                      openProfile(u.handle);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-[var(--rs-bg-subtle)]"
                  >
                    <img src={u.avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
                    <div>
                      <p className="text-sm font-semibold">{u.displayName}</p>
                      <p className="text-xs text-[var(--rs-text-muted)]">@{u.handle}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
