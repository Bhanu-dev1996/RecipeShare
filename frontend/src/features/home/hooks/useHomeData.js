"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppStore } from "@/features/store/AppStoreContext";
import { homeService } from "@/features/home/services/homeService";

export function useHomeData() {
  const { recipes, users, cuisines: storeCuisines, categories: storeCategories, apiConnected } =
    useAppStore();

  const [taxonomies, setTaxonomies] = useState({
    categories: storeCategories || [],
    cuisines: storeCuisines || [],
  });

  const [trendingState, setTrendingState] = useState({
    items: [],
    loading: true,
    error: "",
    isFallbackLatest: false,
  });

  const [latestState, setLatestState] = useState({
    items: [],
    loading: true,
    error: "",
  });

  const [creatorsState, setCreatorsState] = useState({
    items: [],
    loading: true,
    error: "",
  });

  const localPublished = useMemo(
    () =>
      recipes
        .filter((r) => r.status?.toUpperCase() === "PUBLISHED")
        .sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0)),
    [recipes]
  );

  const localTrending = useMemo(
    () =>
      [...localPublished]
        .sort(
          (a, b) =>
            (b.likesCount || 0) +
            (b.cookLogCount || 0) -
            ((a.likesCount || 0) + (a.cookLogCount || 0))
        )
        .slice(0, 8),
    [localPublished]
  );

  const localCreators = useMemo(() => {
    const counts = new Map();
    for (const r of localPublished) {
      counts.set(r.authorId, (counts.get(r.authorId) || 0) + 1);
    }
    return users
      .map((u) => ({ ...u, recipeCount: counts.get(u.id) || 0 }))
      .filter((u) => u.recipeCount > 0)
      .slice(0, 4);
  }, [users, localPublished]);

  const loadTrending = useCallback(
    async (cMap, catMap) => {
      setTrendingState((prev) => ({ ...prev, loading: true, error: "" }));
      try {
        const items = await homeService.getTrendingRecipes({
          cuisinesMap: cMap,
          categoriesMap: catMap,
          limit: 8,
        });
        if (items.length > 0) {
          setTrendingState({ items, loading: false, error: "", isFallbackLatest: false });
          return;
        }
        // If backend returned no published recipes yet, use local mock showcase recipes cleanly
        const latestFallback = await homeService.getLatestRecipes({
          cuisinesMap: cMap,
          categoriesMap: catMap,
          limit: 8,
        });
        if (latestFallback.length > 0) {
          setTrendingState({
            items: latestFallback,
            loading: false,
            error: "",
            isFallbackLatest: true,
          });
          return;
        }
        setTrendingState({
          items: localTrending.length > 0 ? localTrending : localPublished.slice(0, 8),
          loading: false,
          error: "",
          isFallbackLatest: localTrending.length === 0,
        });
      } catch {
        if (!apiConnected && localPublished.length > 0) {
          setTrendingState({
            items: localTrending.length > 0 ? localTrending : localPublished.slice(0, 8),
            loading: false,
            error: "",
            isFallbackLatest: localTrending.length === 0,
          });
        } else {
          setTrendingState({
            items: [],
            loading: false,
            error: "Unable to load trending recipes right now.",
            isFallbackLatest: false,
          });
        }
      }
    },
    [apiConnected, localPublished, localTrending]
  );

  const loadLatest = useCallback(
    async (cMap, catMap) => {
      setLatestState((prev) => ({ ...prev, loading: true, error: "" }));
      try {
        const items = await homeService.getLatestRecipes({
          cuisinesMap: cMap,
          categoriesMap: catMap,
          limit: 8,
        });
        setLatestState({
          items: items.length > 0 ? items : localPublished.slice(0, 8),
          loading: false,
          error: "",
        });
      } catch {
        if (!apiConnected && localPublished.length > 0) {
          setLatestState({
            items: localPublished.slice(0, 8),
            loading: false,
            error: "",
          });
        } else {
          setLatestState({
            items: [],
            loading: false,
            error: "Unable to load latest recipes right now.",
          });
        }
      }
    },
    [apiConnected, localPublished]
  );

  const loadCreators = useCallback(async () => {
    setCreatorsState((prev) => ({ ...prev, loading: true, error: "" }));
    try {
      const items = await homeService.getFeaturedCreators(4);
      setCreatorsState({
        items: items.length > 0 ? items : localCreators,
        loading: false,
        error: "",
      });
    } catch {
      if (!apiConnected && localCreators.length > 0) {
        setCreatorsState({ items: localCreators, loading: false, error: "" });
      } else {
        setCreatorsState({
          items: [],
          loading: false,
          error: "Unable to load featured creators right now.",
        });
      }
    }
  }, [apiConnected, localCreators]);

  const maps = useMemo(() => {
    const cMap = new Map((taxonomies.cuisines || []).map((c) => [c.id, c]));
    const catMap = new Map((taxonomies.categories || []).map((c) => [c.id, c]));
    return { cMap, catMap };
  }, [taxonomies]);

  useEffect(() => {
    let active = true;
    (async () => {
      let cList = storeCuisines || [];
      let catList = storeCategories || [];
      try {
        const res = await homeService.getTaxonomies();
        if (!active) return;
        cList = res.cuisines;
        catList = res.categories;
        setTaxonomies({ cuisines: cList, categories: catList });
      } catch {
        // Keep store taxonomies if offline
      }
      if (!active) return;
      const cMap = new Map(cList.map((c) => [c.id, c]));
      const catMap = new Map(catList.map((c) => [c.id, c]));
      await Promise.all([
        loadTrending(cMap, catMap),
        loadLatest(cMap, catMap),
        loadCreators(),
      ]);
    })();
    return () => {
      active = false;
    };
  }, [storeCuisines, storeCategories, loadTrending, loadLatest, loadCreators]);

  return {
    categories: taxonomies.categories,
    cuisines: taxonomies.cuisines,
    trending: {
      ...trendingState,
      retry: () => loadTrending(maps.cMap, maps.catMap),
    },
    latest: {
      ...latestState,
      retry: () => loadLatest(maps.cMap, maps.catMap),
    },
    creators: {
      ...creatorsState,
      retry: loadCreators,
    },
  };
}
