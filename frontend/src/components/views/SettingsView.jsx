"use client";

import { useState } from "react";
import { Download, Loader2, Upload } from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";
import { ALLERGEN_OPTIONS, DIETARY_OPTIONS } from "@/lib/seedData";
import { uploadRecipeImageFile } from "@/lib/supabaseClient";

export default function SettingsView() {
  const {
    activeUser,
    authSession,
    recipes,
    cookbooks,
    updateActiveUserProfile,
    pushToast,
  } = useAppStore();

  const [displayName, setDisplayName] = useState(activeUser?.displayName || "");
  const [bio, setBio] = useState(activeUser?.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(activeUser?.avatarUrl || "");
  const [avatarPath, setAvatarPath] = useState(activeUser?.avatarPath || null);
  const [countryCode, setCountryCode] = useState(activeUser?.countryCode || "");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [preferredUnits, setPreferredUnits] = useState(activeUser?.preferredUnits || "original");
  const [dietaryPreferences, setDietaryPreferences] = useState(activeUser?.dietaryPreferences || []);
  const [excludedAllergens, setExcludedAllergens] = useState(activeUser?.excludedAllergens || []);

  const toggleItem = (setter, list, val) => {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      user: activeUser,
      recipes: recipes.filter((r) => r.authorId === activeUser?.id),
      cookbooks: cookbooks.filter((c) => c.ownerId === activeUser?.id),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `recipeshare-${activeUser?.handle}-export.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold">Profile &amp; Culinary Settings</h1>
      <p className="mt-1 text-sm text-[var(--rs-text-muted)]">
        Edit your public profile, avatar, dietary preferences, allergen exclusions, and measurement units.
      </p>

      <form
        className="mt-8 space-y-6 rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-6 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          updateActiveUserProfile({
            displayName,
            bio,
            avatarUrl,
            avatarPath,
            countryCode,
            preferredUnits,
            dietaryPreferences,
            excludedAllergens,
          });
        }}
      >
        {/* Avatar Preview & Upload */}
        <div className="flex flex-wrap items-center gap-4">
          <img
            src={avatarUrl || activeUser?.avatarUrl}
            alt={displayName}
            className="h-16 w-16 rounded-full object-cover ring-2 ring-[var(--rs-border-subtle)]"
          />
          <div className="flex-1 space-y-2">
            <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">
              Avatar Image
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => {
                  setAvatarUrl(e.target.value);
                  setAvatarPath(e.target.value);
                }}
                placeholder="https://..."
                className="min-w-[200px] flex-1 rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-3 py-2 text-xs"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--rs-border-strong)] bg-[var(--rs-bg-subtle)] px-3 py-2 text-xs font-semibold">
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-[var(--rs-brand-primary)]" />
                )}
                <span>{uploadingAvatar ? "Uploading..." : "Upload Avatar"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingAvatar(true);
                    try {
                      const uploaded = await uploadRecipeImageFile(
                        file,
                        activeUser?.id || "anon",
                        authSession?.access_token
                      );
                      setAvatarUrl(uploaded.publicUrl);
                      setAvatarPath(uploaded.storagePath);
                      pushToast("Avatar uploaded");
                    } catch (err) {
                      pushToast(err.message || "Avatar upload failed", "warning");
                    } finally {
                      setUploadingAvatar(false);
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">
              Country / Region (Optional)
            </label>
            <input
              type="text"
              maxLength={10}
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              placeholder="e.g. IN, US, UK"
              className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">Bio</label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] p-3 text-sm"
          />
        </div>

        <div>
          <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">
            Default Measurement System
          </label>
          <select
            value={preferredUnits}
            onChange={(e) => setPreferredUnits(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-3 py-2.5 text-sm"
          >
            <option value="original">Author&apos;s Original Units</option>
            <option value="metric">Metric (g, ml, °C)</option>
            <option value="imperial">US Customary (cups, oz, °F)</option>
          </select>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">
            Dietary Preferences
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {DIETARY_OPTIONS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleItem(setDietaryPreferences, dietaryPreferences, tag)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  dietaryPreferences.includes(tag)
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
            Excluded Allergens (Highlighted on recipes &amp; filtered when active)
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {ALLERGEN_OPTIONS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => toggleItem(setExcludedAllergens, excludedAllergens, a)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  excludedAllergens.includes(a)
                    ? "bg-[var(--rs-status-danger)] text-white"
                    : "bg-[var(--rs-bg-subtle)] text-[var(--rs-text-secondary)]"
                }`}
              >
                No {a}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rs-border-subtle)] pt-4">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--rs-border-strong)] px-4 py-2 text-xs font-semibold"
          >
            <Download className="h-4 w-4" />
            Export My Data (JSON)
          </button>

          <button
            type="submit"
            className="rounded-full bg-[var(--rs-brand-primary)] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </main>
  );
}
