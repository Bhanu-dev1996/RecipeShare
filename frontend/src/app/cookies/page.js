"use client";

import LegalDocumentLayout from "@/features/legal/components/LegalDocumentLayout";
import { CookiePreferencesPanel } from "@/features/legal/components/CookieConsentBanner";
import { COOKIE_STORAGE_INVENTORY, LEGAL_DOCS } from "@/features/legal/legalData";

export default function CookiesPage() {
  const doc = LEGAL_DOCS.cookies;

  return (
    <LegalDocumentLayout doc={doc}>
      <section className="rounded-2xl border border-[#EAE4DA] bg-white p-6 shadow-xs">
        <h2 className="font-display text-xl font-bold text-[#252525]">
          Browser Storage &amp; Cookie Inventory
        </h2>
        <p className="mt-1 text-xs text-[#4A4A48]">
          Exact storage keys currently used by RecipeShare in your browser.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAE4DA] text-[#6E6C66]">
                <th className="py-2.5 pr-4 font-semibold">Key</th>
                <th className="py-2.5 pr-4 font-semibold">Storage / Provider</th>
                <th className="py-2.5 pr-4 font-semibold">Category</th>
                <th className="py-2.5 pr-4 font-semibold">Purpose</th>
                <th className="py-2.5 font-semibold">Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE4DA] text-[#4A4A48]">
              {COOKIE_STORAGE_INVENTORY.map((item) => (
                <tr key={item.name}>
                  <td className="py-3 pr-4 font-mono text-[11px] font-semibold text-[#252525]">
                    {item.name}
                  </td>
                  <td className="py-3 pr-4">
                    <div>{item.storage}</div>
                    <div className="text-[11px] text-[#6E6C66]">{item.provider}</div>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.category.startsWith("Essential")
                          ? "bg-[#EEF4EC] text-[#3F5C33]"
                          : "bg-[#FCEBE5] text-[#B84420]"
                      }`}
                    >
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3 pr-4 leading-relaxed">{item.purpose}</td>
                  <td className="py-3">{item.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <CookiePreferencesPanel />
    </LegalDocumentLayout>
  );
}
