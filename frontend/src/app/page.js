"use client";

import { useAppStore } from "@/features/store/AppStoreContext";
import PublicLayout from "@/layouts/PublicLayout";
import AppLayout from "@/layouts/AppLayout";
import CookingLayout from "@/layouts/CookingLayout";
import AdminLayout from "@/layouts/AdminLayout";
import DiscoverView from "@/components/views/DiscoverView";
import ExploreView from "@/components/views/ExploreView";
import RecipeDetailView from "@/components/views/RecipeDetailView";
import CookModeView from "@/components/views/CookModeView";
import ComposerView from "@/components/views/ComposerView";
import CookbooksView from "@/components/views/CookbooksView";
import CookbookDetailView from "@/components/views/CookbookDetailView";
import PlannerView from "@/components/views/PlannerView";
import ProfileView from "@/components/views/ProfileView";
import SettingsView from "@/components/views/SettingsView";
import ModerationView from "@/components/views/ModerationView";

export default function HomePage() {
  const { view } = useAppStore();

  switch (view.name) {
    case "explore":
      return (
        <PublicLayout footer="full">
          <ExploreView initialFilters={view.params?.filters || {}} />
        </PublicLayout>
      );
    case "recipe":
      return (
        <PublicLayout footer="full">
          <RecipeDetailView key={view.params?.recipeId} recipeId={view.params?.recipeId} />
        </PublicLayout>
      );
    case "cook":
      return (
        <CookingLayout>
          <CookModeView
            key={view.params?.recipeId}
            recipeId={view.params?.recipeId}
            initialStep={view.params?.step || 0}
            servings={view.params?.servings}
            units={view.params?.units}
          />
        </CookingLayout>
      );
    case "composer":
      return (
        <AppLayout footer="none">
          <ComposerView
            recipeId={view.params?.recipeId || null}
            remixOf={view.params?.remixOf || null}
          />
        </AppLayout>
      );
    case "cookbooks":
      return (
        <AppLayout footer="compact">
          <CookbooksView />
        </AppLayout>
      );
    case "cookbookDetail":
      return (
        <AppLayout footer="compact">
          <CookbookDetailView slug={view.params?.slug} />
        </AppLayout>
      );
    case "planner":
      return (
        <AppLayout footer="none">
          <PlannerView />
        </AppLayout>
      );
    case "profile":
      return (
        <PublicLayout footer="compact">
          <ProfileView key={view.params?.handle} handle={view.params?.handle} />
        </PublicLayout>
      );
    case "settings":
      return (
        <AppLayout footer="none">
          <SettingsView />
        </AppLayout>
      );
    case "moderation":
      return (
        <AdminLayout>
          <ModerationView />
        </AdminLayout>
      );
    case "discover":
    default:
      return (
        <PublicLayout footer="full">
          <DiscoverView />
        </PublicLayout>
      );
  }
}
