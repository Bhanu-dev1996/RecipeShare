"use client";

import Link from "next/link";
import { Download, LockKeyhole, Search, Trash2 } from "lucide-react";
import LegalDocumentLayout from "@/features/legal/components/LegalDocumentLayout";
import { LEGAL_DOCS } from "@/features/legal/legalData";

export default function PrivacyPage() {
  const doc = LEGAL_DOCS.privacy;

  return (
    <LegalDocumentLayout
      doc={doc}
      actions={
        <section className="rounded-2xl border border-[#EAE4DA] bg-white p-6 shadow-xs">
          <h2 className="font-display text-xl font-bold text-[#252525]">
            Exercise your privacy rights
          </h2>
          <p className="mt-1.5 text-sm text-[#4A4A48]">
            Submit an access, export, correction, consent withdrawal, or account deletion request and track it with your ticket reference code.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/support?category=privacy"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
            >
              <LockKeyhole className="h-3.5 w-3.5" />
              Submit Privacy Request
            </Link>
            <Link
              href="/support#track-ticket"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D4CBC0] bg-white px-4 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
            >
              <Search className="h-3.5 w-3.5" />
              Track Existing Request
            </Link>
            <Link
              href="/settings"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D4CBC0] bg-white px-4 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
            >
              <Download className="h-3.5 w-3.5" />
              Account Settings &amp; Export
            </Link>
            <Link
              href="/support?category=account"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D4CBC0] bg-white px-4 text-xs font-semibold text-[#C81E3A] hover:bg-[#FDF2F4]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Request Account Deletion
            </Link>
          </div>
        </section>
      }
    />
  );
}
