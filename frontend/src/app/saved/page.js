"use client";

import AppLayout from "@/layouts/AppLayout";
import CookbooksView from "@/components/views/CookbooksView";

export default function SavedRecipesPage() {
  return (
    <AppLayout footer="compact">
      <CookbooksView />
    </AppLayout>
  );
}
