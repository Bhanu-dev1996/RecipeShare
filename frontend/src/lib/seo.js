/**
 * Generates Schema.org/Recipe JSON-LD structured data (NFR-SEO-002).
 */
export function buildRecipeJsonLd(recipe, author) {
  const flatIngredients = (recipe.ingredientGroups || []).flatMap((group) =>
    (group.items || []).map((item) => {
      const qty = item.quantityNum !== null && item.quantityNum !== undefined ? `${item.quantityNum} ` : "";
      const unit = item.unit && item.unit !== "piece" && item.unit !== "to_taste" ? `${item.unit} ` : "";
      const note = item.prepNote ? `, ${item.prepNote}` : "";
      return `${qty}${unit}${item.displayName}${note}`.trim();
    })
  );

  return {
    "@context": "https://schema.org/",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.summary,
    image: [recipe.coverImageUrl],
    author: {
      "@type": "Person",
      name: author?.displayName || "RecipeShare Chef",
    },
    datePublished: recipe.publishedAt,
    prepTime: `PT${recipe.prepMinutes}M`,
    cookTime: `PT${recipe.cookMinutes}M`,
    totalTime: `PT${recipe.prepMinutes + recipe.cookMinutes}M`,
    recipeYield: `${recipe.baseServings} servings`,
    recipeCategory: recipe.course,
    recipeCuisine: recipe.cuisine,
    keywords: (recipe.dietaryTags || []).join(", "),
    recipeIngredient: flatIngredients,
    recipeInstructions: (recipe.steps || []).map((step, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      text: step.instruction,
    })),
    aggregateRating:
      recipe.ratingCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: recipe.ratingAvg,
            ratingCount: recipe.ratingCount,
          }
        : undefined,
  };
}
