"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CalendarPlus,
  Check,
  Clock,
  Edit3,
  Flag,
  Flame,
  GitFork,
  Heart,
  MessageSquare,
  Minus,
  Play,
  Plus,
  Printer,
  Share2,
  Star,
  Timer,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";
import { convertIngredient, formatDuration, formatTemperature, formatTimerSeconds } from "@/lib/units";
import { buildRecipeJsonLd } from "@/lib/seo";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SLOTS = ["Breakfast", "Lunch", "Dinner", "Snack"];

export default function RecipeDetailView({ recipeId }) {
  const {
    recipes,
    usersById,
    activeUser,
    cookbooks,
    reviews,
    comments,
    isRecipeSaved,
    toggleSaveToCookbook,
    isRecipeLiked,
    toggleLikeRecipe,
    deleteRecipe,
    toggleFollowCreator,
    addMealPlanEntry,
    submitReview,
    addComment,
    deleteComment,
    submitReport,
    pushToast,
    openRecipe,
    openCookMode,
    openComposer,
    openExplore,
    openProfile,
    goBack,
  } = useAppStore();

  const recipe = useMemo(() => recipes.find((r) => r.id === recipeId) || null, [recipes, recipeId]);
  const [liveComments, setLiveComments] = useState(null);

  useEffect(() => {
    if (!recipe || !/^[0-9a-f-]{36}$/i.test(recipe.id || "")) {
      setLiveComments(null);
      return;
    }
    apiClient
      .listComments(recipe.id)
      .then((rows) => {
        setLiveComments(
          (rows || []).map((c) => ({
            id: c.id,
            recipeId: c.recipe_id,
            userId: c.author_id,
            authorHandle: c.author?.username,
            parentCommentId: null,
            body: c.body,
            createdAt: c.created_at,
          }))
        );
      })
      .catch(() => setLiveComments(null));
  }, [recipe]);

  const [servings, setServings] = useState(null);
  const [unitSystem, setUnitSystem] = useState(null);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [activeTab, setActiveTab] = useState("reviews");
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [cookbookMenuOpen, setCookbookMenuOpen] = useState(false);
  const [plannerModalOpen, setPlannerModalOpen] = useState(false);
  const [cookLogModalOpen, setCookLogModalOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const [planDay, setPlanDay] = useState(0);
  const [planSlot, setPlanSlot] = useState("Dinner");
  const [planServings, setPlanServings] = useState(4);

  const [ratingInput, setRatingInput] = useState(5);
  const [reviewBody, setReviewBody] = useState("");
  const [modNotes, setModNotes] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  const [commentBody, setCommentBody] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyBody, setReplyBody] = useState("");

  const [reportReason, setReportReason] = useState("Misleading Allergen Info");
  const [reportDetails, setReportDetails] = useState("");

  if (!recipe) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Recipe Not Found</h1>
        <button
          type="button"
          onClick={() => openExplore({})}
          className="mt-6 inline-block rounded-full bg-[var(--rs-brand-primary)] px-6 py-2.5 text-sm font-semibold text-white"
        >
          Browse Explore
        </button>
      </main>
    );
  }

  const author = recipe.authorSummary || usersById.get(recipe.authorId);
  const parentRecipe = recipe.parentRecipeId
    ? recipes.find((r) => r.id === recipe.parentRecipeId)
    : null;
  const parentAuthor = parentRecipe ? usersById.get(parentRecipe.authorId) : null;
  const remixes = recipes.filter((r) => r.parentRecipeId === recipe.id && r.status === "PUBLISHED");

  const currentServings = servings ?? recipe.baseServings;
  const scaleFactor = currentServings / recipe.baseServings;
  const currentUnitSystem = unitSystem ?? activeUser?.preferredUnits ?? "original";

  const matchedAllergens = (recipe.allergens || []).filter((a) =>
    (activeUser?.excludedAllergens || []).includes(a)
  );
  const saved = isRecipeSaved(recipe.id);
  const userCookbooks = cookbooks.filter((c) => c.ownerId === activeUser?.id);
  const isOwner = activeUser?.id === recipe.authorId;
  const isFollowing = author && activeUser?.followingIds?.includes(author.id);

  const recipeReviews = reviews.filter((r) => r.recipeId === recipe.id);
  const displayedReviews = verifiedOnly
    ? recipeReviews.filter((r) => r.isVerifiedCook)
    : recipeReviews;

  const recipeComments = liveComments ?? comments.filter((c) => c.recipeId === recipe.id);
  const topComments = recipeComments.filter((c) => !c.parentCommentId);

  const jsonLd = buildRecipeJsonLd(recipe, author);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/?recipe=${encodeURIComponent(recipe.slug || recipe.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      pushToast("Shareable recipe URL copied to clipboard");
    } catch {
      pushToast(shareUrl);
    }
  };

  const liked = isRecipeLiked(recipe.id);
  const isMod = activeUser?.role === "ADMIN" || activeUser?.role === "MODERATOR";

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumbs & Back */}
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
        <nav className="flex items-center gap-2 text-xs text-[var(--rs-text-muted)]" aria-label="Breadcrumb">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex items-center gap-1 font-semibold text-[var(--rs-text-secondary)] hover:text-[var(--rs-brand-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => openExplore({ course: recipe.course })}
            className="hover:text-[var(--rs-brand-primary)]"
          >
            {recipe.course}
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => openExplore({ cuisine: recipe.cuisine })}
            className="font-medium text-[var(--rs-text-primary)] hover:text-[var(--rs-brand-primary)]"
          >
            {recipe.cuisine}
          </button>
        </nav>
      </div>

      {/* Header & Hero */}
      <section className="animate-rs-rise grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div>
          {parentRecipe && (
            <button
              type="button"
              onClick={() => openRecipe(parentRecipe.id)}
              className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--rs-brand-subtle)] px-3 py-1 text-xs font-semibold text-[var(--rs-brand-text)]"
            >
              <GitFork className="h-3.5 w-3.5" />
              Remixed from {parentRecipe.title}
              {parentAuthor ? ` by @${parentAuthor.handle}` : ""}
            </button>
          )}

          <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--rs-text-primary)] sm:text-4xl lg:text-5xl">
            {recipe.title}
          </h1>

          <p className="mt-3 text-base text-[var(--rs-text-secondary)] sm:text-lg">
            {recipe.summary}
          </p>

          {recipe.remixNote && (
            <div className="mt-3 rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--rs-text-secondary)]">
              <span className="font-semibold text-[var(--rs-text-primary)]">Remix change note:</span>{" "}
              {recipe.remixNote}
            </div>
          )}

          {author && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openProfile(author.handle)}
                className="group flex items-center gap-2.5 text-left"
              >
                <img
                  src={author.avatarUrl}
                  alt={author.displayName}
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-[var(--rs-border-subtle)]"
                />
                <div>
                  <p className="text-sm font-semibold text-[var(--rs-text-primary)] group-hover:text-[var(--rs-brand-primary)]">
                    {author.displayName}
                  </p>
                  <p className="text-xs text-[var(--rs-text-muted)]">@{author.handle}</p>
                </div>
              </button>
              {!isOwner && (
                <button
                  type="button"
                  onClick={() => toggleFollowCreator(author.id)}
                  className={`no-print inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    isFollowing
                      ? "border border-[var(--rs-border-strong)] bg-[var(--rs-bg-surface)] text-[var(--rs-text-primary)]"
                      : "bg-[var(--rs-bg-subtle)] text-[var(--rs-text-primary)] hover:bg-[var(--rs-brand-subtle)] hover:text-[var(--rs-brand-text)]"
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  {isFollowing ? "Following" : "Follow Chef"}
                </button>
              )}
            </div>
          )}

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--rs-text-muted)]">
                Total Time
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold tabular-nums">
                <Clock className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                {formatDuration(recipe.prepMinutes + recipe.cookMinutes)}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--rs-text-muted)]">
                Difficulty
              </p>
              <p className="mt-0.5 text-sm font-bold">{recipe.difficulty}</p>
            </div>
            <div className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--rs-text-muted)]">
                Rating
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-sm font-bold tabular-nums">
                <Star className="h-4 w-4 fill-[var(--rs-status-warning)] text-[var(--rs-status-warning)]" />
                {recipe.ratingAvg || "New"} ({recipe.ratingCount})
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--rs-text-muted)]">
                Verified Cooks
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-sm font-bold tabular-nums">
                <Flame className="h-4 w-4 text-[var(--rs-status-success)]" />
                {recipe.cookLogCount}
              </p>
            </div>
          </div>

          <div className="no-print mt-6 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() =>
                openCookMode(recipe.id, { servings: currentServings, units: currentUnitSystem, step: 0 })
              }
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--rs-brand-primary)] px-6 text-sm font-semibold text-white shadow-md transition-all hover:bg-[var(--rs-brand-primary-hover)] active:scale-[0.97]"
            >
              <Play className="h-4 w-4 fill-current" />
              Start Cook Mode
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setCookbookMenuOpen((o) => !o)}
                className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
                  saved
                    ? "border-[var(--rs-brand-primary)] bg-[var(--rs-brand-subtle)] text-[var(--rs-brand-text)]"
                    : "border-[var(--rs-border-strong)] bg-[var(--rs-bg-surface)] text-[var(--rs-text-primary)] hover:bg-[var(--rs-bg-subtle)]"
                }`}
              >
                <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
                {saved ? "Saved" : "Save"}
              </button>

              {cookbookMenuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setCookbookMenuOpen(false)} />
                  <div className="animate-rs-modal absolute left-0 z-40 mt-2 w-60 rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-2 shadow-xl">
                    <p className="px-2.5 py-1 text-xs font-semibold text-[var(--rs-text-muted)]">
                      Save to Cookbook
                    </p>
                    {userCookbooks.map((cb) => {
                      const inCb = cb.recipeIds.includes(recipe.id);
                      return (
                        <button
                          key={cb.id}
                          type="button"
                          onClick={() => toggleSaveToCookbook(recipe.id, cb.id)}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-sm hover:bg-[var(--rs-bg-subtle)]"
                        >
                          <span className="truncate">{cb.title}</span>
                          {inCb && <Check className="h-4 w-4 text-[var(--rs-status-success)]" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => toggleLikeRecipe(recipe.id)}
              aria-pressed={liked}
              className={`inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold tabular-nums transition-colors ${
                liked
                  ? "border-[var(--rs-status-danger)] bg-[var(--rs-status-danger-bg)] text-[var(--rs-status-danger)]"
                  : "border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] hover:bg-[var(--rs-bg-subtle)]"
              }`}
            >
              <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
              {recipe.likesCount ?? 0}
            </button>

            <button
              type="button"
              onClick={() => {
                setPlanServings(currentServings);
                setPlannerModalOpen(true);
              }}
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-4 text-sm font-medium hover:bg-[var(--rs-bg-subtle)]"
            >
              <CalendarPlus className="h-4 w-4 text-[var(--rs-brand-primary)]" />
              Plan
            </button>

            <button
              type="button"
              onClick={() => openComposer({ remixOf: recipe.id })}
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-4 text-sm font-medium hover:bg-[var(--rs-bg-subtle)]"
            >
              <GitFork className="h-4 w-4" />
              Remix
            </button>

            {isOwner && (
              <>
                <button
                  type="button"
                  onClick={() => openComposer({ recipeId: recipe.id })}
                  className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-4 text-sm font-medium hover:bg-[var(--rs-bg-subtle)]"
                >
                  <Edit3 className="h-4 w-4" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (window.confirm(`Delete "${recipe.title}"?`)) {
                      const ok = await deleteRecipe(recipe.id);
                      if (ok) openExplore({});
                    }
                  }}
                  aria-label="Delete recipe"
                  className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--rs-status-danger)]/40 bg-[var(--rs-status-danger-bg)] px-4 text-sm font-medium text-[var(--rs-status-danger)]"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              aria-label="Print recipe"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] hover:bg-[var(--rs-bg-subtle)]"
            >
              <Printer className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share recipe"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] hover:bg-[var(--rs-bg-subtle)]"
            >
              <Share2 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              aria-label="Report recipe"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] text-[var(--rs-text-muted)] hover:text-[var(--rs-status-danger)]"
            >
              <Flag className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="overflow-hidden rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-subtle)] shadow-lg">
            <img src={recipe.coverImageUrl} alt={recipe.title} className="aspect-[4/3] w-full object-cover" />
          </div>
          {recipe.galleryImages?.length > 0 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {recipe.galleryImages.map((img, i) => (
                <img
                  key={img.id || i}
                  src={img.url}
                  alt={img.altText || recipe.title}
                  className="h-16 w-20 shrink-0 rounded-xl border border-[var(--rs-border-subtle)] object-cover"
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {matchedAllergens.length > 0 && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[var(--rs-status-danger)]/30 bg-[var(--rs-status-danger-bg)] px-4 py-3 text-sm font-medium text-[var(--rs-status-danger)]">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            Allergen Alert: Based on your dietary profile, this recipe contains{" "}
            <strong>{matchedAllergens.join(", ")}</strong>.
          </span>
        </div>
      )}

      <section className="mt-10 grid gap-10 lg:grid-cols-[380px_1fr]">
        <aside className="space-y-6">
          <div className="sticky top-24 rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">Ingredients</h2>
              <span className="text-xs font-medium text-[var(--rs-text-muted)] tabular-nums">
                {currentServings} servings
              </span>
            </div>

            <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--rs-bg-subtle)] p-2.5">
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                <button
                  type="button"
                  onClick={() => setServings(Math.max(1, currentServings - 1))}
                  aria-label="Decrease servings"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--rs-bg-surface)] text-sm font-bold shadow-sm hover:bg-[var(--rs-brand-subtle)]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[2.2rem] text-center text-sm font-bold tabular-nums" aria-live="polite">
                  {currentServings}
                </span>
                <button
                  type="button"
                  onClick={() => setServings(Math.min(100, currentServings + 1))}
                  aria-label="Increase servings"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--rs-bg-surface)] text-sm font-bold shadow-sm hover:bg-[var(--rs-brand-subtle)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex gap-1">
                {[0.5, 1, 2, 3].map((mult) => {
                  const target = Math.max(1, Math.round(recipe.baseServings * mult));
                  return (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => setServings(target)}
                      className={`rounded-full px-2 py-1 text-xs font-semibold tabular-nums transition-colors ${
                        currentServings === target
                          ? "bg-[var(--rs-brand-primary)] text-white"
                          : "text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-surface)]"
                      }`}
                    >
                      {mult}x
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Measurement unit system"
              className="no-print mt-3 grid grid-cols-3 rounded-xl bg-[var(--rs-bg-subtle)] p-1 text-xs font-semibold"
            >
              {[
                { key: "original", label: "Original" },
                { key: "metric", label: "Metric (g/ml)" },
                { key: "imperial", label: "US (cups/oz)" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  role="radio"
                  aria-checked={currentUnitSystem === opt.key}
                  onClick={() => setUnitSystem(opt.key)}
                  className={`rounded-lg py-1.5 transition-all ${
                    currentUnitSystem === opt.key
                      ? "bg-[var(--rs-bg-surface)] text-[var(--rs-text-primary)] shadow-sm"
                      : "text-[var(--rs-text-muted)] hover:text-[var(--rs-text-primary)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-5">
              {(recipe.ingredientGroups || []).map((group) => (
                <div key={group.id} className="print-avoid-break">
                  {group.title && (
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--rs-brand-text)]">
                      {group.title}
                    </h3>
                  )}
                  <ul className="space-y-2">
                    {(group.items || []).map((item) => {
                      const converted = convertIngredient(item, scaleFactor, currentUnitSystem);
                      const checked = Boolean(checkedIngredients[item.id]);
                      return (
                        <li key={item.id}>
                          <label
                            className={`flex cursor-pointer items-start gap-2.5 rounded-xl px-2 py-1.5 text-sm transition-opacity ${
                              checked ? "opacity-50 line-through" : "hover:bg-[var(--rs-bg-subtle)]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setCheckedIngredients((prev) => ({
                                  ...prev,
                                  [item.id]: !prev[item.id],
                                }))
                              }
                              className="no-print mt-1 h-4 w-4 rounded accent-[var(--rs-brand-primary)]"
                            />
                            <span>
                              {converted.qtyText && (
                                <strong className="font-semibold tabular-nums text-[var(--rs-text-primary)]">
                                  {converted.qtyText}{" "}
                                  {converted.unitText ? `${converted.unitText} ` : ""}
                                </strong>
                              )}
                              {!converted.qtyText && converted.unitText && (
                                <em className="mr-1 text-xs text-[var(--rs-text-muted)]">
                                  ({converted.unitText})
                                </em>
                              )}
                              <span>{item.displayName}</span>
                              {item.prepNote && (
                                <span className="text-[var(--rs-text-muted)]">, {item.prepNote}</span>
                              )}
                              {item.isOptional && (
                                <span className="ml-1 text-xs text-[var(--rs-text-muted)]">(optional)</span>
                              )}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            {recipe.nutrition && (
              <div className="mt-6 border-t border-[var(--rs-border-subtle)] pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--rs-text-muted)]">
                  Estimated Nutrition / Serving
                </p>
                <div className="mt-2.5 grid grid-cols-4 gap-2 text-center">
                  <div className="rounded-xl bg-[var(--rs-bg-subtle)] p-2">
                    <p className="text-sm font-bold tabular-nums">{recipe.nutrition.calories}</p>
                    <p className="text-[11px] text-[var(--rs-text-muted)]">kcal</p>
                  </div>
                  <div className="rounded-xl bg-[var(--rs-bg-subtle)] p-2">
                    <p className="text-sm font-bold tabular-nums">{recipe.nutrition.proteinG}g</p>
                    <p className="text-[11px] text-[var(--rs-text-muted)]">Protein</p>
                  </div>
                  <div className="rounded-xl bg-[var(--rs-bg-subtle)] p-2">
                    <p className="text-sm font-bold tabular-nums">{recipe.nutrition.carbsG}g</p>
                    <p className="text-[11px] text-[var(--rs-text-muted)]">Carbs</p>
                  </div>
                  <div className="rounded-xl bg-[var(--rs-bg-subtle)] p-2">
                    <p className="text-sm font-bold tabular-nums">{recipe.nutrition.fatG}g</p>
                    <p className="text-[11px] text-[var(--rs-text-muted)]">Fat</p>
                  </div>
                </div>
                <p className="mt-2.5 text-[11px] text-[var(--rs-text-muted)]">
                  Nutrition estimates &amp; dietary labels are self-reported. Read our{" "}
                  <Link href="/disclaimer" className="font-semibold text-[var(--rs-brand-primary)] hover:underline">
                    Food Safety Disclaimer
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>
        </aside>

        <div className="space-y-12">
          <div>
            <h2 className="font-display text-2xl font-bold">Instructions</h2>
            <ol className="mt-5 space-y-5">
              {(recipe.steps || []).map((step, idx) => {
                const tempLabel = formatTemperature(step.temperatureC, currentUnitSystem);
                return (
                  <li
                    key={step.id}
                    className="print-avoid-break flex gap-4 rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-5 shadow-sm"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--rs-brand-primary)] text-sm font-bold text-white tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="flex-1">
                      {step.phaseTitle && (
                        <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[var(--rs-brand-text)]">
                          {step.phaseTitle}
                        </p>
                      )}
                      <p className="text-[17px] leading-relaxed text-[var(--rs-text-primary)]">
                        {step.instruction}
                      </p>
                      {(step.timerSeconds || tempLabel) && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {step.timerSeconds && (
                            <button
                              type="button"
                              onClick={() =>
                                openCookMode(recipe.id, {
                                  step: idx,
                                  servings: currentServings,
                                  units: currentUnitSystem,
                                })
                              }
                              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rs-brand-subtle)] px-3 py-1 text-xs font-semibold text-[var(--rs-brand-text)]"
                            >
                              <Timer className="h-3.5 w-3.5" />
                              {formatTimerSeconds(step.timerSeconds)} · {step.timerLabel || "Timer"}
                            </button>
                          )}
                          {tempLabel && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--rs-bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--rs-text-secondary)] tabular-nums">
                              Oven/Pan: {tempLabel}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="no-print border-t border-[var(--rs-border-subtle)] pt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-2">
                {[
                  { key: "reviews", label: `Cook Logs & Reviews (${recipeReviews.length})` },
                  { key: "qa", label: `Q&A (${recipeComments.length})` },
                  { key: "remixes", label: `Remixes (${remixes.length})` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                      activeTab === tab.key
                        ? "bg-[var(--rs-text-primary)] text-[var(--rs-bg-canvas)]"
                        : "bg-[var(--rs-bg-subtle)] text-[var(--rs-text-secondary)]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === "reviews" && (
                <button
                  type="button"
                  onClick={() => setCookLogModalOpen(true)}
                  className="rounded-full bg-[var(--rs-brand-primary)] px-4 py-2 text-xs font-semibold text-white"
                >
                  Log &ldquo;I Made It&rdquo;
                </button>
              )}
            </div>

            {activeTab === "reviews" && (
              <div className="mt-6 space-y-4">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--rs-text-secondary)]">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(e) => setVerifiedOnly(e.target.checked)}
                    className="rounded accent-[var(--rs-brand-primary)]"
                  />
                  Verified Cook Logs only
                </label>

                {displayedReviews.length === 0 ? (
                  <p className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-6 text-sm text-[var(--rs-text-muted)]">
                    No cook logs yet. Be the first to share how it turned out!
                  </p>
                ) : (
                  displayedReviews.map((rev) => {
                    const reviewer = usersById.get(rev.userId);
                    return (
                      <div
                        key={rev.id}
                        className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            {reviewer && (
                              <img src={reviewer.avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
                            )}
                            <div>
                              <p className="text-sm font-semibold">{reviewer?.displayName || "Chef"}</p>
                              <p className="text-xs text-[var(--rs-status-warning)] tabular-nums">
                                {"★".repeat(rev.rating)}
                              </p>
                            </div>
                          </div>
                          {rev.isVerifiedCook && (
                            <span className="rounded-full bg-[var(--rs-status-success-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--rs-status-success)]">
                              Verified Cook Log
                            </span>
                          )}
                        </div>
                        <p className="mt-3 text-sm text-[var(--rs-text-secondary)]">{rev.body}</p>
                        {rev.modificationsNote && (
                          <p className="mt-2 rounded-xl bg-[var(--rs-bg-subtle)] px-3 py-2 text-xs text-[var(--rs-text-secondary)]">
                            <strong>Tweak:</strong> {rev.modificationsNote}
                          </p>
                        )}
                        {rev.photos?.length > 0 && (
                          <div className="mt-3 flex gap-2">
                            {rev.photos.map((src, i) => (
                              <img
                                key={i}
                                src={src}
                                alt="Finished dish"
                                className="h-20 w-24 rounded-xl object-cover"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === "qa" && (
              <div className="mt-6 space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    addComment({ recipeId: recipe.id, body: commentBody });
                    setCommentBody("");
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={commentBody}
                    onChange={(e) => setCommentBody(e.target.value)}
                    placeholder="Ask a cooking question or share a tip..."
                    className="flex-1 rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-4 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[var(--rs-brand-primary)] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    Post
                  </button>
                </form>

                {topComments.map((c) => {
                  const commenter = usersById.get(c.userId);
                  const replies = recipeComments.filter((r) => r.parentCommentId === c.id);
                  return (
                    <div
                      key={c.id}
                      className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-4"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[var(--rs-text-primary)]">
                            @{c.authorHandle || commenter?.handle || "chef"}
                          </span>
                          {c.userId === recipe.authorId && (
                            <span className="rounded-full bg-[var(--rs-brand-subtle)] px-2 py-0.5 text-[10px] font-bold text-[var(--rs-brand-text)]">
                              Creator
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {(c.userId === activeUser?.id || isMod) && (
                            <button
                              type="button"
                              onClick={async () => {
                                const ok = await deleteComment(c.id);
                                if (ok && liveComments) {
                                  setLiveComments((prev) => prev.filter((item) => item.id !== c.id));
                                }
                              }}
                              aria-label="Delete comment"
                              className="text-[var(--rs-text-muted)] hover:text-[var(--rs-status-danger)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              submitReport({
                                targetType: "COMMENT",
                                targetId: c.id,
                                targetLabel: `Comment: ${c.body.slice(0, 40)}`,
                                reason: "Harassment or Spam",
                                details: "Reported from recipe discussion",
                              })
                            }
                            aria-label="Report comment"
                            className="text-[var(--rs-text-muted)] hover:text-[var(--rs-status-danger)]"
                          >
                            <Flag className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1.5 text-sm text-[var(--rs-text-secondary)]">{c.body}</p>
                      <button
                        type="button"
                        onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--rs-brand-primary)]"
                      >
                        <MessageSquare className="h-3 w-3" />
                        Reply
                      </button>

                      {replyingTo === c.id && (
                        <div className="mt-2 flex gap-2">
                          <input
                            type="text"
                            value={replyBody}
                            onChange={(e) => setReplyBody(e.target.value)}
                            placeholder="Write a reply..."
                            className="flex-1 rounded-lg border border-[var(--rs-border-subtle)] px-3 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              addComment({ recipeId: recipe.id, body: replyBody, parentCommentId: c.id });
                              setReplyBody("");
                              setReplyingTo(null);
                            }}
                            className="rounded-lg bg-[var(--rs-brand-primary)] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Send
                          </button>
                        </div>
                      )}

                      {replies.length > 0 && (
                        <div className="mt-3 space-y-2 border-l-2 border-[var(--rs-border-subtle)] pl-3">
                          {replies.map((rep) => {
                            const repUser = usersById.get(rep.userId);
                            return (
                              <div key={rep.id} className="text-xs">
                                <span className="font-semibold">@{repUser?.handle}</span>
                                {rep.userId === recipe.authorId && (
                                  <span className="ml-1.5 rounded-full bg-[var(--rs-brand-subtle)] px-2 py-0.5 text-[10px] font-bold text-[var(--rs-brand-text)]">
                                    Creator
                                  </span>
                                )}
                                <p className="mt-0.5 text-sm text-[var(--rs-text-secondary)]">{rep.body}</p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === "remixes" && (
              <div className="mt-6 space-y-3">
                {remixes.length === 0 ? (
                  <p className="text-sm text-[var(--rs-text-muted)]">
                    No community remixes yet. Click &ldquo;Remix&rdquo; above to publish your adaptation!
                  </p>
                ) : (
                  remixes.map((rm) => {
                    const rmAuthor = usersById.get(rm.authorId);
                    return (
                      <button
                        key={rm.id}
                        type="button"
                        onClick={() => openRecipe(rm.id)}
                        className="flex w-full items-center justify-between rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-4 text-left hover:border-[var(--rs-brand-primary)]"
                      >
                        <div>
                          <p className="font-display font-bold text-[var(--rs-text-primary)]">{rm.title}</p>
                          <p className="mt-1 text-xs text-[var(--rs-text-muted)]">
                            by @{rmAuthor?.handle} · {rm.remixNote}
                          </p>
                        </div>
                        <GitFork className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {plannerModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setPlannerModalOpen(false)}
        >
          <div
            className="animate-rs-modal w-full max-w-md rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">Schedule to Meal Plan</h3>
              <button type="button" onClick={() => setPlannerModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">Day</label>
                <div className="mt-1.5 grid grid-cols-7 gap-1">
                  {DAYS.map((d, i) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setPlanDay(i)}
                      className={`rounded-lg py-2 text-xs font-semibold ${
                        planDay === i ? "bg-[var(--rs-brand-primary)] text-white" : "bg-[var(--rs-bg-subtle)]"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">Slot</label>
                <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                  {SLOTS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setPlanSlot(s)}
                      className={`rounded-lg py-2 text-xs font-semibold ${
                        planSlot === s ? "bg-[var(--rs-brand-primary)] text-white" : "bg-[var(--rs-bg-subtle)]"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">Servings</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={planServings}
                  onChange={(e) => setPlanServings(Number(e.target.value) || 1)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  addMealPlanEntry({
                    dayIndex: planDay,
                    slot: planSlot,
                    recipeId: recipe.id,
                    servings: planServings,
                  });
                  setPlannerModalOpen(false);
                }}
                className="w-full rounded-full bg-[var(--rs-brand-primary)] py-3 text-sm font-semibold text-white"
              >
                Add to {DAYS[planDay]} {planSlot}
              </button>
            </div>
          </div>
        </div>
      )}

      {cookLogModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setCookLogModalOpen(false)}
        >
          <div
            className="animate-rs-modal w-full max-w-md rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">Log &ldquo;I Made It&rdquo;</h3>
              <button type="button" onClick={() => setCookLogModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              className="mt-4 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                submitReview({
                  recipeId: recipe.id,
                  rating: ratingInput,
                  body: reviewBody,
                  modificationsNote: modNotes,
                  photos: photoUrl.trim() ? [photoUrl.trim()] : [],
                });
                setReviewBody("");
                setModNotes("");
                setPhotoUrl("");
                setCookLogModalOpen(false);
              }}
            >
              <div>
                <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">Rating</label>
                <div className="mt-1.5 flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingInput(star)}
                      className={`text-2xl ${
                        star <= ratingInput ? "text-[var(--rs-status-warning)]" : "text-[var(--rs-border-strong)]"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                required
                rows={3}
                value={reviewBody}
                onChange={(e) => setReviewBody(e.target.value)}
                placeholder="Share texture, flavor, or timing tips..."
                className="w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-3 text-sm"
              />
              <input
                type="text"
                value={modNotes}
                onChange={(e) => setModNotes(e.target.value)}
                placeholder="Modifications (marks as Verified Cook Log)"
                className="w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-2 text-sm"
              />
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="Dish Photo URL (optional)"
                className="w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[var(--rs-brand-primary)] py-3 text-sm font-semibold text-white"
              >
                Publish Cook Log
              </button>
            </form>
          </div>
        </div>
      )}

      {reportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setReportModalOpen(false)}
        >
          <div
            className="animate-rs-modal w-full max-w-md rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">Report Content</h3>
              <button type="button" onClick={() => setReportModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              className="mt-4 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                submitReport({
                  targetType: "RECIPE",
                  targetId: recipe.id,
                  targetLabel: recipe.title,
                  reason: reportReason,
                  details: reportDetails,
                });
                setReportDetails("");
                setReportModalOpen(false);
              }}
            >
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-2 text-sm"
              >
                <option>Misleading Allergen Info</option>
                <option>Unsafe Food Guidance</option>
                <option>Plagiarism / Copyright</option>
                <option>Spam</option>
              </select>
              <textarea
                rows={3}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Provide details for our moderation team..."
                className="w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-3 text-sm"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[var(--rs-status-danger)] py-3 text-sm font-semibold text-white"
              >
                Submit Report
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
