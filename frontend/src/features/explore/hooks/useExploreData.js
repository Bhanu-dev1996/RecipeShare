"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAppStore } from "@/features/store/AppStoreContext";
import { apiClient } from "@/lib/apiClient";
import { mapBackendRecipeToUi } from "@/lib/apiMappers";
import { HEALTHY_EDITORIAL_TAGS } from "@/features/explore/exploreConfig";

function filterLocalRecipes(recipes, state) {
  const { q, category, collection, cuisines, dietary, difficulties, maxTime, sort } = state;

  let list = recipes.filter((r) => r.status?.toUpperCase() === "PUBLISHED");

  if (q && q.trim()) {
    const term = q.trim().toLowerCase();
    list = list.filter((r) => {
      const textMatch =
        r.title?.toLowerCase().includes(term) ||
        r.summary?.toLowerCase().includes(term) ||
        r.cuisine?.toLowerCase().includes(term);
      const ingMatch = (r.ingredientGroups || []).some((g) =>
        (g.items || []).some((i) => i.displayName?.toLowerCase().includes(term))
      );
      return textMatch || ingMatch;
    });
  }

  if (category) {
    const cat = category.toLowerCase();
    if (cat === "snacks-drinks") {
      list = list.filter((r) => ["snack", "snacks", "beverage", "drinks"].includes((r.course || "").toLowerCase()));
    } else if (cat === "desserts" || cat === "dessert") {
      list = list.filter((r) => ["dessert", "desserts"].includes((r.course || "").toLowerCase()));
    } else {
      list = list.filter((r) => (r.course || "").toLowerCase() === cat);
    }
  }

  if (collection === "quick-easy") {
    list = list.filter((r) => {
      const total = (r.prepMinutes || 0) + (r.cookMinutes || 0);
      return (r.difficulty || "").toLowerCase() === "easy" && total > 0 && total <= 30;
    });
  } else if (collection === "healthy") {
    list = list.filter((r) =>
      (r.dietaryTags || []).some((t) => HEALTHY_EDITORIAL_TAGS.includes(t.toLowerCase()))
    );
  }

  if (cuisines.length > 0) {
    const set = new Set(cuisines.map((c) => c.toLowerCase()));
    list = list.filter((r) => set.has((r.cuisine || "").toLowerCase()));
  }

  if (dietary.length > 0) {
    const set = new Set(dietary.map((d) => d.toLowerCase()));
    list = list.filter((r) =>
      (r.dietaryTags || []).some((t) => set.has(t.toLowerCase()))
    );
  }

  if (difficulties.length > 0) {
    const set = new Set(difficulties.map((d) => d.toLowerCase()));
    list = list.filter((r) => set.has((r.difficulty || "").toLowerCase()));
  }

  if (maxTime > 0) {
    list = list.filter((r) => {
      const total = (r.prepMinutes || 0) + (r.cookMinutes || 0);
      return total > 0 && total <= maxTime;
    });
  }

  const sorted = [...list];
  sorted.sort((a, b) => {
    if (sort === "trending" || sort === "most_cooked") {
      const diff =
        (b.likesCount || 0) +
        (b.savesCount || b.cookLogCount || 0) -
        ((a.likesCount || 0) + (a.savesCount || a.cookLogCount || 0));
      if (diff !== 0) return diff;
    } else if (sort === "most_liked") {
      const diff = (b.likesCount || 0) - (a.likesCount || 0);
      if (diff !== 0) return diff;
    } else if (sort === "most_saved") {
      const diff = (b.savesCount || b.cookLogCount || 0) - (a.savesCount || a.cookLogCount || 0);
      if (diff !== 0) return diff;
    } else if (sort === "quickest") {
      const at = (a.prepMinutes || 0) + (a.cookMinutes || 0) || 99999;
      const bt = (b.prepMinutes || 0) + (b.cookMinutes || 0) || 99999;
      if (at !== bt) return at - bt;
    } else {
      const dateDiff = new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0);
      if (dateDiff !== 0) return dateDiff;
    }
    return String(a.id).localeCompare(String(b.id));
  });

  return sorted;
}

export function useExploreData(filters, { pageSize = 12 } = {}) {
  const { recipes: storeRecipes, cuisines: storeCuisines, categories: storeCategories, apiConnected } =
    useAppStore();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const hasLoadedOnce = useRef(false);

  const maps = useMemo(() => {
    const cMap = new Map((storeCuisines || []).map((c) => [c.id, c]));
    const catMap = new Map((storeCategories || []).map((c) => [c.id, c]));
    return { cMap, catMap };
  }, [storeCuisines, storeCategories]);

  const localMatches = useMemo(
    () => filterLocalRecipes(storeRecipes, filters),
    [storeRecipes, filters]
  );

  const fetchExplore = useCallback(
    async (signal) => {
      setError("");
      if (hasLoadedOnce.current) setIsRefreshing(true);
      else setLoading(true);

      const offset = Math.max(0, (filters.page - 1) * pageSize);
      try {
        const res = await apiClient.listRecipes(
          {
            q: filters.q || undefined,
            category: filters.category || undefined,
            collection: filters.collection || undefined,
            cuisine: filters.cuisines.length > 0 ? filters.cuisines.join(",") : undefined,
            dietary: filters.dietary.length > 0 ? filters.dietary.join(",") : undefined,
            difficulty:
              filters.difficulties.length > 0 ? filters.difficulties.join(",") : undefined,
            max_time: filters.maxTime > 0 ? filters.maxTime : undefined,
            sort: filters.sort || "latest",
            limit: pageSize,
            offset,
          },
          { signal }
        );

        if (signal?.aborted) return;

        const mapped = (res?.items || []).map((r) =>
          mapBackendRecipeToUi(r, maps.cMap, maps.catMap)
        );
        setItems(mapped);
        setTotal(typeof res?.total === "number" ? res.total : mapped.length);
        hasLoadedOnce.current = true;
      } catch (err) {
        if (err?.name === "AbortError" || signal?.aborted) return;

        if (!apiConnected) {
          const paged = localMatches.slice(offset, offset + pageSize);
          setItems(paged);
          setTotal(localMatches.length);
          hasLoadedOnce.current = true;
        } else {
          setError(err?.message || "Unable to load recipes right now.");
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [filters, pageSize, maps, apiConnected, localMatches]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchExplore(controller.signal);
    return () => controller.abort();
  }, [fetchExplore]);

  return {
    items,
    total,
    loading,
    isRefreshing,
    error,
    retry: () => fetchExplore(),
  };
}
