"use client";

import Link from "next/link";
import { ChevronRight, FileText, HelpCircle, Mail } from "lucide-react";
import PublicLayout from "@/layouts/PublicLayout";

export default function LegalDocumentLayout({ doc, children = null, actions = null }) {
  return (
    <PublicLayout footer="full">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#6E6C66]">
          <Link href="/" className="hover:text-[#B84420] hover:underline">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{doc.categoryLabel}</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-semibold text-[#252525]">{doc.title}</span>
        </nav>

        {/* Page Header */}
        <header className="mt-4 border-b border-[#EAE4DA] pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FCEBE5] px-3 py-1 font-semibold text-[#B84420]">
              <FileText className="h-3.5 w-3.5" />
              Effective: {doc.effectiveDate}
            </span>
            <span className="rounded-full border border-[#EAE4DA] bg-white px-3 py-1 font-medium text-[#4A4A48]">
              Version {doc.version}
            </span>
          </div>

          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#252525] sm:text-4xl">
            {doc.title}
          </h1>
          <p className="mt-2 max-w-3xl text-base text-[#4A4A48]">{doc.summary}</p>

          {doc.statusNote && (
            <div className="mt-4 rounded-xl border border-[#EAE4DA] bg-white px-4 py-3 text-xs leading-relaxed text-[#4A4A48]">
              <span className="font-semibold text-[#252525]">Status note: </span>
              {doc.statusNote}
            </div>
          )}
        </header>

        {/* Mobile Table of Contents */}
        {doc.sections.length > 1 && (
          <nav
            aria-label="Table of contents"
            className="mt-6 rounded-xl border border-[#EAE4DA] bg-white p-4 lg:hidden"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[#6E6C66]">
              On this page
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {doc.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="inline-block rounded-lg bg-[#F5F1EA] px-3 py-1.5 text-xs font-medium text-[#252525] hover:bg-[#FCEBE5] hover:text-[#B84420]"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Main Content + Sticky Desktop TOC */}
        <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block">
            <nav
              aria-label="Table of contents"
              className="sticky top-24 rounded-2xl border border-[#EAE4DA] bg-white p-4"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-[#6E6C66]">
                Contents
              </p>
              <ul className="mt-3 space-y-1.5">
                {doc.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="block rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#4A4A48] transition-colors hover:bg-[#FCEBE5]/60 hover:text-[#B84420]"
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-5 border-t border-[#EAE4DA] pt-4 space-y-2 text-xs">
                <Link
                  href="/help"
                  className="flex items-center gap-1.5 font-semibold text-[#252525] hover:text-[#B84420]"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-[#D65B36]" />
                  Help Center
                </Link>
                <Link
                  href="/support"
                  className="flex items-center gap-1.5 font-semibold text-[#B84420] hover:underline"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Contact Support
                </Link>
              </div>
            </nav>
          </aside>

          <div className="min-w-0 space-y-8">
            {doc.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 rounded-2xl border border-[#EAE4DA] bg-white p-6 shadow-xs sm:p-7"
              >
                <h2 className="font-display text-xl font-bold text-[#252525] sm:text-2xl">
                  {section.title}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#4A4A48]">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}

            {children}
            {actions}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
