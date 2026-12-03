"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bookmark,
  Clock,
  GitFork,
  Heart,
  Loader2,
  Star,
} from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";
import { formatDuration } from "@/lib/units";

const FALLBACK_COVER =
  "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1200";

const FALLBACK_AVATAR =
  "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=300";

export default function RecipeCard({ recipe, index = 0, featured = false }) {
  const { usersById, isRecipeSaved, toggleSaveToCookbook, isRecipeLiked, toggleLikeRecipe, activeUser } =
    useAppStore();

  const [popKey, setPopKey] = useState(0);
  const [imgSrc, setImgSrc] = useState(recipe.coverImageUrl || FALLBACK_COVER);
  const [saving, setSaving] = useState(false);
  const [liking, setLiking] = useState(false);
  const [actionError, setActionError] = useState("");

  const author = recipe.authorSummary || usersById.get(recipe.authorId);
  const saved = isRecipeSaved(recipe.id);
  const liked = isRecipeLiked(recipe.id);
  const totalMinutes = (recipe.prepMinutes || 0) + (recipe.cookMinutes || 0);
  const matchedAllergens = (recipe.allergens || []).filter((a) =>
    (activeUser?.excludedAllergens || []).includes(a)
  );
  const recipeHref = `/recipes/${encodeURIComponent(recipe.slug || recipe.id)}`;
  const creatorHref = author?.handle
    ? `/profile/${encodeURIComponent(author.handle)}`
    : null;
  const staggerDelay = Math.min(index * 30, 240);

  const handleBookmark = async () => {
    if (saving) return;
    setSaving(true);
    setActionError("");
    setPopKey((k) => k + 1);
    const res = await toggleSaveToCookbook(recipe.id);
    if (res && !res.ok && res.error) {
      setActionError(res.error);
    }
    setSaving(false);
  };

  const handleLike = async () => {
    if (liking) return;
    setLiking(true);
    setActionError("");
    const res = await toggleLikeRecipe(recipe.id);
    if (res && !res.ok && res.error) {
      setActionError(res.error);
    }
    setLiking(false);
  };

  return (
    <article
      style={{ animationDelay: `${staggerDelay}ms` }}
      className={`animate-rs-rise group relative flex flex-col overflow-hidden rounded-2xl border border-[#EAE3D8] bg-white shadow-[0_2px_10px_rgba(37,37,37,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-[#D9CFC0] hover:shadow-[0_14px_30px_rgba(37,37,37,0.08)] ${
        featured ? "md:col-span-2 md:row-span-2" : ""
      }`}
    >
      {/* 4:3 Editorial Cover */}
      <div
        className={`relative overflow-hidden bg-[#F5F1EA] ${
          featured ? "h-64 md:h-full md:min-h-[340px]" : "aspect-[4/3]"
        }`}
      >
        <Link
          href={recipeHref}
          className="block h-full w-full"
          aria-label={`View recipe: ${recipe.title}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgSrc}
            alt={recipe.title || "Prepared dish"}
            loading={index < 4 ? "eager" : "lazy"}
            onError={() => {
              if (imgSrc !== FALLBACK_COVER) setImgSrc(FALLBACK_COVER);
            }}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: featured
              ? "linear-gradient(180deg, rgba(18,17,16,0.06) 25%, rgba(18,17,16,0.82) 100%)"
              : "linear-gradient(180deg, rgba(18,17,16,0.12) 0%, transparent 35%, rgba(18,17,16,0.18) 100%)",
          }}
        />

        {/* Top-left crisp light pills */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          {totalMinutes > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#252525] shadow-xs backdrop-blur-sm tabular-nums">
              <Clock className="h-3 w-3 text-[#B84420]" aria-hidden="true" />
              {formatDuration(totalMinutes)}
            </span>
          )}
          {recipe.parentRecipeId && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#3F5C33] shadow-xs backdrop-blur-sm">
              <GitFork className="h-3 w-3" aria-hidden="true" />
              Remix
            </span>
          )}
          {recipe.status === "DRAFT" && (
            <span className="rounded-full bg-amber-600 px-2.5 py-1 text-[11px] font-bold uppercase text-white shadow-xs">
              Draft
            </span>
          )}
        </div>

        {/* Independent Save button */}
        <button
          key={popKey}
          type="button"
          onClick={handleBookmark}
          disabled={saving}
          aria-pressed={saved}
          aria-label={saved ? `Unsave ${recipe.title}` : `Save ${recipe.title}`}
          className={`animate-rs-pop absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full shadow-sm transition-all disabled:opacity-70 ${
            saved
              ? "bg-[#B84420] text-white"
              : "bg-white/95 text-[#252525] backdrop-blur-sm hover:bg-white hover:text-[#B84420]"
          }`}
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
          )}
        </button>

        {featured && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 text-white">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-[#B84420] px-2.5 py-0.5 font-semibold">
                Featured Dish
              </span>
              {recipe.difficulty && (
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-medium backdrop-blur-sm">
                  {recipe.difficulty}
                </span>
              )}
              {recipe.ratingAvg > 0 && (
                <span className="inline-flex items-center gap-1 font-medium text-amber-300 tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {recipe.ratingAvg}
                </span>
              )}
            </div>
            <h3 className="font-display text-2xl leading-tight font-bold md:text-3xl">
              {recipe.title}
            </h3>
            <p className="mt-1.5 line-clamp-2 max-w-xl text-sm text-white/85">{recipe.summary}</p>
          </div>
        )}
      </div>

      {/* Card Body */}
      {!featured && (
        <div className="flex flex-1 flex-col p-4">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold tracking-wide text-[#B84420]">
              {recipe.cuisine || "Global"}
            </span>
            {recipe.difficulty && (
              <span className="rounded-md bg-[#F7F3EC] px-2 py-0.5 text-[11px] font-medium text-[#5A5750]">
                {recipe.difficulty}
              </span>
            )}
          </div>

          <h3 className="font-display text-[17px] leading-snug font-bold text-[#252525] transition-colors group-hover:text-[#B84420]">
            <Link href={recipeHref} className="line-clamp-2 hover:underline">
              {recipe.title}
            </Link>
          </h3>

          {recipe.summary && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5F5C55]">
              {recipe.summary}
            </p>
          )}

          {(recipe.dietaryTags?.length > 0 || matchedAllergens.length > 0) && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(recipe.dietaryTags || []).slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#EEF4EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F5C33]"
                >
                  {tag}
                </span>
              ))}
              {matchedAllergens.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#C81E3A]">
                  <AlertTriangle className="h-3 w-3" />
                  Contains {matchedAllergens.join(", ")}
                </span>
              )}
            </div>
          )}

          {actionError && (
            <p role="alert" className="mt-2 text-[11px] font-medium text-[#C81E3A]">
              {actionError}
            </p>
          )}

          <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#F0EAE0] pt-3 text-xs text-[#4A4A48] mt-3.5">
            {creatorHref ? (
              <Link
                href={creatorHref}
                className="flex min-w-0 items-center gap-2 font-medium text-[#252525] hover:text-[#B84420]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={author.avatarUrl || FALLBACK_AVATAR}
                  alt={author.displayName || author.handle}
                  className="h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-[#EAE3D8]"
                />
                <span className="truncate">{author.displayName || `@${author.handle}`}</span>
              </Link>
            ) : (
              <span className="truncate text-[#6E6C66]">Community Chef</span>
            )}

            <button
              type="button"
              onClick={handleLike}
              disabled={liking}
              aria-pressed={liked}
              aria-label={liked ? `Unlike ${recipe.title}` : `Like ${recipe.title}`}
              className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-2.5 text-xs font-semibold tabular-nums transition-colors disabled:opacity-60 ${
                liked
                  ? "bg-[#FDF2F4] text-[#C81E3A]"
                  : "bg-[#F7F3EC] text-[#4A4A48] hover:bg-[#FCEBE5] hover:text-[#B84420]"
              }`}
            >
              {liking ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Heart className={`h-3.5 w-3.5 ${liked ? "fill-current" : ""}`} />
              )}
              <span>{recipe.likesCount ?? 0}</span>
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
