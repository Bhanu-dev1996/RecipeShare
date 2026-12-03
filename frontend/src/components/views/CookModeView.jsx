"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ListChecks,
  Pause,
  Play,
  Smartphone,
  Timer,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";
import { convertIngredient, formatTemperature, formatTimerSeconds } from "@/lib/units";

function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Ignore audio restrictions
  }
}

export default function CookModeView({ recipeId, initialStep = 0, servings: optServings, units: optUnits }) {
  const { recipes, activeUser, submitReview, openRecipe, openExplore } = useAppStore();

  const recipe = useMemo(() => recipes.find((r) => r.id === recipeId) || null, [recipes, recipeId]);
  const servings = optServings || recipe?.baseServings || 4;
  const unitSystem = optUnits || activeUser?.preferredUnits || "original";

  const [stepIdx, setStepIdx] = useState(Math.max(0, initialStep));
  const [direction, setDirection] = useState("next");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [checkedItems, setCheckedItems] = useState({});
  const [timers, setTimers] = useState([]);
  const [muted, setMuted] = useState(false);
  const [wakeLocked, setWakeLocked] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [finishModalOpen, setFinishModalOpen] = useState(false);
  const [finishNote, setFinishNote] = useState("");
  const [finishRating, setFinishRating] = useState(5);

  const steps = recipe?.steps || [];
  const safeStepIdx = Math.min(stepIdx, Math.max(0, steps.length - 1));
  const currentStep = steps[safeStepIdx];

  useEffect(() => {
    let sentinel = null;
    async function acquire() {
      try {
        if ("wakeLock" in navigator) {
          sentinel = await navigator.wakeLock.request("screen");
          setWakeLocked(true);
        }
      } catch {
        setWakeLocked(false);
      }
    }
    acquire();
    return () => {
      if (sentinel) sentinel.release().catch(() => {});
    };
  }, []);

  useEffect(() => {
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (!recipe) return;
    try {
      const saved = localStorage.getItem(`cook_progress_${recipe.id}`);
      if (saved) setCheckedItems(JSON.parse(saved));
    } catch {
      // Ignore
    }
  }, [recipe]);

  useEffect(() => {
    if (!recipe) return;
    try {
      localStorage.setItem(`cook_progress_${recipe.id}`, JSON.stringify(checkedItems));
    } catch {
      // Ignore
    }
  }, [checkedItems, recipe]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) =>
        prev.map((t) => {
          if (t.status !== "running") return t;
          if (t.remaining <= 1) {
            if (!muted) playChime();
            return { ...t, remaining: 0, status: "done" };
          }
          return { ...t, remaining: t.remaining - 1 };
        })
      );
    }, 1000);
    return () => clearInterval(interval);
  }, [muted]);

  const goNext = useCallback(() => {
    if (safeStepIdx < steps.length - 1) {
      setDirection("next");
      setStepIdx((i) => i + 1);
    } else {
      setFinishModalOpen(true);
    }
  }, [safeStepIdx, steps.length]);

  const goPrev = useCallback(() => {
    if (safeStepIdx > 0) {
      setDirection("prev");
      setStepIdx((i) => i - 1);
    }
  }, [safeStepIdx]);

  useEffect(() => {
    const onKey = (e) => {
      if (finishModalOpen) return;
      if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key.toLowerCase() === "i") setDrawerOpen((o) => !o);
      else if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev, finishModalOpen]);

  if (!recipe) {
    return (
      <div className="p-10 text-center">
        <p className="text-lg font-semibold">Recipe not found</p>
        <button
          type="button"
          onClick={() => openExplore({})}
          className="mt-4 inline-block text-[var(--rs-brand-primary)] underline"
        >
          Return to Explore
        </button>
      </div>
    );
  }

  const scaleFactor = servings / recipe.baseServings;
  const progressPct = ((safeStepIdx + 1) / Math.max(1, steps.length)) * 100;

  const startStepTimer = (seconds, label) => {
    const id = `tmr-${Date.now()}`;
    setTimers((prev) => [
      ...prev,
      { id, label: label || `Step ${safeStepIdx + 1}`, total: seconds, remaining: seconds, status: "running" },
    ]);
  };

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ backgroundColor: "var(--rs-cook-bg)", color: "var(--rs-cook-text)" }}
    >
      <header className="sticky top-0 z-20 border-b border-[var(--rs-border-subtle)] bg-[var(--rs-cook-bg)]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => openRecipe(recipe.id)}
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[var(--rs-border-subtle)] px-3.5 text-sm font-semibold hover:bg-[var(--rs-bg-subtle)]"
            >
              <X className="h-4 w-4" />
              Exit
            </button>
            <div className="hidden sm:block">
              <p className="line-clamp-1 font-display text-base font-bold">{recipe.title}</p>
              <p className="text-xs text-[var(--rs-text-muted)] tabular-nums">
                Step {safeStepIdx + 1} of {steps.length} · Scaled for {servings} servings
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isOnline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-700">
                <WifiOff className="h-3.5 w-3.5" />
                Offline — timers active
              </span>
            )}
            {wakeLocked && (
              <span className="hidden items-center gap-1 rounded-full bg-[var(--rs-status-success-bg)] px-3 py-1 text-xs font-semibold text-[var(--rs-status-success)] md:inline-flex">
                <Smartphone className="h-3.5 w-3.5" />
                Screen Awake
              </span>
            )}
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute timer chime" : "Mute timer chime"}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--rs-border-subtle)]"
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--rs-bg-subtle)] px-4 text-sm font-semibold text-[var(--rs-text-primary)]"
            >
              <ListChecks className="h-4 w-4 text-[var(--rs-brand-primary)]" />
              Ingredients
            </button>
          </div>
        </div>

        <div className="mx-auto mt-2.5 h-1.5 max-w-5xl overflow-hidden rounded-full bg-[var(--rs-bg-subtle)]">
          <div
            className="h-full origin-left bg-[var(--rs-brand-primary)] transition-transform duration-300"
            style={{ transform: `scaleX(${progressPct / 100})` }}
          />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-10 sm:px-6">
        {currentStep && (
          <div
            key={currentStep.id}
            style={{ backgroundColor: "var(--rs-cook-step-bg)" }}
            className={`${
              direction === "next" ? "animate-rs-step-next" : "animate-rs-step-prev"
            } rounded-3xl border border-[var(--rs-border-subtle)] p-6 shadow-md sm:p-10`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--rs-brand-primary)] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white tabular-nums">
                Step {safeStepIdx + 1} / {steps.length}
                {currentStep.phaseTitle ? ` · ${currentStep.phaseTitle}` : ""}
              </span>
              {currentStep.temperatureC && (
                <span className="rounded-full border border-[var(--rs-border-strong)] px-3 py-1 text-xs font-bold tabular-nums">
                  {formatTemperature(currentStep.temperatureC, unitSystem)}
                </span>
              )}
            </div>

            <p className="mt-6 text-[22px] font-medium leading-[1.6] sm:text-[26px]">
              {currentStep.instruction}
            </p>

            {currentStep.timerSeconds && (
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => startStepTimer(currentStep.timerSeconds, currentStep.timerLabel)}
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[var(--rs-brand-primary)] px-6 py-3 text-base font-semibold text-white shadow-md transition-transform hover:bg-[var(--rs-brand-primary-hover)] active:scale-95"
                >
                  <Timer className="h-5 w-5" />
                  Start Timer: {formatTimerSeconds(currentStep.timerSeconds)} (
                  {currentStep.timerLabel || "Step"})
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {timers.length > 0 && (
        <section
          aria-label="Active cooking timers"
          className="mx-auto mb-3 flex w-full max-w-5xl flex-wrap justify-center gap-3 px-4"
        >
          {timers.map((t) => {
            const pct = t.total > 0 ? t.remaining / t.total : 0;
            const radius = 16;
            const circumference = 2 * Math.PI * radius;
            const dashOffset = circumference * (1 - pct);
            const isDone = t.status === "done";

            return (
              <div
                key={t.id}
                className={`rs-glass flex items-center gap-3 rounded-2xl border px-4 py-2.5 shadow-lg ${
                  isDone ? "animate-rs-pulse-ring border-[var(--rs-status-danger)]" : ""
                }`}
              >
                <svg className="h-10 w-10 -rotate-90" viewBox="0 0 40 40" aria-hidden="true">
                  <circle cx="20" cy="20" r={radius} fill="none" stroke="var(--rs-border-subtle)" strokeWidth="3.5" />
                  <circle
                    cx="20"
                    cy="20"
                    r={radius}
                    fill="none"
                    stroke={isDone ? "var(--rs-status-danger)" : "var(--rs-brand-primary)"}
                    strokeWidth="3.5"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                  />
                </svg>

                <div>
                  <p className="text-xs font-semibold text-[var(--rs-text-muted)]">{t.label}</p>
                  <p
                    className={`font-mono text-xl font-bold tabular-nums ${
                      isDone ? "text-[var(--rs-status-danger)]" : ""
                    }`}
                  >
                    {isDone ? "DONE!" : formatTimerSeconds(t.remaining)}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {!isDone && (
                    <button
                      type="button"
                      onClick={() =>
                        setTimers((prev) =>
                          prev.map((x) =>
                            x.id === t.id
                              ? { ...x, status: x.status === "running" ? "paused" : "running" }
                              : x
                          )
                        )
                      }
                      aria-label={t.status === "running" ? "Pause timer" : "Resume timer"}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--rs-bg-subtle)]"
                    >
                      {t.status === "running" ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setTimers((prev) =>
                        prev.map((x) =>
                          x.id === t.id
                            ? { ...x, remaining: x.remaining + 60, total: x.total + 60, status: "running" }
                            : x
                        )
                      )
                    }
                    className="rounded-full bg-[var(--rs-bg-subtle)] px-2.5 py-1.5 text-xs font-bold tabular-nums"
                  >
                    +1m
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimers((prev) => prev.filter((x) => x.id !== t.id))}
                    aria-label="Dismiss timer"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--rs-text-muted)] hover:bg-[var(--rs-bg-subtle)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}

      <footer className="sticky bottom-0 border-t border-[var(--rs-border-subtle)] bg-[var(--rs-cook-bg)]/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <button
            type="button"
            disabled={safeStepIdx === 0}
            onClick={goPrev}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-[var(--rs-border-strong)] px-5 text-base font-semibold disabled:opacity-40"
          >
            <ArrowLeft className="h-5 w-5" />
            Previous
          </button>

          <button
            type="button"
            onClick={goNext}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[var(--rs-brand-primary)] px-5 text-base font-semibold text-white shadow-md hover:bg-[var(--rs-brand-primary-hover)]"
          >
            {safeStepIdx === steps.length - 1 ? (
              <>
                <CheckCircle2 className="h-5 w-5" />
                Finish &amp; Log Cook
              </>
            ) : (
              <>
                Next Step
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </button>
        </div>
      </footer>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-black/50 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="animate-rs-step-next h-full w-full max-w-md overflow-y-auto bg-[var(--rs-bg-surface)] p-6 text-[var(--rs-text-primary)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--rs-border-subtle)] pb-3">
              <div>
                <h2 className="font-display text-xl font-bold">Scaled Ingredients</h2>
                <p className="text-xs text-[var(--rs-text-muted)]">
                  {servings} servings · {unitSystem}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-[var(--rs-bg-subtle)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-5">
              {(recipe.ingredientGroups || []).map((g) => (
                <div key={g.id}>
                  {g.title && (
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--rs-brand-text)]">
                      {g.title}
                    </p>
                  )}
                  <ul className="space-y-2">
                    {(g.items || []).map((item) => {
                      const c = convertIngredient(item, scaleFactor, unitSystem);
                      const checked = Boolean(checkedItems[item.id]);
                      return (
                        <li key={item.id}>
                          <label
                            className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-base ${
                              checked ? "opacity-45 line-through" : "bg-[var(--rs-bg-subtle)]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setCheckedItems((p) => ({ ...p, [item.id]: !p[item.id] }))
                              }
                              className="h-5 w-5 accent-[var(--rs-brand-primary)]"
                            />
                            <span>
                              {c.qtyText && (
                                <strong className="tabular-nums">
                                  {c.qtyText} {c.unitText ? `${c.unitText} ` : ""}
                                </strong>
                              )}
                              {item.displayName}
                              {item.prepNote ? `, ${item.prepNote}` : ""}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {finishModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => setFinishModalOpen(false)}
        >
          <div
            className="animate-rs-modal w-full max-w-md rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-6 text-[var(--rs-text-primary)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <span className="animate-rs-pop mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--rs-status-success-bg)] text-[var(--rs-status-success)]">
                <CheckCircle2 className="h-8 w-8" />
              </span>
              <h2 className="font-display mt-3 text-2xl font-bold">Dish Complete!</h2>
              <p className="mt-1 text-sm text-[var(--rs-text-muted)]">
                Log a verified &ldquo;I Made It&rdquo; note to help the next home cook.
              </p>
            </div>
            <div className="mt-4 space-y-3">
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setFinishRating(s)}
                    className={`text-2xl ${
                      s <= finishRating ? "text-[var(--rs-status-warning)]" : "text-[var(--rs-border-strong)]"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={finishNote}
                onChange={(e) => setFinishNote(e.target.value)}
                placeholder="Any swaps or timing notes? (optional)"
                className="w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-3 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openRecipe(recipe.id)}
                  className="flex-1 rounded-full border border-[var(--rs-border-strong)] py-2.5 text-sm font-semibold"
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => {
                    submitReview({
                      recipeId: recipe.id,
                      rating: finishRating,
                      body: finishNote || "Cooked in Cook Mode — turned out great!",
                      modificationsNote: "Completed in Cook Mode",
                    });
                    openRecipe(recipe.id);
                  }}
                  className="flex-1 rounded-full bg-[var(--rs-brand-primary)] py-2.5 text-sm font-semibold text-white"
                >
                  Submit Cook Log
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
