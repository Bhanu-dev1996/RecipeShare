"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, RefreshCw, UserCheck, UserPlus } from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";

export default function FeaturedCreators({ items, loading, error, onRetry }) {
  const { activeUser, isAuthenticated, toggleFollowCreator } = useAppStore();
  const [pendingId, setPendingId] = useState(null);
  const [followError, setFollowError] = useState("");

  // Empty creator section is hidden per requirements
  if (!loading && !error && (!items || items.length === 0)) {
    return null;
  }

  const handleFollow = async (creatorId) => {
    if (pendingId) return;
    setPendingId(creatorId);
    setFollowError("");
    const res = await toggleFollowCreator(creatorId);
    if (res && !res.ok && res.error) {
      setFollowError(res.error);
    }
    setPendingId(null);
  };

  return (
    <section
      data-section="creators"
      aria-labelledby="creators-heading"
      className="border-t border-[#EAE4DA] bg-white/70 py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="creators-heading"
              className="font-display text-2xl font-bold text-[#252525] sm:text-3xl"
            >
              Featured creators
            </h2>
            <p className="mt-1 text-sm text-[#4A4A48]">
              Home cooks and bakers sharing tested favorites every week.
            </p>
          </div>
          <Link
            href="/community"
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#B84420] hover:underline"
          >
            Meet the community →
          </Link>
        </div>

        {followError && (
          <p role="alert" className="mt-3 text-xs font-medium text-[#C81E3A]">
            {followError}
          </p>
        )}

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-[#E5E2DD] bg-white p-5">
                <div className="flex items-center gap-3">
                  <div className="rs-shimmer h-12 w-12 rounded-full bg-[#F5F1EA]" />
                  <div className="flex-1 space-y-2">
                    <div className="rs-shimmer h-4 w-28 rounded bg-[#F5F1EA]" />
                    <div className="rs-shimmer h-3 w-20 rounded bg-[#F5F1EA]" />
                  </div>
                </div>
                <div className="rs-shimmer mt-4 h-8 w-full rounded bg-[#F5F1EA]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 flex flex-col items-center rounded-2xl border border-[#E5E2DD] bg-white p-8 text-center">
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
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.slice(0, 4).map((creator) => {
              const isSelf = isAuthenticated && activeUser?.id === creator.id;
              const isFollowing =
                isAuthenticated && activeUser?.followingIds?.includes(creator.id);
              const isBusy = pendingId === creator.id;
              const profileHref = `/profile/${encodeURIComponent(creator.handle)}`;

              return (
                <article
                  key={creator.id}
                  data-reveal-creator
                  className="flex flex-col justify-between rounded-2xl border border-[#E5E2DD] bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <Link href={profileHref} className="flex min-w-0 items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={creator.avatarUrl}
                          alt={creator.displayName}
                          className="h-12 w-12 shrink-0 rounded-full object-cover"
                        />
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-bold text-[#252525] hover:text-[#B84420]">
                            {creator.displayName}
                          </h3>
                          <p className="truncate text-xs text-[#6E6C66]">@{creator.handle}</p>
                        </div>
                      </Link>
                    </div>

                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#4A4A48]">
                      {creator.bio || "Sharing home-tested everyday recipes."}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#EAE4DA] pt-3">
                    <Link
                      href={profileHref}
                      className="text-xs font-semibold text-[#4A4A48] hover:text-[#B84420]"
                    >
                      {creator.recipeCount} {creator.recipeCount === 1 ? "recipe" : "recipes"}
                    </Link>

                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => handleFollow(creator.id)}
                        disabled={isBusy}
                        aria-pressed={isFollowing}
                        className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                          isFollowing
                            ? "border border-[#D4CBC0] bg-[#F5F1EA] text-[#252525]"
                            : "bg-[#B84420] text-white hover:bg-[#9E3818]"
                        }`}
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : isFollowing ? (
                          <UserCheck className="h-3.5 w-3.5 text-[#3F5C33]" />
                        ) : (
                          <UserPlus className="h-3.5 w-3.5" />
                        )}
                        {isFollowing ? "Following" : "Follow"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
