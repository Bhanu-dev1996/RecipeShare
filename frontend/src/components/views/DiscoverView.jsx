"use client";

import { useRef, useState } from "react";
import { useAppStore } from "@/features/store/AppStoreContext";
import { useHomeData } from "@/features/home/hooks/useHomeData";
import { useHomeMotion } from "@/features/home/hooks/useHomeMotion";
import HeroSection from "@/features/home/components/HeroSection";
import CategoryStrip from "@/features/home/components/CategoryStrip";
import TrendingRecipes from "@/features/home/components/TrendingRecipes";
import CuisineSection from "@/features/home/components/CuisineSection";
import LatestRecipes from "@/features/home/components/LatestRecipes";
import FeaturedCreators from "@/features/home/components/FeaturedCreators";
import HowItWorks from "@/features/home/components/HowItWorks";
import CommunityCTA from "@/features/home/components/CommunityCTA";

export default function DiscoverView() {
  const { isAuthenticated } = useAppStore();
  const { trending, latest, creators } = useHomeData();
  const homeRootRef = useRef(null);
  const [motionPaused, setMotionPaused] = useState(false);

  const dataVersion = `${trending.items.length}-${latest.items.length}-${creators.items.length}-${
    trending.loading ? 1 : 0
  }-${latest.loading ? 1 : 0}`;

  const { prefersReducedMotion } = useHomeMotion({
    rootRef: homeRootRef,
    motionPaused,
    dataVersion,
  });

  return (
    <main ref={homeRootRef} className="overflow-x-clip">
      <HeroSection
        isAuthenticated={isAuthenticated}
        motionPaused={motionPaused}
        prefersReducedMotion={prefersReducedMotion}
        onToggleMotion={() => setMotionPaused((p) => !p)}
      />
      <CategoryStrip />
      <TrendingRecipes
        items={trending.items}
        loading={trending.loading}
        error={trending.error}
        isFallbackLatest={trending.isFallbackLatest}
        onRetry={trending.retry}
      />
      <CuisineSection />
      <LatestRecipes
        items={latest.items}
        loading={latest.loading}
        error={latest.error}
        onRetry={latest.retry}
      />
      <FeaturedCreators
        items={creators.items}
        loading={creators.loading}
        error={creators.error}
        onRetry={creators.retry}
      />
      <HowItWorks />
      <CommunityCTA isAuthenticated={isAuthenticated} />
    </main>
  );
}
