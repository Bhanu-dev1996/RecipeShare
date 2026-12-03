"use client";

import Link from "next/link";
import { Flag, ShieldCheck } from "lucide-react";
import LegalDocumentLayout from "@/features/legal/components/LegalDocumentLayout";
import { LEGAL_DOCS } from "@/features/legal/legalData";

export default function CommunityGuidelinesPage() {
  const doc = LEGAL_DOCS["community-guidelines"];

  return (
    <LegalDocumentLayout
      doc={doc}
      actions={
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAE4DA] bg-[#FFFDF9] p-6">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-[#252525]">
              <ShieldCheck className="h-4 w-4 text-[#58734B]" />
              Spot a violation or need to appeal a moderation decision?
            </p>
            <p className="mt-1 text-xs text-[#4A4A48]">
              Use the Report action directly on any recipe or comment, or submit a confidential ticket to our moderation team.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/support?category=report"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
            >
              <Flag className="h-3.5 w-3.5" />
              Report Content or Appeal
            </Link>
            <Link
              href="/community"
              className="inline-flex h-10 items-center rounded-lg border border-[#D4CBC0] bg-white px-4 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
            >
              Explore Community
            </Link>
          </div>
        </section>
      }
    />
  );
}
