"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import PublicLayout from "@/layouts/PublicLayout";
import RecipeDetailView from "@/components/views/RecipeDetailView";
import { useAppStore } from "@/features/store/AppStoreContext";
import { apiClient } from "@/lib/apiClient";

export default function RecipeSlugPage() {
  const params = useParams();
  const slugOrId = params?.slug ? decodeURIComponent(String(params.slug)) : "";
  const { recipes, authSession, hydrated } = useAppStore();

  const localMatch = useMemo(
    () =>
      recipes.find(
        (r) => r.slug === slugOrId || r.id === slugOrId || `${r.slug}-${r.shortId}` === slugOrId
      ),
    [recipes, slugOrId]
  );

  const [fetchedId, setFetchedId] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hydrated || localMatch || !slugOrId) return;
    let active = true;
    setLoading(true);
    apiClient
      .getRecipe(slugOrId, authSession?.access_token)
      .then((res) => {
        if (!active) return;
        setFetchedId(res?.id || null);
        if (!res?.id) setNotFound(true);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [hydrated, localMatch, slugOrId, authSession]);

  const resolvedId = localMatch?.id || fetchedId;

  return (
    <PublicLayout footer="full">
      {resolvedId ? (
        <RecipeDetailView key={resolvedId} recipeId={resolvedId} />
      ) : loading ? (
        <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 py-16">
          <Loader2 className="h-7 w-7 animate-spin text-[#B84420]" />
          <p className="mt-3 text-sm text-[#4A4A48]">Loading recipe...</p>
        </div>
      ) : notFound ? (
        <div className="mx-auto max-w-xl px-4 py-20 text-center">
          <h1 className="font-display text-2xl font-bold text-[#252525]">Recipe not found</h1>
          <p className="mt-2 text-sm text-[#4A4A48]">
            This recipe may be a private draft, removed, or moved.
          </p>
          <Link
            href="/explore"
            className="mt-5 inline-flex h-10 items-center rounded-lg bg-[#B84420] px-5 text-xs font-semibold text-white hover:bg-[#9E3818]"
          >
            Browse Explore
          </Link>
        </div>
      ) : null}
    </PublicLayout>
  );
}
