"use client";

import { useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { resolveActiveExploreItem } from "@/features/explore/exploreConfig";
import { useExploreData } from "@/features/explore/hooks/useExploreData";
import ExploreHero from "@/features/explore/components/ExploreHero";
import ExploreFilters from "@/features/explore/components/ExploreFilters";
import RecipeGrid from "@/features/explore/components/RecipeGrid";

const PAGE_SIZE = 12;

function parseCsvParam(raw) {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function ExploreView({ initialFilters = {} }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const isUrlDriven = pathname === "/explore" || pathname === "/search";

  // Local fallback state when rendered inside SPA root view `/`
  const [spaState, setSpaState] = useState(() => ({
    q: initialFilters.q || "",
    category: initialFilters.course || initialFilters.category || "",
    collection: initialFilters.collection || "",
    cuisines: initialFilters.cuisine ? [initialFilters.cuisine] : [],
    dietary: initialFilters.diet || [],
    difficulties: initialFilters.difficulty ? [initialFilters.difficulty.toLowerCase()] : [],
    maxTime: initialFilters.maxTime || 0,
    sort: initialFilters.sort || "latest",
    page: 1,
  }));

  const filters = useMemo(() => {
    if (!isUrlDriven) return spaState;

    const q = searchParams.get("q") || "";
    const category = searchParams.get("category") || searchParams.get("course") || "";
    const collection = searchParams.get("collection") || "";
    const cuisines = parseCsvParam(searchParams.get("cuisine"));
    const dietary = parseCsvParam(searchParams.get("dietary") || searchParams.get("diet"));
    const difficulties = parseCsvParam(searchParams.get("difficulty")).map((d) =>
      d.toLowerCase()
    );
    const maxTime = Math.max(0, Number(searchParams.get("maxTime") || searchParams.get("max_time") || 0) || 0);
    const rawSort = searchParams.get("sort") || "";
    const activeConfig = resolveActiveExploreItem({ collection, category, sort: rawSort });
    const sort = rawSort || activeConfig.defaultSort || "latest";
    const page = Math.max(1, Number(searchParams.get("page") || 1) || 1);

    return {
      q,
      category,
      collection,
      cuisines,
      dietary,
      difficulties,
      maxTime,
      sort,
      page,
    };
  }, [isUrlDriven, searchParams, spaState]);

  const activeConfig = useMemo(
    () =>
      resolveActiveExploreItem({
        collection: filters.collection,
        category: filters.category,
        sort: filters.sort,
      }),
    [filters.collection, filters.category, filters.sort]
  );

  const updateUrlParams = useCallback(
    (patch, { resetPage = true } = {}) => {
      if (!isUrlDriven) {
        setSpaState((prev) => ({
          ...prev,
          ...patch,
          page: resetPage ? 1 : patch.page ?? prev.page,
        }));
        return;
      }

      const next = {
        ...filters,
        ...patch,
        page: resetPage ? 1 : patch.page ?? filters.page,
      };

      const qs = new URLSearchParams();
      if (next.q) qs.set("q", next.q);
      if (next.category) qs.set("category", next.category);
      if (next.collection) qs.set("collection", next.collection);
      if (next.cuisines.length > 0) qs.set("cuisine", next.cuisines.join(","));
      if (next.dietary.length > 0) qs.set("dietary", next.dietary.join(","));
      if (next.difficulties.length > 0) qs.set("difficulty", next.difficulties.join(","));
      if (next.maxTime > 0) qs.set("maxTime", String(next.maxTime));
      if (next.sort && next.sort !== "latest") qs.set("sort", next.sort);
      if (next.page > 1) qs.set("page", String(next.page));

      const suffix = qs.toString() ? `?${qs.toString()}` : "";
      router.push(`${pathname}${suffix}`, { scroll: false });
    },
    [isUrlDriven, filters, pathname, router]
  );

  const toggleItem = (list, value) =>
    list.includes(value) ? list.filter((x) => x !== value) : [...list, value];

  const clearOptionalFilters = useCallback(() => {
    updateUrlParams(
      {
        q: "",
        cuisines: [],
        dietary: [],
        difficulties: [],
        maxTime: 0,
      },
      { resetPage: true }
    );
  }, [updateUrlParams]);

  const handleRemoveChip = useCallback(
    (key, value) => {
      if (key === "q") updateUrlParams({ q: "" });
      else if (key === "cuisine")
        updateUrlParams({ cuisines: filters.cuisines.filter((c) => c !== value) });
      else if (key === "dietary")
        updateUrlParams({ dietary: filters.dietary.filter((d) => d !== value) });
      else if (key === "difficulty")
        updateUrlParams({ difficulties: filters.difficulties.filter((d) => d !== value) });
      else if (key === "maxTime") updateUrlParams({ maxTime: 0 });
    },
    [filters, updateUrlParams]
  );

  const { items, total, loading, isRefreshing, error, retry } = useExploreData(filters, {
    pageSize: PAGE_SIZE,
  });

  const activeFilterCount =
    filters.cuisines.length +
    filters.dietary.length +
    filters.difficulties.length +
    (filters.maxTime > 0 ? 1 : 0);

  return (
    <main>
      <ExploreHero
        activeConfig={activeConfig}
        query={filters.q}
        onQueryChange={(q) => updateUrlParams({ q })}
        onQuerySubmit={(q) => updateUrlParams({ q })}
        onOpenMobileFilters={() => setMobileDrawerOpen(true)}
        activeFilterCount={activeFilterCount}
      />

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[260px_1fr] lg:px-8">
        <ExploreFilters
          filters={filters}
          hasCollectionConstraint={Boolean(filters.collection || filters.category)}
          onToggleCuisine={(c) =>
            updateUrlParams({ cuisines: toggleItem(filters.cuisines, c) })
          }
          onToggleDietary={(d) =>
            updateUrlParams({ dietary: toggleItem(filters.dietary, d) })
          }
          onToggleDifficulty={(d) =>
            updateUrlParams({ difficulties: toggleItem(filters.difficulties, d) })
          }
          onMaxTimeChange={(mins) => updateUrlParams({ maxTime: mins })}
          onClearOptional={clearOptionalFilters}
          mobileOpen={mobileDrawerOpen}
          onCloseMobile={() => setMobileDrawerOpen(false)}
        />

        <RecipeGrid
          items={items}
          total={total}
          loading={loading}
          isRefreshing={isRefreshing}
          error={error}
          filters={filters}
          pageSize={PAGE_SIZE}
          onSortChange={(sort) => updateUrlParams({ sort })}
          onRemoveChip={handleRemoveChip}
          onClearOptional={clearOptionalFilters}
          onPageChange={(page) => updateUrlParams({ page }, { resetPage: false })}
          onRetry={retry}
        />
      </div>
    </main>
  );
}
