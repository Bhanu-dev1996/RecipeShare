import { getPublicStorageUrl } from "./supabaseClient";

const FALLBACK_COVER =
  "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1200";

const FALLBACK_AVATAR =
  "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=300";

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function mapBackendProfileToUi(p) {
  if (!p) return null;
  return {
    id: p.id,
    handle: p.username,
    displayName: p.display_name || p.username,
    bio: p.bio || "",
    avatarUrl: getPublicStorageUrl(p.avatar_path) || FALLBACK_AVATAR,
    avatarPath: p.avatar_path || null,
    countryCode: p.country_code || "",
    role: (p.role || "user").toUpperCase(),
    status: p.status || "active",
    preferredUnits: "original",
    dietaryPreferences: [],
    excludedAllergens: [],
    followersCount: 0,
    followingIds: [],
  };
}

export function mapBackendRecipeToUi(r, cuisinesById = new Map(), categoriesById = new Map()) {
  const cuisineObj = r.cuisine_id ? cuisinesById.get(r.cuisine_id) : null;
  const categoryObj = r.category_id ? categoriesById.get(r.category_id) : null;

  return {
    id: r.id,
    shortId: r.id.slice(0, 6),
    slug: r.slug,
    authorId: r.author_id,
    authorSummary: r.author
      ? {
          id: r.author.id,
          handle: r.author.username,
          displayName: r.author.display_name || r.author.username,
          avatarUrl: getPublicStorageUrl(r.author.avatar_path) || FALLBACK_AVATAR,
        }
      : null,
    parentRecipeId: null,
    remixNote: null,
    title: r.title,
    summary: r.description || "",
    coverImageUrl: getPublicStorageUrl(r.cover_image_path) || FALLBACK_COVER,
    coverImagePath: r.cover_image_path || null,
    galleryImages: (r.images || []).map((img) => ({
      id: img.id,
      storagePath: img.storage_path,
      url: getPublicStorageUrl(img.storage_path),
      altText: img.alt_text || "",
    })),
    baseServings: Number(r.servings) || 2,
    prepMinutes: r.prep_time_minutes || 0,
    cookMinutes: r.cook_time_minutes || 0,
    difficulty: capitalize(r.difficulty || "easy"),
    course: categoryObj?.name || "Dinner",
    cuisine: cuisineObj?.name || "Global",
    cuisineId: r.cuisine_id || null,
    categoryId: r.category_id || null,
    dietaryTags: (r.tags || []).map(capitalize),
    allergens: [],
    language: "en",
    status: (r.status || "draft").toUpperCase(),
    ratingAvg: 0,
    ratingCount: r.likes_count || 0,
    cookLogCount: r.saves_count || 0,
    likesCount: r.likes_count || 0,
    savesCount: r.saves_count || 0,
    publishedAt: r.published_at,
    ingredientGroups: [
      {
        id: `grp-${r.id}`,
        title: "Ingredients",
        items: (r.ingredients || []).map((ing) => ({
          id: ing.id,
          quantityNum: ing.quantity !== null && ing.quantity !== undefined ? Number(ing.quantity) : null,
          unit: ing.unit || "piece",
          displayName: ing.name,
          prepNote: ing.notes || "",
          isOptional: false,
          aisle: "Pantry & Dry Goods",
        })),
      },
    ],
    steps: (r.steps || []).map((s) => ({
      id: s.id,
      phaseTitle: "",
      instruction: s.instruction,
      timerSeconds: s.duration_minutes ? s.duration_minutes * 60 : null,
      timerLabel: s.duration_minutes ? `${s.duration_minutes}m step` : null,
      temperatureC: null,
    })),
  };
}

export function mapUiRecipeToBackendPayload(recipeData, cuisines = [], categories = []) {
  const cuisineMatch = cuisines.find(
    (c) => c.id === recipeData.cuisineId || c.name.toLowerCase() === (recipeData.cuisine || "").toLowerCase()
  );
  const categoryMatch = categories.find(
    (c) => c.id === recipeData.categoryId || c.name.toLowerCase() === (recipeData.course || "").toLowerCase()
  );

  const flatIngredients = (recipeData.ingredientGroups || []).flatMap((g) => g.items || []);

  return {
    title: recipeData.title,
    description: recipeData.summary || "",
    cover_image_path: recipeData.coverImagePath || recipeData.coverImageUrl || null,
    cuisine_id: cuisineMatch?.id || null,
    category_id: categoryMatch?.id || null,
    difficulty: (recipeData.difficulty || "easy").toLowerCase(),
    prep_time_minutes: Number(recipeData.prepMinutes) || 0,
    cook_time_minutes: Number(recipeData.cookMinutes) || 0,
    servings: Number(recipeData.baseServings) || 2,
    tags: (recipeData.dietaryTags || []).map((t) => t.toLowerCase()),
    ingredients: flatIngredients.map((item, idx) => ({
      name: item.displayName,
      quantity: item.quantityNum,
      unit: item.unit || null,
      notes: item.prepNote || null,
      sort_order: idx,
    })),
    steps: (recipeData.steps || []).map((s, idx) => ({
      instruction: s.instruction,
      image_path: null,
      duration_minutes: s.timerSeconds ? Math.max(1, Math.round(s.timerSeconds / 60)) : null,
      sort_order: idx,
    })),
  };
}
