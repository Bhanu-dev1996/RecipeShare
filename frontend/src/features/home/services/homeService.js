import { apiClient } from "@/lib/apiClient";
import { mapBackendProfileToUi, mapBackendRecipeToUi } from "@/lib/apiMappers";

export const homeService = {
  async getTaxonomies() {
    const [categories, cuisines] = await Promise.all([
      apiClient.listCategories(),
      apiClient.listCuisines(),
    ]);
    return {
      categories: categories || [],
      cuisines: cuisines || [],
    };
  },

  async getTrendingRecipes({ cuisinesMap, categoriesMap, limit = 8 }) {
    const res = await apiClient.listRecipes({ sort: "trending", limit });
    return (res?.items || [])
      .map((r) => mapBackendRecipeToUi(r, cuisinesMap, categoriesMap))
      .filter((r) => r.status === "PUBLISHED");
  },

  async getLatestRecipes({ cuisinesMap, categoriesMap, limit = 8 }) {
    const res = await apiClient.listRecipes({ sort: "latest", limit });
    return (res?.items || [])
      .map((r) => mapBackendRecipeToUi(r, cuisinesMap, categoriesMap))
      .filter((r) => r.status === "PUBLISHED");
  },

  async getFeaturedCreators(limit = 4) {
    const rows = await apiClient.listFeaturedProfiles(limit);
    return (rows || []).map((p) => ({
      ...mapBackendProfileToUi(p),
      recipeCount: Number(p.recipe_count || 0),
    }));
  },
};
