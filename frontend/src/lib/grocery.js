import { convertIngredient } from "./units";

export const AISLE_ORDER = [
  "Produce",
  "Dairy & Eggs",
  "Meat & Seafood",
  "Bakery",
  "Pantry & Dry Goods",
  "Spices",
  "Frozen",
  "Other",
];

/**
 * Consolidates ingredients from multiple meal-plan entries into an aisle-grouped grocery list.
 */
export function buildConsolidatedGroceryList(entries, recipesById, targetSystem = "original") {
  const merged = new Map();

  for (const entry of entries) {
    const recipe = recipesById.get(entry.recipeId);
    if (!recipe) continue;

    const scaleFactor = (entry.servings || recipe.baseServings) / recipe.baseServings;

    for (const group of recipe.ingredientGroups || []) {
      for (const item of group.items || []) {
        const converted = convertIngredient(item, scaleFactor, targetSystem);
        const normalizedName = item.displayName.trim().toLowerCase();
        const key = `${normalizedName}::${converted.unit}`;

        const existing = merged.get(key);
        if (existing) {
          if (existing.numericQty !== null && converted.numericQty !== null) {
            existing.numericQty += converted.numericQty;
          }
          if (!existing.sourceRecipeTitles.includes(recipe.title)) {
            existing.sourceRecipeTitles.push(recipe.title);
          }
        } else {
          merged.set(key, {
            id: `groc-${key.replace(/[^a-z0-9]/gi, "-")}`,
            label: item.displayName,
            numericQty: converted.numericQty,
            unit: converted.unit,
            unitText: converted.unitText,
            aisle: item.aisle || "Other",
            sourceRecipeTitles: [recipe.title],
            isCustom: false,
          });
        }
      }
    }
  }

  return Array.from(merged.values());
}

export function exportGroceryListMarkdown(items) {
  const byAisle = new Map();
  for (const aisle of AISLE_ORDER) byAisle.set(aisle, []);

  for (const item of items) {
    const aisle = AISLE_ORDER.includes(item.aisle) ? item.aisle : "Other";
    byAisle.get(aisle).push(item);
  }

  const lines = ["# RecipeShare Grocery List", ""];
  for (const [aisle, list] of byAisle.entries()) {
    if (list.length === 0) continue;
    lines.push(`## ${aisle}`);
    for (const item of list) {
      const check = item.checked ? "x" : " ";
      const qty =
        item.numericQty !== null && item.numericQty !== undefined
          ? `${Number(item.numericQty.toFixed(1))} ${item.unitText || ""} `.trim() + " "
          : "";
      lines.push(`- [${check}] ${qty}${item.label}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}
