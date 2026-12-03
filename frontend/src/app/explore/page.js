"use client";

import { Suspense } from "react";
import PublicLayout from "@/layouts/PublicLayout";
import ExploreView from "@/components/views/ExploreView";

export default function ExplorePage() {
  return (
    <PublicLayout footer="full">
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#6E6C66]">
            Loading recipes...
          </div>
        }
      >
        <ExploreView />
      </Suspense>
    </PublicLayout>
  );
}
