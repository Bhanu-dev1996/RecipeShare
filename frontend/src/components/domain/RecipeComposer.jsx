"use client";

import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ClipboardPaste,
  GitFork,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";
import { ALLERGEN_OPTIONS, COURSE_OPTIONS, CUISINE_OPTIONS, DIETARY_OPTIONS } from "@/lib/seedData";
import { parseIngredientLines, UNIT_OPTIONS } from "@/lib/units";
import { uploadRecipeImageFile } from "@/lib/supabaseClient";

export default function RecipeComposer({ existingRecipe = null, remixSource = null }) {
  const {
    saveOrUpdateRecipe,
    pushToast,
    openRecipe,
    openExplore,
    activeUser,
    authSession,
    cuisines,
    categories,
  } = useAppStore();

  const cuisineOptions = cuisines?.length > 0 ? cuisines.map((c) => c.name) : CUISINE_OPTIONS;
  const courseOptions = categories?.length > 0 ? categories.map((c) => c.name) : COURSE_OPTIONS;

  const initialSource = existingRecipe || remixSource;

  const [title, setTitle] = useState(
    existingRecipe
      ? existingRecipe.title
      : remixSource
      ? `${remixSource.title} (Remix)`
      : ""
  );
  const [summary, setSummary] = useState(initialSource?.summary || "");
  const [coverImageUrl, setCoverImageUrl] = useState(
    initialSource?.coverImageUrl ||
      "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1200"
  );
  const [coverImagePath, setCoverImagePath] = useState(initialSource?.coverImagePath || null);
  const [galleryImages, setGalleryImages] = useState(initialSource?.galleryImages || []);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [baseServings, setBaseServings] = useState(initialSource?.baseServings || 4);
  const [prepMinutes, setPrepMinutes] = useState(initialSource?.prepMinutes ?? 15);
  const [cookMinutes, setCookMinutes] = useState(initialSource?.cookMinutes ?? 20);
  const [difficulty, setDifficulty] = useState(initialSource?.difficulty || "Easy");
  const [course, setCourse] = useState(initialSource?.course || "Dinner");
  const [cuisine, setCuisine] = useState(initialSource?.cuisine || "Mediterranean");
  const [dietaryTags, setDietaryTags] = useState(initialSource?.dietaryTags || []);
  const [allergens, setAllergens] = useState(initialSource?.allergens || []);
  const [remixNote, setRemixNote] = useState(existingRecipe?.remixNote || "");

  const [ingredientGroups, setIngredientGroups] = useState(
    initialSource?.ingredientGroups || [
      {
        id: `grp-${Date.now()}`,
        title: "Main Ingredients",
        items: [
          {
            id: `ing-${Date.now()}`,
            quantityNum: 1,
            unit: "cup",
            displayName: "",
            prepNote: "",
            isOptional: false,
            aisle: "Pantry & Dry Goods",
          },
        ],
      },
    ]
  );

  const [steps, setSteps] = useState(
    initialSource?.steps || [
      {
        id: `step-${Date.now()}`,
        phaseTitle: "",
        instruction: "",
        timerSeconds: null,
        timerLabel: "",
        temperatureC: null,
      },
    ]
  );

  const [pasteModalOpen, setPasteModalOpen] = useState(false);
  const [pasteTargetGroupIdx, setPasteTargetGroupIdx] = useState(0);
  const [rawPasteText, setRawPasteText] = useState("");
  const [lastSavedText, setLastSavedText] = useState("Ready");

  useEffect(() => {
    const timer = setTimeout(() => {
      setLastSavedText(`Auto-saved ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
    }, 800);
    return () => clearTimeout(timer);
  }, [title, summary, ingredientGroups, steps]);

  const toggleArray = (setter, list, val) => {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const updateIngredient = (gIdx, iIdx, patch) => {
    setIngredientGroups((prev) =>
      prev.map((g, gi) =>
        gi !== gIdx
          ? g
          : {
              ...g,
              items: g.items.map((item, ii) => (ii === iIdx ? { ...item, ...patch } : item)),
            }
      )
    );
  };

  const moveIngredient = (gIdx, iIdx, delta) => {
    setIngredientGroups((prev) =>
      prev.map((g, gi) => {
        if (gi !== gIdx) return g;
        const nextIdx = iIdx + delta;
        if (nextIdx < 0 || nextIdx >= g.items.length) return g;
        const copy = [...g.items];
        const [moved] = copy.splice(iIdx, 1);
        copy.splice(nextIdx, 0, moved);
        return { ...g, items: copy };
      })
    );
  };

  const moveStep = (idx, delta) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= steps.length) return;
    const copy = [...steps];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    setSteps(copy);
  };

  const isValidToPublish =
    title.trim().length >= 3 &&
    summary.trim().length > 0 &&
    coverImageUrl.trim().length > 0 &&
    ingredientGroups.some((g) => g.items.some((i) => i.displayName.trim().length > 0)) &&
    steps.some((s) => s.instruction.trim().length >= 10) &&
    (!remixSource || remixNote.trim().length > 0);

  const handleSubmit = async (status) => {
    if (status === "PUBLISHED" && !isValidToPublish) {
      pushToast("Please complete required fields before publishing", "warning");
      return;
    }

    const cleanedGroups = ingredientGroups.map((g) => ({
      ...g,
      items: g.items.filter((i) => i.displayName.trim().length > 0),
    }));
    const cleanedSteps = steps.filter((s) => s.instruction.trim().length > 0);

    const saved = await saveOrUpdateRecipe({
      ...(existingRecipe || {}),
      parentRecipeId: existingRecipe?.parentRecipeId || remixSource?.id || null,
      remixNote: remixSource || existingRecipe?.parentRecipeId ? remixNote.trim() : null,
      title: title.trim() || "Untitled Draft",
      summary: summary.trim(),
      coverImageUrl: coverImageUrl.trim(),
      coverImagePath,
      galleryImages,
      baseServings: Number(baseServings) || 4,
      prepMinutes: Number(prepMinutes) || 0,
      cookMinutes: Number(cookMinutes) || 0,
      difficulty,
      course,
      cuisine,
      dietaryTags,
      allergens,
      language: "en",
      status,
      ingredientGroups: cleanedGroups,
      steps: cleanedSteps,
    });

    if (saved) {
      openRecipe(saved.id);
    } else {
      openExplore({});
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Sticky Top Composer Bar */}
      <div className="sticky top-16 z-20 mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--rs-border-subtle)] rs-glass px-4 py-3 shadow-sm">
        <div>
          <h1 className="font-display text-xl font-bold">
            {existingRecipe ? "Edit Recipe" : remixSource ? "Remix Recipe" : "New Structured Recipe"}
          </h1>
          <p className="text-xs text-[var(--rs-text-muted)]">{lastSavedText}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSubmit("DRAFT")}
            className="rounded-full border border-[var(--rs-border-strong)] bg-[var(--rs-bg-surface)] px-4 py-2 text-xs font-semibold hover:bg-[var(--rs-bg-subtle)]"
          >
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => handleSubmit("PUBLISHED")}
            disabled={!isValidToPublish}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rs-brand-primary)] px-5 py-2 text-xs font-semibold text-white shadow-sm disabled:opacity-45"
          >
            <CheckCircle2 className="h-4 w-4" />
            Publish Recipe
          </button>
        </div>
      </div>

      {remixSource && (
        <div className="mb-6 rounded-2xl border border-[var(--rs-brand-primary)]/30 bg-[var(--rs-brand-subtle)] p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--rs-brand-text)]">
            <GitFork className="h-4 w-4" />
            Remixing &ldquo;{remixSource.title}&rdquo;
          </div>
          <label className="mt-2 block text-xs font-semibold text-[var(--rs-text-primary)]">
            What did you change? (Required for lineage attribution)
          </label>
          <input
            type="text"
            value={remixNote}
            onChange={(e) => setRemixNote(e.target.value)}
            placeholder="e.g. Made dairy-free by replacing butter with olive oil and cashew cream"
            className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-2 text-sm"
          />
        </div>
      )}

      <div className="space-y-8">
        {/* Basics & Metadata */}
        <section className="rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">1. Basics &amp; Culinary Metadata</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">
                Recipe Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Charred Harissa Chickpea & Herb Quinoa Bowl"
                className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">
                Short Summary *
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Concise 1-2 sentence overview for recipe cards and search previews..."
                className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] p-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">
                Cover Image (Upload to Supabase Storage or paste URL) *
              </label>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <input
                  type="url"
                  value={coverImageUrl}
                  onChange={(e) => {
                    setCoverImageUrl(e.target.value);
                    setCoverImagePath(null);
                  }}
                  className="min-w-[220px] flex-1 rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-3.5 py-2 text-sm"
                />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--rs-border-strong)] bg-[var(--rs-bg-subtle)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--rs-border-subtle)]">
                  {uploadingCover ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                  )}
                  <span>{uploadingCover ? "Uploading..." : "Upload File"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingCover(true);
                      try {
                        const uploaded = await uploadRecipeImageFile(
                          file,
                          activeUser?.id || "anon",
                          authSession?.access_token
                        );
                        setCoverImageUrl(uploaded.publicUrl);
                        setCoverImagePath(uploaded.storagePath);
                        pushToast("Image uploaded to recipe-media");
                      } catch (err) {
                        pushToast(err.message || "Upload failed", "warning");
                      } finally {
                        setUploadingCover(false);
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">
                  Additional Gallery Photos (Optional)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--rs-brand-primary)]">
                  <Plus className="h-3.5 w-3.5" />
                  <span>{uploadingGallery ? "Uploading..." : "Add Photo"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingGallery(true);
                      try {
                        const uploaded = await uploadRecipeImageFile(
                          file,
                          activeUser?.id || "anon",
                          authSession?.access_token
                        );
                        setGalleryImages((prev) => [
                          ...prev,
                          {
                            storagePath: uploaded.storagePath,
                            url: uploaded.publicUrl,
                            contentType: uploaded.contentType,
                            sizeBytes: uploaded.sizeBytes,
                            altText: title || "Recipe step photo",
                          },
                        ]);
                        pushToast("Gallery photo uploaded");
                      } catch (err) {
                        pushToast(err.message || "Gallery upload failed", "warning");
                      } finally {
                        setUploadingGallery(false);
                      }
                    }}
                  />
                </label>
              </div>
              {galleryImages.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {galleryImages.map((img, i) => (
                    <div key={i} className="relative">
                      <img src={img.url} alt="" className="h-16 w-20 rounded-xl object-cover" />
                      <button
                        type="button"
                        onClick={() => setGalleryImages((prev) => prev.filter((_, idx) => idx !== i))}
                        aria-label="Remove gallery photo"
                        className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--rs-status-danger)] text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs font-semibold text-[var(--rs-text-muted)]">Servings</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={baseServings}
                  onChange={(e) => setBaseServings(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--rs-text-muted)]">Prep (m)</label>
                <input
                  type="number"
                  min={0}
                  value={prepMinutes}
                  onChange={(e) => setPrepMinutes(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--rs-text-muted)]">Cook (m)</label>
                <input
                  type="number"
                  min={0}
                  value={cookMinutes}
                  onChange={(e) => setCookMinutes(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">
                  Additional Gallery Photos (Optional)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--rs-brand-primary)]">
                  <Plus className="h-3.5 w-3.5" />
                  <span>{uploadingGallery ? "Uploading..." : "Add Photo"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingGallery(true);
                      try {
                        const uploaded = await uploadRecipeImageFile(
                          file,
                          activeUser?.id || "anon",
                          authSession?.access_token
                        );
                        setGalleryImages((prev) => [
                          ...prev,
                          {
                            storagePath: uploaded.storagePath,
                            url: uploaded.publicUrl,
                            contentType: uploaded.contentType,
                            sizeBytes: uploaded.sizeBytes,
                            altText: title || "Recipe step photo",
                          },
                        ]);
                        pushToast("Gallery photo uploaded");
                      } catch (err) {
                        pushToast(err.message || "Gallery upload failed", "warning");
                      } finally {
                        setUploadingGallery(false);
                      }
                    }}
                  />
                </label>
              </div>
              {galleryImages.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {galleryImages.map((img, i) => (
                    <div key={i} className="relative">
                      <img src={img.url} alt="" className="h-16 w-20 rounded-xl object-cover" />
                      <button
                        type="button"
                        onClick={() => setGalleryImages((prev) => prev.filter((_, idx) => idx !== i))}
                        aria-label="Remove gallery photo"
                        className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--rs-status-danger)] text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs font-semibold text-[var(--rs-text-muted)]">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-2.5 py-2 text-sm"
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--rs-text-muted)]">Course</label>
                <select
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-2.5 py-2 text-sm"
                >
                  {courseOptions.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--rs-text-muted)]">Cuisine</label>
                <select
                  value={cuisine}
                  onChange={(e) => setCuisine(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-2.5 py-2 text-sm"
                >
                  {cuisineOptions.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">Dietary Tags</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {DIETARY_OPTIONS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleArray(setDietaryTags, dietaryTags, tag)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      dietaryTags.includes(tag)
                        ? "bg-[var(--rs-status-success)] text-white"
                        : "bg-[var(--rs-bg-subtle)] text-[var(--rs-text-secondary)]"
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase text-[var(--rs-status-danger)]">
                Contains Allergens
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {ALLERGEN_OPTIONS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => toggleArray(setAllergens, allergens, a)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      allergens.includes(a)
                        ? "bg-[var(--rs-status-danger)] text-white"
                        : "bg-[var(--rs-bg-subtle)] text-[var(--rs-text-secondary)]"
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Structured Ingredients Builder */}
        <section className="rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold">2. Structured Ingredients</h2>
              <p className="text-xs text-[var(--rs-text-muted)]">
                Stored cleanly so serving scaling, metric conversion, and grocery consolidation work automatically.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setIngredientGroups((prev) => [
                  ...prev,
                  { id: `grp-${Date.now()}`, title: "Sauce / Garnish", items: [] },
                ])
              }
              className="inline-flex items-center gap-1 rounded-full border border-[var(--rs-border-strong)] px-3 py-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> Add Group
            </button>
          </div>

          <div className="mt-5 space-y-6">
            {ingredientGroups.map((group, gIdx) => (
              <div
                key={group.id}
                className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] p-4"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <input
                    type="text"
                    value={group.title}
                    onChange={(e) =>
                      setIngredientGroups((prev) =>
                        prev.map((g, gi) => (gi === gIdx ? { ...g, title: e.target.value } : g))
                      )
                    }
                    placeholder="Group title (e.g. For the Marinade)"
                    className="rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-1.5 text-sm font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPasteTargetGroupIdx(gIdx);
                      setPasteModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rs-brand-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--rs-brand-text)]"
                  >
                    <ClipboardPaste className="h-3.5 w-3.5" />
                    Quick Paste Lines
                  </button>
                </div>

                <div className="space-y-2">
                  {group.items.map((item, iIdx) => (
                    <div key={item.id} className="grid grid-cols-12 items-center gap-2">
                      <input
                        type="number"
                        step="any"
                        placeholder="Qty"
                        value={item.quantityNum ?? ""}
                        onChange={(e) =>
                          updateIngredient(gIdx, iIdx, {
                            quantityNum: e.target.value === "" ? null : Number(e.target.value),
                          })
                        }
                        className="col-span-2 rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-2.5 py-1.5 text-sm tabular-nums"
                      />
                      <select
                        value={item.unit}
                        onChange={(e) => updateIngredient(gIdx, iIdx, { unit: e.target.value })}
                        className="col-span-2 rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-2 py-1.5 text-sm"
                      >
                        {UNIT_OPTIONS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Ingredient name *"
                        value={item.displayName}
                        onChange={(e) => updateIngredient(gIdx, iIdx, { displayName: e.target.value })}
                        className="col-span-4 rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-2.5 py-1.5 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Prep note"
                        value={item.prepNote || ""}
                        onChange={(e) => updateIngredient(gIdx, iIdx, { prepNote: e.target.value })}
                        className="col-span-2 rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-2.5 py-1.5 text-sm"
                      />
                      <div className="col-span-2 flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => moveIngredient(gIdx, iIdx, -1)}
                          aria-label="Move ingredient up"
                          className="rounded p-1 hover:bg-[var(--rs-bg-subtle)]"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveIngredient(gIdx, iIdx, 1)}
                          aria-label="Move ingredient down"
                          className="rounded p-1 hover:bg-[var(--rs-bg-subtle)]"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setIngredientGroups((prev) =>
                              prev.map((g, gi) =>
                                gi === gIdx
                                  ? { ...g, items: g.items.filter((_, ii) => ii !== iIdx) }
                                  : g
                              )
                            )
                          }
                          aria-label="Remove ingredient"
                          className="rounded p-1 text-[var(--rs-status-danger)] hover:bg-[var(--rs-status-danger-bg)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setIngredientGroups((prev) =>
                      prev.map((g, gi) =>
                        gi === gIdx
                          ? {
                              ...g,
                              items: [
                                ...g.items,
                                {
                                  id: `ing-${Date.now()}`,
                                  quantityNum: 1,
                                  unit: "tbsp",
                                  displayName: "",
                                  prepNote: "",
                                  isOptional: false,
                                  aisle: "Pantry & Dry Goods",
                                },
                              ],
                            }
                          : g
                      )
                    )
                  }
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--rs-brand-primary)]"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Ingredient Row
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Steps Builder */}
        <section className="rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-6 shadow-sm">
          <h2 className="font-display text-xl font-bold">3. Step-by-Step Instructions &amp; Timers</h2>
          <div className="mt-4 space-y-4">
            {steps.map((step, idx) => (
              <div
                key={step.id}
                className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-[var(--rs-brand-text)]">
                    Step {idx + 1}
                  </span>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => moveStep(idx, -1)} aria-label="Move step up">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => moveStep(idx, 1)} aria-label="Move step down">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSteps((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove step"
                      className="text-[var(--rs-status-danger)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={step.instruction}
                  onChange={(e) =>
                    setSteps((prev) =>
                      prev.map((s, i) => (i === idx ? { ...s, instruction: e.target.value } : s))
                    )
                  }
                  placeholder="Describe the action clearly (minimum 10 characters)..."
                  className="w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-3 text-sm"
                />
                <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                  <input
                    type="text"
                    value={step.phaseTitle || ""}
                    onChange={(e) =>
                      setSteps((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, phaseTitle: e.target.value } : s))
                      )
                    }
                    placeholder="Phase label (optional)"
                    className="rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    value={step.timerSeconds ? Math.round(step.timerSeconds / 60) : ""}
                    onChange={(e) =>
                      setSteps((prev) =>
                        prev.map((s, i) =>
                          i === idx
                            ? {
                                ...s,
                                timerSeconds: e.target.value ? Number(e.target.value) * 60 : null,
                              }
                            : s
                        )
                      )
                    }
                    placeholder="Timer minutes (optional)"
                    className="rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-1.5 text-xs tabular-nums"
                  />
                  <input
                    type="number"
                    value={step.temperatureC ?? ""}
                    onChange={(e) =>
                      setSteps((prev) =>
                        prev.map((s, i) =>
                          i === idx
                            ? { ...s, temperatureC: e.target.value ? Number(e.target.value) : null }
                            : s
                        )
                      )
                    }
                    placeholder="Temp °C (optional)"
                    className="rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-1.5 text-xs tabular-nums"
                  />
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              setSteps((prev) => [
                ...prev,
                {
                  id: `step-${Date.now()}`,
                  phaseTitle: "",
                  instruction: "",
                  timerSeconds: null,
                  timerLabel: "",
                  temperatureC: null,
                },
              ])
            }
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--rs-bg-subtle)] px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" /> Add Step
          </button>
        </section>
      </div>

      {/* Quick Paste Ingredients Modal */}
      {pasteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setPasteModalOpen(false)}
        >
          <div
            className="animate-rs-modal w-full max-w-lg rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">Quick-Paste Ingredients</h3>
              <button type="button" onClick={() => setPasteModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[var(--rs-text-muted)]">
              Paste one ingredient per line (e.g. &ldquo;1 1/2 cups flour, sifted&rdquo;).
            </p>
            <textarea
              rows={6}
              value={rawPasteText}
              onChange={(e) => setRawPasteText(e.target.value)}
              placeholder={"2 tbsp olive oil\n400 g chickpeas, drained\n1/2 tsp sea salt"}
              className="mt-3 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-3 text-sm"
            />
            <button
              type="button"
              onClick={() => {
                const parsed = parseIngredientLines(rawPasteText);
                setIngredientGroups((prev) =>
                  prev.map((g, gi) =>
                    gi === pasteTargetGroupIdx ? { ...g, items: [...g.items, ...parsed] } : g
                  )
                );
                setRawPasteText("");
                setPasteModalOpen(false);
                pushToast(`Parsed ${parsed.length} ingredients`);
              }}
              className="mt-4 w-full rounded-full bg-[var(--rs-brand-primary)] py-2.5 text-sm font-semibold text-white"
            >
              Parse &amp; Append
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
