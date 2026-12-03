"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  HelpCircle,
  LifeBuoy,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Utensils,
  X,
} from "lucide-react";
import PublicLayout from "@/layouts/PublicLayout";
import { HELP_ARTICLES, HELP_CATEGORIES } from "@/features/legal/legalData";

const CATEGORY_ICONS = {
  "getting-started": Sparkles,
  "account-and-security": UserCheck,
  "publishing-recipes": Utensils,
  "discovering-and-saving": BookOpen,
  "community-and-reporting": LifeBuoy,
  "privacy-and-safety": ShieldCheck,
};

export default function HelpCenterPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const filteredArticles = useMemo(() => {
    const term = query.trim().toLowerCase();
    return HELP_ARTICLES.filter((article) => {
      if (selectedCategory && article.category !== selectedCategory) return false;
      if (!term) return true;
      const inTitle = article.title.toLowerCase().includes(term);
      const inSummary = article.summary.toLowerCase().includes(term);
      const inBody = article.sections.some(
        (s) =>
          s.heading.toLowerCase().includes(term) || s.body.toLowerCase().includes(term)
      );
      return inTitle || inSummary || inBody;
    });
  }, [query, selectedCategory]);

  const activeCategoryMeta = HELP_CATEGORIES.find((c) => c.slug === selectedCategory);

  return (
    <PublicLayout footer="full">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#6E6C66]">
          <Link href="/" className="hover:text-[#B84420] hover:underline">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-semibold text-[#252525]">Help Center</span>
        </nav>

        {/* Hero Search Banner */}
        <section className="mt-4 rounded-2xl border border-[#EAE4DA] bg-white p-6 shadow-xs sm:p-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCEBE5] px-3 py-1 text-xs font-semibold text-[#B84420]">
              <HelpCircle className="h-3.5 w-3.5" /> RecipeShare Support
            </span>
            <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#252525] sm:text-4xl">
              How can we help?
            </h1>
            <p className="mt-2 text-sm text-[#4A4A48]">
              Search step-by-step guides on creating recipes, managing your account, and staying safe in the kitchen.
            </p>

            <div className="relative mt-6">
              <label htmlFor="help-search-input" className="sr-only">
                Search help articles
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#6E6C66]"
                aria-hidden="true"
              />
              <input
                id="help-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search help articles (e.g., password, drafts, report, cookies)..."
                className="h-12 w-full rounded-xl border border-[#D4CBC0] bg-[#FFFDF9] pr-10 pl-11 text-sm text-[#252525] placeholder:text-[#8E8B84] focus:border-[#D65B36] focus:outline-none focus:ring-2 focus:ring-[#D65B36]/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-[#6E6C66] hover:bg-[#F5F1EA]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs">
              <Link href="/faq" className="font-semibold text-[#B84420] hover:underline">
                Browse Frequently Asked Questions →
              </Link>
              <Link href="/support" className="font-semibold text-[#252525] hover:text-[#B84420] hover:underline">
                Contact Support →
              </Link>
            </div>
          </div>
        </section>

        {/* Category Cards */}
        <section className="mt-10" aria-labelledby="help-categories-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="help-categories-heading" className="font-display text-xl font-bold text-[#252525]">
              Browse by category
            </h2>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className="text-xs font-semibold text-[#B84420] hover:underline"
              >
                Show all categories
              </button>
            )}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {HELP_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category.slug] || BookOpen;
              const isSelected = selectedCategory === category.slug;
              const count = HELP_ARTICLES.filter((a) => a.category === category.slug).length;
              return (
                <button
                  key={category.slug}
                  type="button"
                  onClick={() =>
                    setSelectedCategory(isSelected ? "" : category.slug)
                  }
                  aria-pressed={isSelected}
                  className={`flex flex-col items-start rounded-2xl border p-5 text-left transition-colors ${
                    isSelected
                      ? "border-[#B84420] bg-[#FCEBE5]/40"
                      : "border-[#EAE4DA] bg-white hover:border-[#D65B36]/50 hover:bg-[#FFFDF9]"
                  }`}
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCEBE5] text-[#B84420]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3 text-base font-bold text-[#252525]">{category.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4A4A48]">
                    {category.description}
                  </p>
                  <span className="mt-3 text-[11px] font-semibold text-[#6E6C66]">
                    {count} {count === 1 ? "article" : "articles"}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Popular / Matching Articles */}
        <section className="mt-10" aria-labelledby="help-articles-heading">
          <h2 id="help-articles-heading" className="font-display text-xl font-bold text-[#252525]">
            {query
              ? `Search results (${filteredArticles.length})`
              : activeCategoryMeta
              ? `${activeCategoryMeta.title} articles`
              : "Popular help articles"}
          </h2>

          {filteredArticles.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-[#D4CBC0] bg-white p-8 text-center">
              <p className="text-sm font-semibold text-[#252525]">
                No help articles matched &ldquo;{query}&rdquo;.
              </p>
              <p className="mt-1 text-xs text-[#4A4A48]">
                Try searching simpler terms like &ldquo;password&rdquo;, &ldquo;draft&rdquo;, &ldquo;cookies&rdquo;, or reach out directly.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedCategory("");
                  }}
                  className="h-10 rounded-lg border border-[#D4CBC0] bg-white px-4 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
                >
                  Reset search
                </button>
                <Link
                  href="/faq"
                  className="inline-flex h-10 items-center rounded-lg border border-[#D4CBC0] bg-white px-4 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
                >
                  Browse FAQs
                </Link>
                <Link
                  href="/support"
                  className="inline-flex h-10 items-center rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
                >
                  Contact Support
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {filteredArticles.map((article) => {
                const cat = HELP_CATEGORIES.find((c) => c.slug === article.category);
                return (
                  <Link
                    key={`${article.category}-${article.slug}`}
                    href={`/help/${article.category}/${article.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#EAE4DA] bg-white p-5 transition-colors hover:border-[#D65B36]/50"
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B84420]">
                        {cat?.title || article.category}
                      </span>
                      <h3 className="mt-1.5 text-base font-bold text-[#252525] group-hover:text-[#B84420]">
                        {article.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#4A4A48]">
                        {article.summary}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#B84420]">
                      Read article
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Bottom Support CTA */}
        <section className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAE4DA] bg-white p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-[#252525]">
              Still need a hand?
            </h2>
            <p className="mt-1 text-xs text-[#4A4A48]">
              Explore our Frequently Asked Questions or open a support ticket with our team.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/faq"
              className="inline-flex h-10 items-center rounded-lg border border-[#D4CBC0] bg-white px-4 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
            >
              View FAQs
            </Link>
            <Link
              href="/support"
              className="inline-flex h-10 items-center rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
            >
              Contact Support
            </Link>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
