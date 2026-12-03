"use client";

import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import LegalDocumentLayout from "@/features/legal/components/LegalDocumentLayout";
import { LEGAL_DOCS } from "@/features/legal/legalData";

export default function TermsPage() {
  const doc = LEGAL_DOCS.terms;

  return (
    <LegalDocumentLayout
      doc={doc}
      actions={
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAE4DA] bg-[#FFFDF9] p-6">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-[#252525]">
              <ShieldCheck className="h-4 w-4 text-[#58734B]" />
              Questions about these Terms?
            </p>
            <p className="mt-1 text-xs text-[#4A4A48]">
              Also review our{" "}
              <Link href="/privacy" className="font-semibold text-[#B84420] hover:underline">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link
                href="/community-guidelines"
                className="font-semibold text-[#B84420] hover:underline"
              >
                Community Guidelines
              </Link>
              .
            </p>
          </div>
          <Link
            href="/support?category=other"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#B84420] px-4 text-xs font-semibold text-white hover:bg-[#9E3818]"
          >
            <Mail className="h-3.5 w-3.5" />
            Contact Support
          </Link>
        </div>
      }
    />
  );
}
