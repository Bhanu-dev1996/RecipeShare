"use client";

import { useMemo } from "react";
import { useAppStore } from "@/features/store/AppStoreContext";
import RecipeComposer from "@/components/domain/RecipeComposer";

export default function ComposerView({ recipeId = null, remixOf = null }) {
  const { recipes } = useAppStore();

  const existingRecipe = useMemo(
    () => (recipeId ? recipes.find((r) => r.id === recipeId) || null : null),
    [recipeId, recipes]
  );

  const remixSource = useMemo(
    () => (remixOf ? recipes.find((r) => r.id === remixOf) || null : null),
    [remixOf, recipes]
  );

  return (
    <RecipeComposer
      key={`${recipeId || "new"}-${remixOf || "base"}`}
      existingRecipe={existingRecipe}
      remixSource={remixSource}
    />
  );
}
