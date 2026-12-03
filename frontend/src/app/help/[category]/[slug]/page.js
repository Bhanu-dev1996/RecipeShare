"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ChevronRight, ThumbsDown, ThumbsUp } from "lucide-react";
import PublicLayout from "@/layouts/PublicLayout";
import { HELP_ARTICLES, HELP_CATEGORIES } from "@/features/legal/legalData";

export default function HelpArticlePage() {
  const params = useParams();
  const categorySlug = String(params?.category || "");
  const articleSlug = String(params?.slug || "");
  const [feedback, setFeedback] = useState(null); // "yes" | "no" | null

  const article = HELP_ARTICLES.find(
    (a) => a.category === categorySlug && a.slug === articleSlug
  );
  const category = HELP_CATEGORIES.find((c) => c.slug === categorySlug);
  const related = HELP_ARTICLES.filter(
    (a) => a.slug !== articleSlug && (a.category === categorySlug || HELP_ARTICLES.length > 2)
  ).slice(0, 3);

  if (!article) {
    return (
      <PublicLayout footer="full">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="font-display text-2xl font-bold text-[#252525]">
            Help article not found
          </h1>
          <p className="mt-2 text-sm text-[#4A4A48]">
            This guide may have moved. Search our Help Center or contact support.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/help"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Help Center
            </Link>
            <Link
              href="/support"
              className="inline-flex h-10 items-center rounded-lg border border-[#D4CBC0] bg-white px-4 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout footer="full">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#6E6C66]">
          <Link href="/" className="hover:text-[#B84420] hover:underline">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link href="/help" className="hover:text-[#B84420] hover:underline">
            Help Center
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{category?.title || categorySlug}</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-semibold text-[#252525]">{article.title}</span>
        </nav>

        <article className="mt-6 rounded-2xl border border-[#EAE4DA] bg-white p-6 shadow-xs sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="rounded-full bg-[#FCEBE5] px-3 py-1 font-semibold text-[#B84420]">
              {category?.title || categorySlug}
            </span>
            <span className="text-[#6E6C66]">Updated {article.updatedAt}</span>
          </div>

          <h1 className="font-display mt-4 text-2xl font-bold text-[#252525] sm:text-3xl">
            {article.title}
          </h1>
          <p className="mt-2 text-sm text-[#4A4A48]">{article.summary}</p>

          <div className="mt-7 space-y-6 border-t border-[#EAE4DA] pt-6">
            {article.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-lg font-bold text-[#252525]">
                  {section.heading}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4A4A48]">{section.body}</p>
              </section>
            ))}
          </div>

          {/* Feedback Control */}
          <div className="mt-8 rounded-xl border border-[#EAE4DA] bg-[#FFFDF9] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[#252525]">Was this article helpful?</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFeedback("yes")}
                  aria-pressed={feedback === "yes"}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                    feedback === "yes"
                      ? "border-[#58734B] bg-[#EEF4EC] text-[#3F5C33]"
                      : "border-[#D4CBC0] bg-white text-[#252525] hover:bg-[#F5F1EA]"
                  }`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setFeedback("no")}
                  aria-pressed={feedback === "no"}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                    feedback === "no"
                      ? "border-[#B84420] bg-[#FCEBE5] text-[#B84420]"
                      : "border-[#D4CBC0] bg-white text-[#252525] hover:bg-[#F5F1EA]"
                  }`}
                >
                  <ThumbsDown className="h-3.5 w-3.5" />
                  No
                </button>
              </div>
            </div>

            {feedback === "yes" && (
              <p className="mt-2 text-xs text-[#3F5C33]">
                Thanks for letting us know!
              </p>
            )}
            {feedback === "no" && (
              <p className="mt-2 text-xs text-[#4A4A48]">
                Sorry this didn&apos;t solve it.{" "}
                <Link href="/support" className="font-semibold text-[#B84420] underline">
                  Contact RecipeShare support
                </Link>{" "}
                and we&apos;ll help directly.
              </p>
            )}
          </div>
        </article>

        {/* Related Articles */}
        <section className="mt-10">
          <h2 className="font-display text-lg font-bold text-[#252525]">Related articles</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/help/${item.category}/${item.slug}`}
                className="rounded-xl border border-[#EAE4DA] bg-white p-4 hover:border-[#D65B36]/50"
              >
                <p className="text-sm font-bold text-[#252525] hover:text-[#B84420]">
                  {item.title}
                </p>
                <p className="mt-1 text-xs text-[#4A4A48]">{item.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
