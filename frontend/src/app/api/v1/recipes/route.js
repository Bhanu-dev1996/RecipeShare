import { NextResponse } from "next/server";
import { SEED_RECIPES } from "@/lib/seedData";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const course = searchParams.get("course") || "";
  const cuisine = searchParams.get("cuisine") || "";
  const maxTime = Number(searchParams.get("maxTime") || 0);
  const difficulty = searchParams.get("difficulty") || "";
  const minRating = Number(searchParams.get("minRating") || 0);
  const diet = (searchParams.get("diet") || "").split(",").filter(Boolean);
  const excludeAllergens = (searchParams.get("excludeAllergens") || "").split(",").filter(Boolean);
  const sort = searchParams.get("sort") || "relevance";

  let items = SEED_RECIPES.filter((r) => r.status === "PUBLISHED");

  if (q) {
    items = items.filter((r) => {
      const inText =
        r.title.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q);
      const inIngredients = r.ingredientGroups.some((g) =>
        g.items.some((i) => i.displayName.toLowerCase().includes(q))
      );
      return inText || inIngredients;
    });
  }

  if (course) items = items.filter((r) => r.course.toLowerCase() === course.toLowerCase());
  if (cuisine) items = items.filter((r) => r.cuisine.toLowerCase() === cuisine.toLowerCase());
  if (difficulty) items = items.filter((r) => r.difficulty.toLowerCase() === difficulty.toLowerCase());
  if (maxTime > 0) items = items.filter((r) => r.prepMinutes + r.cookMinutes <= maxTime);
  if (minRating > 0) items = items.filter((r) => r.ratingAvg >= minRating);
  if (diet.length > 0) items = items.filter((r) => diet.every((tag) => r.dietaryTags.includes(tag)));
  if (excludeAllergens.length > 0) {
    items = items.filter((r) => !r.allergens.some((a) => excludeAllergens.includes(a)));
  }

  if (sort === "highest_rated") items.sort((a, b) => b.ratingAvg - a.ratingAvg);
  else if (sort === "most_cooked") items.sort((a, b) => b.cookLogCount - a.cookLogCount);
  else if (sort === "quickest") items.sort((a, b) => a.prepMinutes + a.cookMinutes - (b.prepMinutes + b.cookMinutes));
  else if (sort === "newest") items.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

  return NextResponse.json({
    data: items,
    total: items.length,
  });
}
