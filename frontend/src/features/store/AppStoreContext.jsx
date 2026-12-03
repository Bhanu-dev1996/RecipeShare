"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  SEED_COOKBOOKS,
  SEED_COMMENTS,
  SEED_MEAL_PLAN,
  SEED_RECIPES,
  SEED_REPORTS,
  SEED_REVIEWS,
  SEED_USERS,
} from "@/lib/seedData";
import { apiClient } from "@/lib/apiClient";
import {
  mapBackendProfileToUi,
  mapBackendRecipeToUi,
  mapUiRecipeToBackendPayload,
} from "@/lib/apiMappers";
import {
  getStoredSupabaseSession,
  getSupabaseConfig,
  refreshSupabaseSession,
  saveSupabaseSession,
  sendPasswordResetEmail,
  signInWithEmail,
  signOutSupabase,
  signUpWithEmail,
} from "@/lib/supabaseClient";

const STORAGE_KEY = "recipeshare_v2_state";

const DEFAULT_STATE = {
  activeUserId: "user-maya",
  theme: "light",
  applyDietaryProfileDefault: false,
  users: SEED_USERS,
  recipes: SEED_RECIPES,
  cookbooks: SEED_COOKBOOKS,
  reviews: SEED_REVIEWS,
  comments: SEED_COMMENTS,
  mealPlan: SEED_MEAL_PLAN,
  groceryChecked: {},
  customGroceryItems: [],
  reports: SEED_REPORTS,
  auditLogs: [],
};

const AppStoreContext = createContext(null);

