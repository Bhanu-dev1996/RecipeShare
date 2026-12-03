"use client";

import Link from "next/link";

export default function CompactFooter({ align = "center", legalOnly = false }) {
  const links = legalOnly
    ? [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Terms of Service", href: "/terms" },
        { label: "Help & Support", href: "/help" },
      ]
    : [
        { label: "About", href: "/community#about" },
        { label: "Help", href: "/help" },
        { label: "Community Guidelines", href: "/community-guidelines" },
        { label: "Privacy", href: "/privacy" },
        { label: "Terms", href: "/terms" },
        { label: "Cookies", href: "/cookies" },
        { label: "Contact", href: "/support" },
      ];

  return (
    <footer
      className={`no-print text-xs text-[var(--rs-text-muted)] ${
        legalOnly ? "py-2.5" : "py-4"
      } ${
        align === "left" ? "text-left" : "mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8"
      }`}
    >
      <div
        className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${
          align === "left" ? "justify-start" : "justify-center"
        }`}
      >
        {links.map((item, idx) => (
          <span key={item.label} className="inline-flex items-center gap-2">
            {idx > 0 && <span aria-hidden="true">·</span>}
            <Link href={item.href} className="hover:text-[var(--rs-brand-primary)] hover:underline">
              {item.label}
            </Link>
          </span>
        ))}
      </div>
      <p className="mt-1.5">© 2026 RecipeShare</p>
    </footer>
  );
}
