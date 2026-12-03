"use client";

import Link from "next/link";
import { Copyright, FileWarning } from "lucide-react";
import LegalDocumentLayout from "@/features/legal/components/LegalDocumentLayout";
import { LEGAL_DOCS } from "@/features/legal/legalData";

export default function CopyrightPage() {
  const doc = LEGAL_DOCS.copyright;

  return (
    <LegalDocumentLayout
      doc={doc}
      actions={
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAE4DA] bg-[#FFFDF9] p-6">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-[#252525]">
              <Copyright className="h-4 w-4 text-[#D65B36]" />
              Confidential Copyright Complaint &amp; Counter-Notice
            </p>
            <p className="mt-1 text-xs text-[#4A4A48]">
              Claimant contact information and evidence are restricted to authorized reviewers and never exposed publicly.
            </p>
          </div>
          <Link
            href="/support?category=copyright"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
          >
            <FileWarning className="h-3.5 w-3.5" />
            Submit Rights Complaint
          </Link>
        </section>
      }
    />
  );
}
