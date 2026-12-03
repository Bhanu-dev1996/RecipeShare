"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Link2,
  Search,
  X,
} from "lucide-react";
import PublicLayout from "@/layouts/PublicLayout";
import { FAQ_CATEGORIES, FAQ_ITEMS } from "@/features/legal/legalData";

export default function FaqPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openIds, setOpenIds] = useState(() => new Set(["is-recipeshare-free"]));
  const [copiedId, setCopiedId] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace(/^#/, "");
    if (hash && FAQ_ITEMS.some((item) => item.id === hash)) {
      setOpenIds((prev) => new Set([...prev, hash]));
    }
  }, []);

  const filteredFaqs = useMemo(() => {
    const term = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) return false;
      if (!term) return true;
      return (
        item.question.toLowerCase().includes(term) ||
        item.answer.toLowerCase().includes(term)
      );
    });
  }, [query, selectedCategory]);

  const toggleItem = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const copyAnchorLink = async (id) => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/faq#${id}`;
    await navigator.clipboard?.writeText(url).catch(() => null);
    setCopiedId(id);
    setTimeout(() => setCopiedId(""), 2000);
  };

  return (
    <PublicLayout footer="full">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#6E6C66]">
          <Link href="/" className="hover:text-[#B84420] hover:underline">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link href="/help" className="hover:text-[#B84420] hover:underline">
            Help Center
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-semibold text-[#252525]">Frequently Asked Questions</span>
        </nav>

        <header className="mt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCEBE5] px-3 py-1 text-xs font-semibold text-[#B84420]">
            <HelpCircle className="h-3.5 w-3.5" /> FAQs
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#252525] sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 text-sm text-[#4A4A48]">
            Quick answers about accounts, publishing recipes, privacy controls, and community reporting.
          </p>
        </header>

        {/* Search & Category Filter */}
        <div className="mt-6 space-y-4">
          <div className="relative">
            <label htmlFor="faq-search" className="sr-only">
              Search frequently asked questions
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[#6E6C66]"
              aria-hidden="true"
            />
            <input
              id="faq-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter questions..."
              className="h-12 w-full rounded-xl border border-[#D4CBC0] bg-white pr-10 pl-11 text-sm text-[#252525] placeholder:text-[#8E8B84] focus:border-[#D65B36] focus:outline-none focus:ring-2 focus:ring-[#D65B36]/20"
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

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
            {FAQ_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#B84420] text-white"
                      : "border border-[#D4CBC0] bg-white text-[#4A4A48] hover:bg-[#F5F1EA]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Accessible Accordion List */}
        {filteredFaqs.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[#D4CBC0] bg-white p-8 text-center">
            <p className="text-sm font-semibold text-[#252525]">
              No matching questions found.
            </p>
            <p className="mt-1 text-xs text-[#4A4A48]">
              Clear your filters or ask our support team directly.
            </p>
            <div className="mt-4 flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("All");
                }}
                className="h-10 rounded-lg border border-[#D4CBC0] bg-white px-4 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
              >
                Reset filters
              </button>
              <Link
                href="/support"
                className="inline-flex h-10 items-center rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
              >
                Contact Support
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {filteredFaqs.map((item) => {
              const isOpen = openIds.has(item.id);
              const panelId = `faq-panel-${item.id}`;
              return (
                <div
                  key={item.id}
                  id={item.id}
                  className="scroll-mt-24 rounded-2xl border border-[#EAE4DA] bg-white shadow-xs"
                >
                  <h2>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[#252525] hover:text-[#B84420] sm:px-6 sm:text-base"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#6E6C66] transition-transform ${
                          isOpen ? "rotate-180 text-[#B84420]" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h2>

                  {isOpen && (
                    <div
                      id={panelId}
                      className="border-t border-[#EAE4DA] px-5 py-4 text-sm leading-relaxed text-[#4A4A48] sm:px-6"
                    >
                      <p>{item.answer}</p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        {item.helpHref && (
                          <Link
                            href={item.helpHref}
                            className="font-semibold text-[#B84420] hover:underline"
                          >
                            Read related guide →
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => copyAnchorLink(item.id)}
                          className="inline-flex items-center gap-1 text-[#6E6C66] hover:text-[#252525]"
                        >
                          <Link2 className="h-3.5 w-3.5" />
                          {copiedId === item.id ? "Link copied" : "Copy question link"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAE4DA] bg-white p-6">
          <div>
            <p className="text-sm font-bold text-[#252525]">Didn&apos;t see your question?</p>
            <p className="mt-0.5 text-xs text-[#4A4A48]">
              Send us a message and reference your topic in seconds.
            </p>
          </div>
          <Link
            href="/support"
            className="inline-flex h-10 items-center rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