export function AppStoreProvider({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [apiConnected, setApiConnected] = useState(false);
  const [cuisines, setCuisines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [authSession, setAuthSession] = useState(null);
  const [authResolved, setAuthResolved] = useState(false);
  const [liveUser, setLiveUser] = useState(null);
  const [savedRecipeIds, setSavedRecipeIds] = useState([]);
  const [likedRecipeIds, setLikedRecipeIds] = useState([]);

  const [view, setView] = useState({ name: "discover", params: {} });
  const [viewHistory, setViewHistory] = useState([]);

  const pushToast = useCallback((message, tone = "success") => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const syncLiveSessionData = useCallback(async (session, cuisineList, categoryList) => {
    if (!session?.access_token) return;
    const cMap = new Map((cuisineList || []).map((c) => [c.id, c]));
    const catMap = new Map((categoryList || []).map((c) => [c.id, c]));
    try {
      const me = await apiClient.getMe(session.access_token);
      const mappedMe = mapBackendProfileToUi(me);
      setLiveUser(mappedMe);
      setAuthSession(session);

      const [myRecs, mySaved] = await Promise.all([
        apiClient.getMyRecipes(session.access_token).catch(() => []),
        apiClient.getMySavedRecipes(session.access_token).catch(() => []),
      ]);
      setSavedRecipeIds((mySaved || []).map((r) => r.id));

      if (myRecs?.length > 0) {
        const mappedMine = myRecs.map((r) => mapBackendRecipeToUi(r, cMap, catMap));
        setState((prev) => {
          const existingIds = new Set(mappedMine.map((r) => r.id));
          return {
            ...prev,
            recipes: [...mappedMine, ...prev.recipes.filter((r) => !existingIds.has(r.id))],
          };
        });
      }

      if (mappedMe.role === "ADMIN" || mappedMe.role === "MODERATOR") {
        const adminReports = await apiClient.listAdminReports(session.access_token).catch(() => []);
        if (adminReports?.length > 0) {
          setState((prev) => ({
            ...prev,
            reports: adminReports.map((rep) => ({
              id: rep.id,
              reporterId: rep.reporter_id,
              targetType: rep.target_type.toUpperCase(),
              targetId: rep.target_id,
              targetLabel: `${rep.target_type} (${rep.target_id.slice(0, 8)})`,
              reason: rep.reason,
              details: rep.details || "",
              status: rep.status.toUpperCase(),
              createdAt: rep.created_at,
            })),
          }));
        }
      }
      return me;
    } catch {
      // Token expired or backend unreachable
      return null;
    }
  }, []);

  // Hydrate localStorage & connect to FastAPI + Supabase Auth
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setState((prev) => ({ ...prev, ...parsed, theme: "light" }));
      }
    } catch {
      // Ignore malformed localStorage
    }
    setHydrated(true);

    (async () => {
      try {
        await apiClient.health();
        setApiConnected(true);

        const [cuisineList, categoryList, recipePage] = await Promise.all([
          apiClient.listCuisines().catch(() => []),
          apiClient.listCategories().catch(() => []),
          apiClient.listRecipes({ limit: 50 }).catch(() => ({ items: [] })),
        ]);

        setCuisines(cuisineList || []);
        setCategories(categoryList || []);

        const cMap = new Map((cuisineList || []).map((c) => [c.id, c]));
        const catMap = new Map((categoryList || []).map((c) => [c.id, c]));

        if (recipePage?.items?.length > 0) {
          const liveRecipes = recipePage.items.map((r) => mapBackendRecipeToUi(r, cMap, catMap));
          setState((prev) => ({ ...prev, recipes: liveRecipes }));
        }

        // Open shared ?recipe=<slug_or_id> URL directly if present
        const sharedParam =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("recipe")
            : null;
        if (sharedParam) {
          try {
            const fetched = await apiClient.getRecipe(sharedParam);
            const mappedShared = mapBackendRecipeToUi(fetched, cMap, catMap);
            setState((prev) => ({
              ...prev,
              recipes: prev.recipes.some((r) => r.id === mappedShared.id)
                ? prev.recipes
                : [mappedShared, ...prev.recipes],
            }));
            setView({ name: "recipe", params: { recipeId: mappedShared.id } });
          } catch {
            // Fall back to matching local recipes below
          }
        }

        let session = getStoredSupabaseSession();
        if (session?.access_token) {
          try {
            await apiClient.getMe(session.access_token);
          } catch (err) {
            if (err.status === 401 && session.refresh_token) {
              session = await refreshSupabaseSession(session.refresh_token).catch(() => null);
            } else {
              session = null;
            }
          }
          if (session?.access_token) {
            await syncLiveSessionData(session, cuisineList, categoryList);
          } else {
            saveSupabaseSession(null);
          }
        }
      } catch {
        setApiConnected(false);
        const storedSession = getStoredSupabaseSession();
        if (storedSession?.access_token) {
          setAuthSession(storedSession);
        }
        const sharedParam =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("recipe")
            : null;
        if (sharedParam) {
          setState((prev) => {
            const match = prev.recipes.find(
              (r) =>
                r.slug === sharedParam ||
                r.id === sharedParam ||
                `${r.slug}-${r.shortId}` === sharedParam
            );
            if (match) {
              setView({ name: "recipe", params: { recipeId: match.id } });
            }
            return prev;
          });
        }
      } finally {
        setAuthResolved(true);
      }
    })();
  }, [syncLiveSessionData]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.remove("dark");
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const goTo = useCallback(
    (name, params = {}) => {
      setView((current) => {
        setViewHistory((hist) => [...hist.slice(-15), current]);
        return { name, params };
      });
      if (pathname && pathname !== "/") {
        if (name === "profile" && params?.handle) {
          router.push(`/u/${encodeURIComponent(params.handle)}`);
        } else if (name === "settings") {
          router.push("/settings");
        } else if (name === "cookbooks") {
          router.push("/saved");
        } else if (name === "composer" && !params?.recipeId && !params?.remixOf) {
          router.push("/recipes/create");
        } else if (name === "moderation") {
          router.push("/admin");
        } else {
          router.push("/");
        }
      }
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [pathname, router]
  );

  const goBack = useCallback(() => {
    setViewHistory((hist) => {
      if (hist.length === 0) {
        setView({ name: "discover", params: {} });
        return hist;
      }
      const prev = hist[hist.length - 1];
      setView(prev);
      return hist.slice(0, -1);
    });
  }, []);

  const openRecipe = useCallback((recipeId) => goTo("recipe", { recipeId }), [goTo]);
  const openCookMode = useCallback((recipeId, opts = {}) => goTo("cook", { recipeId, ...opts }), [goTo]);
  const openComposer = useCallback(
    ({ recipeId = null, remixOf = null } = {}) => goTo("composer", { recipeId, remixOf }),
    [goTo]
  );
  const openExplore = useCallback((filters = {}) => goTo("explore", { filters }), [goTo]);
  const openCookbook = useCallback((slug) => goTo("cookbookDetail", { slug }), [goTo]);
  const openProfile = useCallback((handle) => goTo("profile", { handle }), [goTo]);

  const activeUser = useMemo(() => {
    if (liveUser) return liveUser;
    return state.users.find((u) => u.id === state.activeUserId) || state.users[0];
  }, [liveUser, state.users, state.activeUserId]);

  const usersById = useMemo(() => {
    const map = new Map();
    for (const u of state.users) map.set(u.id, u);
    if (liveUser) map.set(liveUser.id, liveUser);
    return map;
  }, [state.users, liveUser]);

  const recipesById = useMemo(() => {
    const map = new Map();
    for (const r of state.recipes) map.set(r.id, r);
    return map;
  }, [state.recipes]);

  const completeLiveSession = useCallback(
    async (session, { remember = true } = {}) => {
      if (!session?.access_token) return null;
      saveSupabaseSession(session, { remember });
      setAuthSession(session);
      const profile = await syncLiveSessionData(session, cuisines, categories);
      return profile;
    },
    [cuisines, categories, syncLiveSessionData]
  );

  const signInWithSupabase = useCallback(
    async ({ email, password, remember = true }) => {
      const session = await signInWithEmail({ email, password, remember });
      setAuthSession(session);
      const profile = await syncLiveSessionData(session, cuisines, categories);
      pushToast("Signed in to RecipeShare");
      return { session, profile };
    },
    [cuisines, categories, syncLiveSessionData, pushToast]
  );

  const signUpWithSupabase = useCallback(
    async ({ email, password, username, displayName, redirectTo, termsAcceptedAt }) => {
      const data = await signUpWithEmail({
        email,
        password,
        username,
        displayName,
        redirectTo,
        termsAcceptedAt,
      });
      let profile = null;
      if (data?.access_token) {
        setAuthSession(data);
        profile = await syncLiveSessionData(data, cuisines, categories);
        pushToast("Account created and signed in!");
      } else {
        pushToast("Check your email to verify your account");
      }
      return { ...data, profile };
    },
    [cuisines, categories, syncLiveSessionData, pushToast]
  );

  const resetPasswordWithSupabase = useCallback(
    async (email) => {
      await sendPasswordResetEmail(email);
      pushToast("Password reset email sent");
    },
    [pushToast]
  );

  const signOut = useCallback(async () => {
    await signOutSupabase(authSession?.access_token);
    setAuthSession(null);
    setLiveUser(null);
    setSavedRecipeIds([]);
    pushToast("Signed out");
  }, [authSession, pushToast]);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: "light" }));
  }, []);

  const switchUser = useCallback(
    (userId) => {
      setState((prev) => ({ ...prev, activeUserId: userId }));
      const target = state.users.find((u) => u.id === userId);
      if (target) pushToast(`Switched demo persona to @${target.handle}`);
    },
    [state.users, pushToast]
  );

  const updateActiveUserProfile = useCallback(
    async (patch) => {
      if (authSession?.access_token && apiConnected) {
        try {
          const updated = await apiClient.updateMyProfile(
            {
              display_name: patch.displayName,
              bio: patch.bio,
              avatar_path: patch.avatarPath ?? patch.avatarUrl,
              country_code: patch.countryCode,
            },
            authSession.access_token
          );
          setLiveUser((prev) => ({
            ...mapBackendProfileToUi(updated),
            ...patch,
            displayName: updated.display_name,
            bio: updated.bio,
          }));
        } catch (err) {
          pushToast(err.message || "Failed to update profile", "warning");
          return;
        }
      } else {
        setState((prev) => ({
          ...prev,
          users: prev.users.map((u) => (u.id === prev.activeUserId ? { ...u, ...patch } : u)),
        }));
      }
      pushToast("Preferences saved");
    },
    [authSession, apiConnected, pushToast]
  );

  const toggleDietaryDefault = useCallback(() => {
    setState((prev) => ({ ...prev, applyDietaryProfileDefault: !prev.applyDietaryProfileDefault }));
  }, []);

  const toggleFollowCreator = useCallback(
    async (targetUserId) => {
      if (!authSession?.access_token) {
        setIsAuthModalOpen(true);
        pushToast("Sign in to follow creators", "warning");
        return { ok: false, requiresAuth: true };
      }
      if (targetUserId === activeUser?.id) return { ok: false };
      const alreadyFollowing = activeUser?.followingIds?.includes(targetUserId);

      // Optimistic update
      setLiveUser((prev) =>
        prev
          ? {
              ...prev,
              followingIds: alreadyFollowing
                ? prev.followingIds.filter((id) => id !== targetUserId)
                : [...prev.followingIds, targetUserId],
            }
          : prev
      );

      if (apiConnected) {
        try {
          if (alreadyFollowing) {
            await apiClient.unfollowProfile(targetUserId, authSession.access_token);
          } else {
            await apiClient.followProfile(targetUserId, authSession.access_token);
          }
          return { ok: true };
        } catch (err) {
          // Roll back optimistic update
          setLiveUser((prev) =>
            prev
              ? {
                  ...prev,
                  followingIds: alreadyFollowing
                    ? [...prev.followingIds, targetUserId]
                    : prev.followingIds.filter((id) => id !== targetUserId),
                }
              : prev
          );
          const msg = err.message || "Follow action failed";
          pushToast(msg, "warning");
          return { ok: false, error: msg };
        }
      }

      setState((prev) => {
        const current = prev.users.find((u) => u.id === prev.activeUserId);
        if (!current) return prev;
        return {
          ...prev,
          users: prev.users.map((u) => {
            if (u.id === prev.activeUserId) {
              return {
                ...u,
                followingIds: alreadyFollowing
                  ? u.followingIds.filter((id) => id !== targetUserId)
                  : [...u.followingIds, targetUserId],
              };
            }
            if (u.id === targetUserId) {
              return {
                ...u,
                followersCount: Math.max(0, u.followersCount + (alreadyFollowing ? -1 : 1)),
              };
            }
            return u;
          }),
        };
      });
      return { ok: true };
    },
    [activeUser, authSession, apiConnected, pushToast]
  );

  const saveOrUpdateRecipe = useCallback(
    async (recipeData) => {
      if (apiConnected && !authSession?.access_token) {
        setIsAuthModalOpen(true);
        pushToast("Sign in to save or publish recipes to Supabase", "warning");
        return null;
      }

      if (apiConnected && authSession?.access_token) {
        try {
          const payload = mapUiRecipeToBackendPayload(recipeData, cuisines, categories);
          const isUuid = /^[0-9a-f-]{36}$/i.test(recipeData.id || "");
          let backendRecipe = isUuid
            ? await apiClient.updateRecipe(recipeData.id, payload, authSession.access_token)
            : await apiClient.createRecipe(payload, authSession.access_token);

          if (recipeData.status === "PUBLISHED" && backendRecipe.status !== "published") {
            backendRecipe = await apiClient.publishRecipe(backendRecipe.id, authSession.access_token);
          }

          if (Array.isArray(recipeData.galleryImages)) {
            for (let idx = 0; idx < recipeData.galleryImages.length; idx++) {
              const g = recipeData.galleryImages[idx];
              if (g.storagePath && !g.id) {
                await apiClient
                  .registerRecipeImage(
                    backendRecipe.id,
                    {
                      storage_path: g.storagePath,
                      alt_text: g.altText || recipeData.title,
                      sort_order: idx,
                      content_type: g.contentType || "image/jpeg",
                      size_bytes: g.sizeBytes || 1024,
                    },
                    authSession.access_token
                  )
                  .catch(() => {});
              }
            }
          }

          const cMap = new Map(cuisines.map((c) => [c.id, c]));
          const catMap = new Map(categories.map((c) => [c.id, c]));
          const mapped = mapBackendRecipeToUi(backendRecipe, cMap, catMap);

          setState((prev) => {
            const exists = prev.recipes.some((r) => r.id === mapped.id);
            return {
              ...prev,
              recipes: exists
                ? prev.recipes.map((r) => (r.id === mapped.id ? mapped : r))
                : [mapped, ...prev.recipes],
            };
          });
          pushToast(recipeData.status === "PUBLISHED" ? "Published to Supabase!" : "Draft saved to Supabase");
          return mapped;
        } catch (err) {
          pushToast(err.message || "Failed to save recipe", "warning");
          return null;
        }
      }

      let savedRecipe;
      setState((prev) => {
        const exists = prev.recipes.some((r) => r.id === recipeData.id);
        if (exists) {
          savedRecipe = { ...recipeData, updatedAt: new Date().toISOString() };
          return {
            ...prev,
            recipes: prev.recipes.map((r) => (r.id === recipeData.id ? savedRecipe : r)),
          };
        }
        const shortId = Math.random().toString(36).slice(2, 7);
        const slugBase = (recipeData.title || "untitled-recipe")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        savedRecipe = {
          ...recipeData,
          id: recipeData.id || `rec-${Date.now()}`,
          shortId,
          slug: slugBase || "recipe",
          authorId: prev.activeUserId,
          ratingAvg: 0,
          ratingCount: 0,
          cookLogCount: 0,
          publishedAt: recipeData.status === "PUBLISHED" ? new Date().toISOString() : null,
        };
        return {
          ...prev,
          recipes: [savedRecipe, ...prev.recipes],
        };
      });
      pushToast(recipeData.status === "PUBLISHED" ? "Recipe published!" : "Draft saved");
      return savedRecipe;
    },
    [apiConnected, authSession, cuisines, categories, pushToast]
  );

  const toggleSaveToCookbook = useCallback(
    async (recipeId, cookbookId) => {
      if (!authSession?.access_token) {
        setIsAuthModalOpen(true);
        pushToast("Sign in to save recipes", "warning");
        return { ok: false, requiresAuth: true };
      }

      const isUuid = /^[0-9a-f-]{36}$/i.test(recipeId || "");
      const alreadySaved = savedRecipeIds.includes(recipeId);

      if (apiConnected && isUuid) {
        // Optimistic update
        setSavedRecipeIds((prev) =>
          alreadySaved ? prev.filter((id) => id !== recipeId) : [...prev, recipeId]
        );
        try {
          if (alreadySaved) {
            await apiClient.unsaveRecipe(recipeId, authSession.access_token);
          } else {
            await apiClient.saveRecipe(recipeId, authSession.access_token);
          }
          pushToast(alreadySaved ? "Removed from saved recipes" : "Saved recipe");
          return { ok: true };
        } catch (err) {
          // Roll back optimistic update
          setSavedRecipeIds((prev) =>
            alreadySaved ? [...prev, recipeId] : prev.filter((id) => id !== recipeId)
          );
          const msg = err.message || "Could not update saved state";
          pushToast(msg, "warning");
          return { ok: false, error: msg };
        }
      }

      setState((prev) => {
        const targetId = cookbookId || prev.cookbooks.find((c) => c.ownerId === prev.activeUserId)?.id;
        if (!targetId) return prev;
        return {
          ...prev,
          cookbooks: prev.cookbooks.map((cb) => {
            if (cb.id !== targetId) return cb;
            const has = cb.recipeIds.includes(recipeId);
            return {
              ...cb,
              recipeIds: has ? cb.recipeIds.filter((id) => id !== recipeId) : [...cb.recipeIds, recipeId],
            };
          }),
        };
      });
      pushToast("Updated saved recipes");
      return { ok: true };
    },
    [apiConnected, authSession, savedRecipeIds, pushToast]
  );

  const createCookbook = useCallback(
    ({ title, description, visibility = "PRIVATE" }) => {
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const newCb = {
        id: `cb-${Date.now()}`,
        ownerId: activeUser?.id || state.activeUserId,
        slug: `${slug || "cookbook"}-${Math.random().toString(36).slice(2, 5)}`,
        title,
        description,
        visibility,
        recipeIds: [],
      };
      setState((prev) => ({ ...prev, cookbooks: [newCb, ...prev.cookbooks] }));
      pushToast(`Created cookbook "${title}"`);
      return newCb;
    },
    [activeUser, state.activeUserId, pushToast]
  );

  const submitReview = useCallback(
    ({ recipeId, rating, body, modificationsNote, photos = [] }) => {
      setState((prev) => {
        const isVerifiedCook = photos.length > 0 || Boolean(modificationsNote?.trim());
        const userId = activeUser?.id || prev.activeUserId;
        const existingIdx = prev.reviews.findIndex(
          (r) => r.recipeId === recipeId && r.userId === userId
        );
        const newReview = {
          id: existingIdx >= 0 ? prev.reviews[existingIdx].id : `rev-${Date.now()}`,
          recipeId,
          userId,
          rating: Number(rating),
          body,
          modificationsNote,
          photos,
          isVerifiedCook,
          createdAt: new Date().toISOString(),
        };
        const nextReviews =
          existingIdx >= 0
            ? prev.reviews.map((r, i) => (i === existingIdx ? newReview : r))
            : [newReview, ...prev.reviews];

        const recipeReviews = nextReviews.filter((r) => r.recipeId === recipeId);
        const avg =
          recipeReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, recipeReviews.length);

        return {
          ...prev,
          reviews: nextReviews,
          recipes: prev.recipes.map((rec) =>
            rec.id === recipeId
              ? {
                  ...rec,
                  ratingAvg: Number(avg.toFixed(2)),
                  ratingCount: Math.max(rec.ratingCount, recipeReviews.length),
                  cookLogCount: rec.cookLogCount + (existingIdx < 0 && isVerifiedCook ? 1 : 0),
                }
              : rec
          ),
        };
      });
      pushToast("Cook log & rating published!");
    },
    [activeUser, pushToast]
  );

  const addComment = useCallback(
    async ({ recipeId, body, parentCommentId = null }) => {
      if (!body.trim()) return;
      const isUuid = /^[0-9a-f-]{36}$/i.test(recipeId || "");
      if (apiConnected && isUuid) {
        if (!authSession?.access_token) {
          setIsAuthModalOpen(true);
          pushToast("Sign in to post comments", "warning");
          return;
        }
        try {
          const created = await apiClient.createComment(recipeId, body.trim(), authSession.access_token);
          setState((prev) => ({
            ...prev,
            comments: [
              ...prev.comments,
              {
                id: created.id,
                recipeId: created.recipe_id,
                userId: created.author_id,
                authorHandle: created.author?.username,
                parentCommentId: null,
                body: created.body,
                createdAt: created.created_at,
              },
            ],
          }));
          pushToast("Comment posted");
          return;
        } catch (err) {
          pushToast(err.message || "Failed to post comment", "warning");
          return;
        }
      }

      setState((prev) => ({
        ...prev,
        comments: [
          ...prev.comments,
          {
            id: `com-${Date.now()}`,
            recipeId,
            userId: activeUser?.id || prev.activeUserId,
            parentCommentId,
            body: body.trim(),
            createdAt: new Date().toISOString(),
          },
        ],
      }));
      pushToast("Comment posted");
    },
    [apiConnected, authSession, activeUser, pushToast]
  );

  const addMealPlanEntry = useCallback(
    ({ dayIndex, slot, recipeId, servings }) => {
      setState((prev) => ({
        ...prev,
        mealPlan: [
          ...prev.mealPlan,
          { id: `mp-${Date.now()}`, dayIndex, slot, recipeId, servings, isCooked: false },
        ],
      }));
      pushToast("Added to Weekly Meal Plan");
    },
    [pushToast]
  );

  const updateMealPlanEntry = useCallback((entryId, patch) => {
    setState((prev) => ({
      ...prev,
      mealPlan: prev.mealPlan.map((m) => (m.id === entryId ? { ...m, ...patch } : m)),
    }));
  }, []);

  const removeMealPlanEntry = useCallback((entryId) => {
    setState((prev) => ({
      ...prev,
      mealPlan: prev.mealPlan.filter((m) => m.id !== entryId),
    }));
  }, []);

  const toggleGroceryChecked = useCallback((itemId) => {
    setState((prev) => ({
      ...prev,
      groceryChecked: { ...prev.groceryChecked, [itemId]: !prev.groceryChecked[itemId] },
    }));
  }, []);

  const addCustomGroceryItem = useCallback((label, aisle = "Other") => {
    if (!label.trim()) return;
    setState((prev) => ({
      ...prev,
      customGroceryItems: [
        ...prev.customGroceryItems,
        {
          id: `custom-${Date.now()}`,
          label: label.trim(),
          numericQty: null,
          unit: "",
          unitText: "",
          aisle,
          sourceRecipeTitles: ["Custom"],
          isCustom: true,
        },
      ],
    }));
  }, []);

  const removeCustomGroceryItem = useCallback((itemId) => {
    setState((prev) => ({
      ...prev,
      customGroceryItems: prev.customGroceryItems.filter((i) => i.id !== itemId),
    }));
  }, []);

  const submitReport = useCallback(
    async ({ targetType, targetId, targetLabel, reason, details }) => {
      const isUuid = /^[0-9a-f-]{36}$/i.test(targetId || "");
      if (apiConnected && isUuid) {
        if (!authSession?.access_token) {
          setIsAuthModalOpen(true);
          pushToast("Sign in to submit reports", "warning");
          return;
        }
        try {
          const rep = await apiClient.submitReport(
            {
              target_type: targetType.toLowerCase(),
              target_id: targetId,
              reason,
              details: details || null,
            },
            authSession.access_token
          );
          setState((prev) => ({
            ...prev,
            reports: [
              {
                id: rep.id,
                reporterId: rep.reporter_id,
                targetType,
                targetId: rep.target_id,
                targetLabel,
                reason: rep.reason,
                details: rep.details || "",
                status: rep.status.toUpperCase(),
                createdAt: rep.created_at,
              },
              ...prev.reports,
            ],
          }));
          pushToast("Report submitted to moderation queue");
          return;
        } catch (err) {
          pushToast(err.message || "Report failed", "warning");
          return;
        }
      }

      setState((prev) => ({
        ...prev,
        reports: [
          {
            id: `rep-${Date.now()}`,
            reporterId: activeUser?.id || prev.activeUserId,
            targetType,
            targetId,
            targetLabel,
            reason,
            details,
            status: "OPEN",
            createdAt: new Date().toISOString(),
          },
          ...prev.reports,
        ],
      }));
      pushToast("Report submitted to moderation queue");
    },
    [apiConnected, authSession, activeUser, pushToast]
  );

  const resolveReport = useCallback(
    async (reportId, action) => {
      if (apiConnected && authSession?.access_token && /^[0-9a-f-]{36}$/i.test(reportId || "")) {
        const rep = state.reports.find((r) => r.id === reportId);
        try {
          if (action === "HIDE_RECIPE" && rep) {
            await apiClient.hideContent("recipe", rep.targetId, "Moderator takedown", authSession.access_token);
            await apiClient.resolveAdminReport(reportId, "resolve", "Hidden by moderator", authSession.access_token);
          } else {
            await apiClient.resolveAdminReport(reportId, "dismiss", "Dismissed by moderator", authSession.access_token);
          }
        } catch (err) {
          pushToast(err.message || "Moderation action failed", "warning");
          return;
        }
      }

      setState((prev) => {
        const report = prev.reports.find((r) => r.id === reportId);
        if (!report) return prev;
        let nextRecipes = prev.recipes;
        if (action === "HIDE_RECIPE" && report.targetType === "RECIPE") {
          nextRecipes = prev.recipes.map((r) =>
            r.id === report.targetId ? { ...r, status: "HIDDEN_BY_MOD" } : r
          );
        }
        return {
          ...prev,
          recipes: nextRecipes,
          reports: prev.reports.map((r) =>
            r.id === reportId
              ? { ...r, status: action === "DISMISS" ? "DISMISSED" : "RESOLVED" }
              : r
          ),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actorId: activeUser?.id || prev.activeUserId,
              action,
              targetId: report.targetId,
              targetLabel: report.targetLabel,
              timestamp: new Date().toISOString(),
            },
            ...prev.auditLogs,
          ],
        };
      });
      pushToast(`Moderation action "${action}" recorded`);
    },
    [apiConnected, authSession, state.reports, activeUser, pushToast]
  );

  const deleteRecipe = useCallback(
    async (recipeId) => {
      const isUuid = /^[0-9a-f-]{36}$/i.test(recipeId || "");
      if (apiConnected && isUuid) {
        if (!authSession?.access_token) {
          setIsAuthModalOpen(true);
          return false;
        }
        try {
          await apiClient.deleteRecipe(recipeId, authSession.access_token);
        } catch (err) {
          pushToast(err.message || "Could not delete recipe", "warning");
          return false;
        }
      }
      setState((prev) => ({
        ...prev,
        recipes: prev.recipes.filter((r) => r.id !== recipeId),
      }));
      pushToast("Recipe deleted");
      return true;
    },
    [apiConnected, authSession, pushToast]
  );

  const toggleLikeRecipe = useCallback(
    async (recipeId) => {
      if (!authSession?.access_token) {
        setIsAuthModalOpen(true);
        pushToast("Sign in to like recipes", "warning");
        return { ok: false, requiresAuth: true };
      }

      const isUuid = /^[0-9a-f-]{36}$/i.test(recipeId || "");
      const alreadyLiked = likedRecipeIds.includes(recipeId);

      // Optimistic update
      setLikedRecipeIds((prev) =>
        alreadyLiked ? prev.filter((id) => id !== recipeId) : [...prev, recipeId]
      );
      setState((prev) => ({
        ...prev,
        recipes: prev.recipes.map((r) =>
          r.id === recipeId
            ? { ...r, likesCount: Math.max(0, (r.likesCount || 0) + (alreadyLiked ? -1 : 1)) }
            : r
        ),
      }));

      if (apiConnected && isUuid) {
        try {
          if (alreadyLiked) {
            await apiClient.unlikeRecipe(recipeId, authSession.access_token);
          } else {
            await apiClient.likeRecipe(recipeId, authSession.access_token);
          }
          return { ok: true };
        } catch (err) {
          // Roll back optimistic update
          setLikedRecipeIds((prev) =>
            alreadyLiked ? [...prev, recipeId] : prev.filter((id) => id !== recipeId)
          );
          setState((prev) => ({
            ...prev,
            recipes: prev.recipes.map((r) =>
              r.id === recipeId
                ? { ...r, likesCount: Math.max(0, (r.likesCount || 0) + (alreadyLiked ? 1 : -1)) }
                : r
            ),
          }));
          const msg = err.message || "Could not update like";
          pushToast(msg, "warning");
          return { ok: false, error: msg };
        }
      }
      return { ok: true };
    },
    [apiConnected, authSession, likedRecipeIds, pushToast]
  );

  const isRecipeLiked = useCallback(
    (recipeId) => likedRecipeIds.includes(recipeId),
    [likedRecipeIds]
  );

  const deleteComment = useCallback(
    async (commentId) => {
      const isUuid = /^[0-9a-f-]{36}$/i.test(commentId || "");
      if (apiConnected && isUuid) {
        if (!authSession?.access_token) {
          setIsAuthModalOpen(true);
          return false;
        }
        try {
          await apiClient.deleteComment(commentId, authSession.access_token);
        } catch (err) {
          pushToast(err.message || "Failed to delete comment", "warning");
          return false;
        }
      }
      setState((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.id !== commentId),
      }));
      pushToast("Comment deleted");
      return true;
    },
    [apiConnected, authSession, pushToast]
  );

  const isRecipeSaved = useCallback(
    (recipeId) => {
      if (savedRecipeIds.includes(recipeId)) return true;
      return state.cookbooks.some(
        (cb) => cb.ownerId === (activeUser?.id || state.activeUserId) && cb.recipeIds.includes(recipeId)
      );
    },
    [savedRecipeIds, state.cookbooks, activeUser, state.activeUserId]
  );

  const supabaseConfigured = getSupabaseConfig().configured;

  const value = {
    ...state,
    hydrated,
    apiConnected,
    supabaseConfigured,
    cuisines,
    categories,
    authSession,
    authResolved,
    isAuthenticated: Boolean(authSession?.access_token),
    completeLiveSession,
    activeUser,
    usersById,
    recipesById,
    toasts,
    isCommandOpen,
    setIsCommandOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    view,
    viewHistory,
    goTo,
    goBack,
    openRecipe,
    openCookMode,
    openComposer,
    openExplore,
    openCookbook,
    openProfile,
    pushToast,
    dismissToast,
    signInWithSupabase,
    signUpWithSupabase,
    resetPasswordWithSupabase,
    signOut,
    toggleTheme,
    switchUser,
    updateActiveUserProfile,
    toggleDietaryDefault,
    toggleFollowCreator,
    saveOrUpdateRecipe,
    deleteRecipe,
    toggleLikeRecipe,
    isRecipeLiked,
    toggleSaveToCookbook,
    createCookbook,
    submitReview,
    addComment,
    deleteComment,
    addMealPlanEntry,
    updateMealPlanEntry,
    removeMealPlanEntry,
    toggleGroceryChecked,
    addCustomGroceryItem,
    removeCustomGroceryItem,
    submitReport,
    resolveReport,
    savedRecipeIds,
    isRecipeSaved,
  };

  return (
    <AppStoreContext.Provider value={value}>
      {hydrated ? (
        children
      ) : (
        <div className="min-h-screen bg-[var(--rs-bg-canvas)]" aria-busy="true">
          <div className="h-16 border-b border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)]" />
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="rs-shimmer h-56 rounded-3xl bg-[var(--rs-bg-subtle)]" />
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rs-shimmer h-72 rounded-2xl bg-[var(--rs-bg-subtle)]" />
              <div className="rs-shimmer h-72 rounded-2xl bg-[var(--rs-bg-subtle)]" />
              <div className="rs-shimmer h-72 rounded-2xl bg-[var(--rs-bg-subtle)]" />
            </div>
          </div>
        </div>
      )}
    </AppStoreContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error("useAppStore must be used inside AppStoreProvider");
  return ctx;
}
