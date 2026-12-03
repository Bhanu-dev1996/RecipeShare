"use client";

import Link from "next/link";
import { ArrowRight, ChefHat, Plus } from "lucide-react";

export default function CommunityCTA({ isAuthenticated }) {
  const shareHref = isAuthenticated
    ? "/recipes/create"
    : `/login?returnTo=${encodeURIComponent("/recipes/create")}`;

  return (
    <section
      data-section="community-cta"
      aria-labelledby="community-cta-heading"
      className="mx-auto max-w-7xl px-4 pb-8 pt-4 sm:px-6 lg:px-8"
    >
      <div
        data-reveal-cta
        className="relative overflow-hidden rounded-3xl border border-[#E5E2DD] bg-[#242720] px-6 py-10 text-white shadow-lg sm:px-10 lg:flex lg:items-center lg:justify-between lg:px-12 lg:py-12"
      >
        <div
          data-cta-parallax
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -bottom-12 h-56 w-56 rounded-full bg-[#D65B36]/20 blur-2xl"
        />

        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-amber-200">
            <ChefHat className="h-3.5 w-3.5" aria-hidden="true" />
            RecipeShare Creators
          </span>
          <h2
            id="community-cta-heading"
            className="font-display mt-3 text-3xl leading-tight font-bold text-white sm:text-4xl"
          >
            Every recipe has a story. Share yours.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-white/80 sm:text-base">
            Join fellow home cooks sharing family staples, weeknight shortcuts, and global traditions.
          </p>
        </div>

        <div className="relative z-10 mt-6 flex flex-wrap items-center gap-3 lg:mt-0 lg:shrink-0">
          {isAuthenticated ? (
            <Link
              href="/recipes/create"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#B84420] px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#9E3818]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create Recipe
            </Link>
          ) : (
            <Link
              href="/register"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#B84420] px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#9E3818]"
            >
              Join for Free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}

          <Link
            href={isAuthenticated ? "/feed" : shareHref}
            className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/20"
          >
            {isAuthenticated ? "Go to Feed" : "Share a Recipe"}
          </Link>
        </div>
      </div>
    </section>
  );
}
