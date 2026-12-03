"use client";

import Link from "next/link";
import { AlertTriangle, Flag } from "lucide-react";
import LegalDocumentLayout from "@/features/legal/components/LegalDocumentLayout";
import { LEGAL_DOCS } from "@/features/legal/legalData";

export default function DisclaimerPage() {
  const doc = LEGAL_DOCS.disclaimer;

  return (
    <LegalDocumentLayout
      doc={doc}
      actions={
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAE4DA] bg-[#FFFDF9] p-6">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-[#252525]">
              <AlertTriangle className="h-4 w-4 text-[#B45309]" />
              Notice unsafe cooking instructions or mislabeled allergens?
            </p>
            <p className="mt-1 text-xs text-[#4A4A48]">
              Help keep the RecipeShare kitchen safe by flagging dangerous or misleading recipes for moderator review.
            </p>
          </div>
          <Link
            href="/support?category=report"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
          >
            <Flag className="h-3.5 w-3.5" />
            Report Unsafe Recipe
          </Link>
        </section>
      }
    />
  );
}
