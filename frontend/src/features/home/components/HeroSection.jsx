"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChefHat, Compass, Pause, Play, Plus, Search, UserPlus } from "lucide-react";
import FloatingIngredients from "./FloatingIngredients";

const QUICK_SEARCHES = ["Paneer", "Ramen", "Cookies", "Risotto", "Quick"];

export default function HeroSection({
  isAuthenticated,
  motionPaused = false,
  prefersReducedMotion = false,
  onToggleMotion,
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/explore");
    }
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="rs-ambient-hero overflow-x-clip border-b border-[#EAE3D8] bg-[#FFFDF9] px-4 py-10 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Editorial Headline, Search & CTAs */}
        <div className="lg:col-span-6">
          <span
            data-hero-sub
            className="inline-flex items-center gap-2 rounded-full border border-[#E7DFD2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#B84420] shadow-2xs"
          >
            <ChefHat className="h-3.5 w-3.5" aria-hidden="true" />
            RecipeShare · Community Kitchens
          </span>

          <h1
            id="hero-heading"
            className="font-display mt-5 text-4xl leading-[1.06] font-bold tracking-tight text-[#252525] sm:text-5xl lg:text-[56px]"
          >
            <span data-hero-line className="block">
              Good food.
            </span>
            <span data-hero-line className="block text-[#B84420]">
              Better together.
            </span>
          </h1>

          <p
            data-hero-sub
            className="mt-4 max-w-lg text-base leading-relaxed text-[#4F4C45] sm:text-lg"
          >
            Discover delicious recipes, explore new flavors, and share your love for cooking.
          </p>

          {/* Search Bar -> /search?q=... */}
          <form
            data-hero-sub
            onSubmit={handleSubmit}
            role="search"
            aria-label="Search recipes"
            className="mt-7 flex w-full max-w-xl flex-col gap-2.5 sm:flex-row sm:items-center sm:rounded-2xl sm:border sm:border-[#D9CFC0] sm:bg-white sm:p-1.5 sm:shadow-[0_6px_20px_rgba(37,37,37,0.06)] sm:focus-within:border-[#B84420]"
          >
            <div className="flex h-12 flex-1 items-center gap-2.5 rounded-xl border border-[#D9CFC0] bg-white px-3.5 sm:h-11 sm:border-0 sm:bg-transparent">
              <Search className="h-4 w-4 shrink-0 text-[#B84420]" aria-hidden="true" />
              <label htmlFor="hero-recipe-search" className="sr-only">
                Search recipes, ingredients, or cuisines
              </label>
              <input
                id="hero-recipe-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search recipes, ingredients, or cuisines..."
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#252525] placeholder:text-[#78746C] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-[#B84420] px-6 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#9E3818] sm:h-11"
            >
              Search
            </button>
          </form>

          {/* Quick Search Shortcuts */}
          <div data-hero-sub className="mt-3.5 flex flex-wrap items-center gap-1.5 text-xs text-[#6E6C66]">
            <span>Try:</span>
            {QUICK_SEARCHES.map((term) => (
              <Link
                key={term}
                href={`/search?q=${encodeURIComponent(term)}`}
                className="rounded-full border border-[#EAE3D8] bg-white px-2.5 py-1 font-medium text-[#4A4A48] transition-colors hover:border-[#B84420] hover:text-[#B84420]"
              >
                {term}
              </Link>
            ))}
          </div>

          {/* Primary & Secondary CTAs */}
          <div data-hero-sub className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/explore"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#D4CBC0] bg-white px-5 text-sm font-semibold text-[#252525] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F5F1EA]"
            >
              <Compass className="h-4 w-4 text-[#B84420]" aria-hidden="true" />
              Explore Recipes
            </Link>

            {isAuthenticated ? (
              <Link
                href="/recipes/create"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#B84420] px-5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#9E3818]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Recipe
              </Link>
            ) : (
              <Link
                href="/register"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#B84420] px-5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#9E3818]"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Join for Free
              </Link>
            )}
          </div>
        </div>

        {/* Right Column: Layered Editorial Showcase */}
        <div data-hero-visual className="relative lg:col-span-6">
          <FloatingIngredients />

          <div className="relative overflow-hidden rounded-3xl border border-[#E5DDD0] bg-[#F5F1EA] shadow-[0_20px_50px_rgba(37,37,37,0.12)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=85"
              alt="Freshly cooked dishes plated on a warm wooden dining table"
              fetchPriority="high"
              className="aspect-[4/3] w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(18,17,16,0.04) 40%, rgba(18,17,16,0.72) 100%)",
              }}
            />

            {/* Top-right Integrated Motion Control */}
            {!prefersReducedMotion && onToggleMotion && (
              <button
                type="button"
                onClick={onToggleMotion}
                aria-pressed={motionPaused}
                className="absolute top-4 right-4 inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#252525] shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
              >
                {motionPaused ? (
                  <>
                    <Play className="h-3 w-3 text-[#B84420]" aria-hidden="true" />
                    Resume motion
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3 text-[#6E6C66]" aria-hidden="true" />
                    Pause motion
                  </>
                )}
              </button>
            )}

            {/* Editorial Caption + Slow-Rotating Dish Accent */}
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white sm:p-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
                  Community Table
                </p>
                <p className="font-display mt-0.5 text-lg font-bold sm:text-xl">
                  Cooked &amp; shared by home chefs worldwide
                </p>
              </div>
              <div
                aria-hidden="true"
                className="hidden h-20 w-20 shrink-0 overflow-hidden rounded-full border-4 border-white/95 bg-white shadow-xl sm:block"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  data-plate-rotate
                  src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80"
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
