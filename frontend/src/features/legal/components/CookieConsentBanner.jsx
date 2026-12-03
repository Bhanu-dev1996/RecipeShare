"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Cookie, SlidersHorizontal, X } from "lucide-react";

const CONSENT_STORAGE_KEY = "recipeshare_cookie_consent";
const CONSENT_VERSION = "1.0";

export function readCookieConsent() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeCookieConsent({ preferences, analytics }) {
  const payload = {
    version: CONSENT_VERSION,
    essential: true,
    preferences: Boolean(preferences),
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
      window.dispatchEvent(new CustomEvent("rs:cookie-consent-updated", { detail: payload }));
    } catch {
      // Ignore storage quota errors
    }
  }
  return payload;
}

export function CookiePreferencesPanel({ onSaved }) {
  const [preferences, setPreferences] = useState(true);
  const [analytics, setAnalytics] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");
  const [currentConsent, setCurrentConsent] = useState(null);

  useEffect(() => {
    const existing = readCookieConsent();
    if (existing) {
      setPreferences(Boolean(existing.preferences));
      setAnalytics(Boolean(existing.analytics));
      setCurrentConsent(existing);
    }
  }, []);

  const saveChoice = (prefs, an) => {
    const next = writeCookieConsent({ preferences: prefs, analytics: an });
    setPreferences(next.preferences);
    setAnalytics(next.analytics);
    setCurrentConsent(next);
    setSavedNotice("Cookie preferences saved.");
    onSaved?.(next);
  };

  return (
    <div className="rounded-2xl border border-[#EAE4DA] bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cookie className="h-5 w-5 text-[#D65B36]" />
          <h3 className="font-display text-lg font-bold text-[#252525]">
            Manage Cookie &amp; Storage Preferences
          </h3>
        </div>
        {currentConsent?.updatedAt && (
          <span className="text-xs text-[#6E6C66]">
            Consent v{currentConsent.version} recorded
          </span>
        )}
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-start justify-between gap-4 rounded-xl border border-[#EAE4DA] bg-[#FFFDF9] p-4">
          <div>
            <p className="text-sm font-semibold text-[#252525]">Essential storage</p>
            <p className="mt-0.5 text-xs text-[#4A4A48]">
              Required for sign-in sessions, password recovery, OAuth state, and saving your consent choice.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#EEF4EC] px-2.5 py-1 text-[11px] font-semibold text-[#3F5C33]">
            Always active
          </span>
        </div>

        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#EAE4DA] p-4 hover:bg-[#FFFDF9]">
          <div>
            <p className="text-sm font-semibold text-[#252525]">Kitchen preferences</p>
            <p className="mt-0.5 text-xs text-[#4A4A48]">
              Remembers UI preferences, meal planner entries, and local grocery checklist items.
            </p>
          </div>
          <input
            type="checkbox"
            checked={preferences}
            onChange={(e) => setPreferences(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-[#B84420]"
          />
        </label>

        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#EAE4DA] p-4 hover:bg-[#FFFDF9]">
          <div>
            <p className="text-sm font-semibold text-[#252525]">Optional analytics</p>
            <p className="mt-0.5 text-xs text-[#4A4A48]">
              Blocked unless explicitly opted in. Currently no third-party ad or analytics trackers are active.
            </p>
          </div>
          <input
            type="checkbox"
            checked={analytics}
            onChange={(e) => setAnalytics(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-[#B84420]"
          />
        </label>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-lg bg-[#EEF4EC] px-3 py-2 text-xs font-medium text-[#3F5C33]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => saveChoice(true, true)}
          className="h-10 rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
        >
          Accept optional
        </button>
        <button
          type="button"
          onClick={() => saveChoice(false, false)}
          className="h-10 rounded-lg border border-[#D4CBC0] bg-white px-4 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
        >
          Reject optional
        </button>
        <button
          type="button"
          onClick={() => saveChoice(preferences, analytics)}
          className="h-10 rounded-lg border border-[#B84420] bg-[#FCEBE5] px-4 text-xs font-semibold text-[#B84420] hover:bg-[#f9dcd2]"
        >
          Save my choices
        </button>
      </div>
    </div>
  );
}

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [managing, setManaging] = useState(false);

  useEffect(() => {
    const existing = readCookieConsent();
    if (!existing) {
      setVisible(true);
    }

    const openHandler = () => {
      setManaging(true);
      setVisible(true);
    };
    window.addEventListener("rs:open-cookie-settings", openHandler);
    return () => window.removeEventListener("rs:open-cookie-settings", openHandler);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie and storage preferences"
      className="no-print fixed inset-x-0 bottom-0 z-50 border-t border-[#EAE4DA] bg-[#FFFDF9] p-4 shadow-2xl sm:p-5"
    >
      <div className="mx-auto max-w-5xl">
        {managing ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setManaging(false);
                if (readCookieConsent()) setVisible(false);
              }}
              aria-label="Close cookie preferences"
              className="absolute top-4 right-4 rounded-lg p-1.5 text-[#6E6C66] hover:bg-[#F5F1EA]"
            >
              <X className="h-4 w-4" />
            </button>
            <CookiePreferencesPanel
              onSaved={() => {
                setManaging(false);
                setVisible(false);
              }}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="flex items-center gap-2 text-sm font-bold text-[#252525]">
                <Cookie className="h-4 w-4 text-[#D65B36]" />
                Cookie &amp; Storage Choices
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#4A4A48]">
                RecipeShare uses essential storage for sign-in and security, plus optional storage for kitchen preferences. Review details in our{" "}
                <Link href="/cookies" className="font-semibold text-[#B84420] underline">
                  Cookie Policy
                </Link>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setManaging(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D4CBC0] bg-white px-3.5 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Manage preferences
              </button>
              <button
                type="button"
                onClick={() => {
                  writeCookieConsent({ preferences: false, analytics: false });
                  setVisible(false);
                }}
                className="h-10 rounded-lg border border-[#D4CBC0] bg-white px-3.5 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
              >
                Reject optional
              </button>
              <button
                type="button"
                onClick={() => {
                  writeCookieConsent({ preferences: true, analytics: true });
                  setVisible(false);
                }}
                className="h-10 rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
              >
                Accept optional
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
