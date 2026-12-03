"use client";

import { useMemo, useState } from "react";
import { Check, CheckCircle2, ClipboardCopy, Plus, ShoppingBasket, Trash2, X } from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";
import { AISLE_ORDER, buildConsolidatedGroceryList, exportGroceryListMarkdown } from "@/lib/grocery";
import { formatDecimal } from "@/lib/units";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SLOTS = ["Breakfast", "Lunch", "Dinner", "Snack"];

export default function PlannerView() {
  const {
    mealPlan,
    recipes,
    recipesById,
    activeUser,
    groceryChecked,
    customGroceryItems,
    addMealPlanEntry,
    updateMealPlanEntry,
    removeMealPlanEntry,
    toggleGroceryChecked,
    addCustomGroceryItem,
    removeCustomGroceryItem,
    pushToast,
    openRecipe,
  } = useAppStore();

  const [activeDayMobile, setActiveDayMobile] = useState(0);
  const [addModal, setAddModal] = useState(null);
  const [selectedRecipeId, setSelectedRecipeId] = useState(recipes[0]?.id || "");
  const [slotServings, setSlotServings] = useState(4);
  const [customItemText, setCustomItemText] = useState("");
  const [customAisle, setCustomAisle] = useState("Other");

  const unitSystem = activeUser?.preferredUnits || "original";

  const groceryItems = useMemo(() => {
    const generated = buildConsolidatedGroceryList(mealPlan, recipesById, unitSystem);
    return [...generated, ...customGroceryItems].map((item) => ({
      ...item,
      checked: Boolean(groceryChecked[item.id]),
    }));
  }, [mealPlan, recipesById, unitSystem, customGroceryItems, groceryChecked]);

  const itemsByAisle = useMemo(() => {
    const map = new Map();
    for (const a of AISLE_ORDER) map.set(a, []);
    for (const item of groceryItems) {
      const a = AISLE_ORDER.includes(item.aisle) ? item.aisle : "Other";
      map.get(a).push(item);
    }
    return map;
  }, [groceryItems]);

  const checkedCount = groceryItems.filter((i) => i.checked).length;

  const handleCopyMarkdown = async () => {
    const md = exportGroceryListMarkdown(groceryItems);
    try {
      await navigator.clipboard.writeText(md);
      pushToast("Grocery list copied as Markdown");
    } catch {
      pushToast("Markdown list prepared");
    }
  };

  const renderSlot = (dayIdx, slot) => {
    const entries = mealPlan.filter((m) => m.dayIndex === dayIdx && m.slot === slot);
    return (
      <div
        key={`${dayIdx}-${slot}`}
        className="flex min-h-[104px] flex-col justify-between rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] p-2.5"
      >
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--rs-text-muted)]">
            {slot}
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedRecipeId(recipes.find((r) => r.status === "PUBLISHED")?.id || "");
              setAddModal({ dayIndex: dayIdx, slot });
            }}
            aria-label={`Add meal to ${DAYS[dayIdx]} ${slot}`}
            className="rounded-full p-1 text-[var(--rs-brand-primary)] hover:bg-[var(--rs-brand-subtle)]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-1.5">
          {entries.map((entry) => {
            const rec = recipesById.get(entry.recipeId);
            if (!rec) return null;
            return (
              <div
                key={entry.id}
                className={`rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-2 text-xs shadow-xs ${
                  entry.isCooked ? "opacity-65" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => openRecipe(rec.id)}
                  className="line-clamp-2 text-left font-semibold text-[var(--rs-text-primary)] hover:text-[var(--rs-brand-primary)]"
                >
                  {rec.title}
                </button>
                <div className="mt-1.5 flex items-center justify-between gap-1 text-[11px] text-[var(--rs-text-muted)]">
                  <span className="tabular-nums">{entry.servings} serv</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateMealPlanEntry(entry.id, { isCooked: !entry.isCooked })}
                      aria-label="Toggle cooked"
                      className={`rounded p-0.5 ${
                        entry.isCooked ? "text-[var(--rs-status-success)]" : "hover:text-[var(--rs-status-success)]"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMealPlanEntry(entry.id)}
                      aria-label="Remove meal"
                      className="rounded p-0.5 hover:text-[var(--rs-status-danger)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Weekly Meal Planner &amp; Grocery List</h1>
          <p className="mt-1 text-sm text-[var(--rs-text-muted)]">
            Schedule dishes across the week and automatically merge ingredients by supermarket aisle.
          </p>
        </div>
      </div>

      <div className="grid gap-8 xl:grid-cols-[1.5fr_1fr]">
        <section className="rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-5 shadow-sm">
          <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
            {DAYS.map((day, idx) => (
              <button
                key={day}
                type="button"
                onClick={() => setActiveDayMobile(idx)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  activeDayMobile === idx
                    ? "bg-[var(--rs-brand-primary)] text-white"
                    : "bg-[var(--rs-bg-subtle)] text-[var(--rs-text-secondary)]"
                }`}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>

          <div className="space-y-3 lg:hidden">{SLOTS.map((slot) => renderSlot(activeDayMobile, slot))}</div>

          <div className="hidden gap-2.5 lg:grid lg:grid-cols-7">
            {DAYS.map((day, dayIdx) => (
              <div key={day} className="space-y-2">
                <h2 className="pb-1 text-center text-xs font-bold uppercase tracking-wider text-[var(--rs-text-primary)]">
                  {day.slice(0, 3)}
                </h2>
                {SLOTS.map((slot) => renderSlot(dayIdx, slot))}
              </div>
            ))}
          </div>
        </section>

        <aside className="rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBasket className="h-5 w-5 text-[var(--rs-brand-primary)]" />
              <h2 className="font-display text-xl font-bold">Grocery List</h2>
            </div>
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rs-bg-subtle)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--rs-border-subtle)]"
            >
              <ClipboardCopy className="h-3.5 w-3.5" />
              Copy Markdown
            </button>
          </div>

          <p className="mt-1 text-xs text-[var(--rs-text-muted)] tabular-nums">
            {checkedCount} of {groceryItems.length} items checked ({unitSystem} units)
          </p>

          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              addCustomGroceryItem(customItemText, customAisle);
              setCustomItemText("");
            }}
          >
            <input
              type="text"
              value={customItemText}
              onChange={(e) => setCustomItemText(e.target.value)}
              placeholder="Add custom item (e.g. Paper towels)"
              className="flex-1 rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-3 py-2 text-xs"
            />
            <select
              value={customAisle}
              onChange={(e) => setCustomAisle(e.target.value)}
              className="rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] px-2 py-2 text-xs"
            >
              {AISLE_ORDER.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
            <button type="submit" aria-label="Add custom item" className="rounded-xl bg-[var(--rs-brand-primary)] px-3 text-white">
              <Plus className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 max-h-[540px] space-y-5 overflow-y-auto pr-1">
            {Array.from(itemsByAisle.entries()).map(([aisle, list]) => {
              if (list.length === 0) return null;
              return (
                <div key={aisle}>
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--rs-brand-text)]">
                    {aisle}
                  </h3>
                  <ul className="space-y-1.5">
                    {list.map((item) => (
                      <li
                        key={item.id}
                        className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm transition-opacity ${
                          item.checked ? "opacity-45 line-through" : "bg-[var(--rs-bg-canvas)]"
                        }`}
                      >
                        <label className="flex flex-1 cursor-pointer items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => toggleGroceryChecked(item.id)}
                            aria-pressed={item.checked}
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                              item.checked
                                ? "border-transparent bg-[var(--rs-status-success)] text-white"
                                : "border-[var(--rs-border-strong)] bg-[var(--rs-bg-surface)]"
                            }`}
                          >
                            {item.checked && <Check className="h-3.5 w-3.5" />}
                          </button>
                          <span>
                            {item.numericQty !== null && item.numericQty !== undefined && (
                              <strong className="mr-1 tabular-nums">
                                {formatDecimal(item.numericQty)}
                                {item.unitText ? ` ${item.unitText}` : ""}
                              </strong>
                            )}
                            {item.label}
                          </span>
                        </label>
                        {item.isCustom && (
                          <button
                            type="button"
                            onClick={() => removeCustomGroceryItem(item.id)}
                            aria-label="Delete custom item"
                            className="text-[var(--rs-text-muted)] hover:text-[var(--rs-status-danger)]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </aside>
      </div>

      {addModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setAddModal(null)}
        >
          <div
            className="animate-rs-modal w-full max-w-md rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">
                Add {DAYS[addModal.dayIndex]} {addModal.slot}
              </h3>
              <button type="button" onClick={() => setAddModal(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <select
                value={selectedRecipeId}
                onChange={(e) => setSelectedRecipeId(e.target.value)}
                className="w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-2.5 text-sm"
              >
                {recipes
                  .filter((r) => r.status === "PUBLISHED")
                  .map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
              </select>
              <div>
                <label className="text-xs font-semibold uppercase text-[var(--rs-text-muted)]">Servings</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={slotServings}
                  onChange={(e) => setSlotServings(Number(e.target.value) || 1)}
                  className="mt-1 w-full rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!selectedRecipeId) return;
                  addMealPlanEntry({
                    dayIndex: addModal.dayIndex,
                    slot: addModal.slot,
                    recipeId: selectedRecipeId,
                    servings: slotServings,
                  });
                  setAddModal(null);
                }}
                className="w-full rounded-full bg-[var(--rs-brand-primary)] py-2.5 text-sm font-semibold text-white"
              >
                Schedule Meal
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
