"use client";

import Link from "next/link";
import { Award, BookOpen, ChefHat, HelpCircle, Mail, ShieldCheck, Users } from "lucide-react";
import PublicLayout from "@/layouts/PublicLayout";
import { useAppStore } from "@/features/store/AppStoreContext";

const COMMUNITY_SECTIONS = [
  {
    id: "guidelines",
    title: "Community Guidelines",
    body: "Share honest home-cooking tested recipes, credit inspirations when remixing, keep feedback constructive, and always include accurate allergen tags.",
  },
  {
    id: "challenges",
    title: "Cooking Challenges",
    body: "Join weekly seasonal cook-alongs — from 20-minute weeknight bowls to heritage sourdough bakes — and share your cook notes.",
  },
  {
    id: "about",
    title: "About Us",
    body: "RecipeShare brings food lovers together one tested recipe at a time, pairing clean distraction-free cooking steps with warm creator storytelling.",
  },
  {
    id: "story",
    title: "Our Story",
    body: "Built for real home kitchens where clarity matters: exact metric/US scaling, step timers, and a welcoming table for every dietary preference.",
  },
  {
    id: "help",
    title: "Help Center",
    body: "Need help scaling ingredients, saving drafts, or organizing cookbooks? Visit your account settings or reach out to our creator support team.",
  },
  {
    id: "faqs",
    title: "FAQs",
    body: "Can I edit a published recipe? Yes — open any of your recipes and click Edit. Can I save drafts privately? Yes, drafts remain visible only to you.",
  },
  {
    id: "contact",
    title: "Contact & Feedback",
    body: "Have a feature idea or recipe issue to report? Email hello@recipeshare.local or use the Report button directly on any recipe page.",
  },
  {
    id: "privacy",
    title: "Privacy Policy",
    body: "We store only the profile and recipe details you choose to share, never sell personal data, and keep private drafts and saved cookbooks under your control.",
  },
  {
    id: "terms",
    title: "Terms of Service",
    body: "By publishing recipes on RecipeShare, you confirm you hold rights to your text and photography and grant the community permission to view and cook from them.",
  },
  {
    id: "cookies",
    title: "Cookie Policy",
    body: "Essential session tokens and local preferences (like dietary filters and serving scale units) keep your cooking experience seamless.",
  },
  {
    id: "copyright",
    title: "Copyright Policy",
    body: "Recipe creators retain ownership of their original photos and headnotes. Attributed remixes automatically link back to the original creator.",
  },
  {
    id: "food-safety",
    title: "Food Safety Disclaimer",
    body: "Always verify internal cooking temperatures and cross-contamination precautions for allergies. Community nutritional estimates are informational only.",
  },
];

export default function CommunityPage() {
  const { users, activeUser, toggleFollowCreator, openProfile, recipes } = useAppStore();

  const creators = users.filter((u) => u.id !== activeUser?.id);

  return (
    <PublicLayout footer="full">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rs-bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--rs-brand-primary)]">
              <Users className="h-3.5 w-3.5" /> Creators & Community
            </span>
            <h1 className="font-display mt-2 text-3xl font-bold text-[var(--rs-text-primary)] sm:text-4xl">
              Meet Our Food Creators
            </h1>
            <p className="mt-1 text-sm text-[var(--rs-text-secondary)]">
              Follow home cooks, pastry bakers, and culinary storytellers across every cuisine.
            </p>
          </div>
          <Link
            href="/recipes/create"
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--rs-brand-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--rs-brand-primary-hover)]"
          >
            <ChefHat className="h-4 w-4" />
            Share a Recipe
          </Link>
        </div>

        {/* Creators Directory */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {creators.map((creator) => {
            const isFollowing = activeUser?.followingIds?.includes(creator.id);
            const creatorRecipeCount = recipes.filter(
              (r) => r.authorId === creator.id && r.status?.toUpperCase() === "PUBLISHED"
            ).length;
            return (
              <div
                key={creator.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openProfile(creator.handle)}
                      className="flex items-center gap-3 text-left"
                    >
                      {creator.avatarUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={creator.avatarUrl}
                          alt={creator.displayName}
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--rs-brand-primary)]/15 text-base font-bold text-[var(--rs-brand-primary)]">
                          {(creator.displayName || "C").slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <div>
                        <p className="font-semibold text-[var(--rs-text-primary)] hover:text-[var(--rs-brand-primary)]">
                          {creator.displayName}
                        </p>
                        <p className="text-xs text-[var(--rs-text-muted)]">@{creator.handle}</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFollowCreator(creator.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isFollowing
                          ? "border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-subtle)] text-[var(--rs-text-primary)]"
                          : "bg-[var(--rs-brand-primary)] text-white hover:bg-[var(--rs-brand-primary-hover)]"
                      }`}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </button>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[var(--rs-text-secondary)]">
                    {creator.bio || "Home cook sharing everyday tested favorites."}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--rs-border-subtle)] pt-3 text-xs text-[var(--rs-text-muted)]">
                  <span>{creatorRecipeCount} recipes</span>
                  <Link
                    href={`/u/${encodeURIComponent(creator.handle)}`}
                    className="font-semibold text-[var(--rs-brand-primary)] hover:underline"
                  >
                    View profile
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Community Guidelines, Support & Legal Sections */}
        <div className="mt-14 grid gap-4 md:grid-cols-2">
          {COMMUNITY_SECTIONS.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-5"
            >
              <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--rs-text-primary)]">
                {section.id === "guidelines" || section.id === "food-safety" ? (
                  <ShieldCheck className="h-4 w-4 text-[var(--rs-brand-secondary)]" />
                ) : section.id === "challenges" ? (
                  <Award className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                ) : section.id === "help" || section.id === "faqs" ? (
                  <HelpCircle className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                ) : section.id === "contact" ? (
                  <Mail className="h-4 w-4 text-[var(--rs-brand-primary)]" />
                ) : (
                  <BookOpen className="h-4 w-4 text-[var(--rs-brand-secondary)]" />
                )}
                {section.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--rs-text-secondary)]">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
