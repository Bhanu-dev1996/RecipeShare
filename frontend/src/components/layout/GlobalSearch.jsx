"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

export default function GlobalSearch({ variant = "bar" }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  if (variant === "icon") {
    return (
      <Link
        href="/search"
        aria-label="Global recipe search"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] text-[var(--rs-text-secondary)] transition-colors hover:bg-[var(--rs-bg-subtle)] hover:text-[var(--rs-text-primary)]"
      >
        <Search className="h-4 w-4" />
      </Link>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const trimmed = query.trim();
        router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
      }}
      className="flex h-10 w-full max-w-xs items-center gap-2 rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-subtle)]/75 px-3 transition-colors focus-within:border-[var(--rs-brand-primary)] focus-within:bg-[var(--rs-bg-surface)]"
    >
      <Search className="h-4 w-4 shrink-0 text-[var(--rs-text-muted)]" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search recipes, chefs..."
        aria-label="Global search"
        className="min-w-0 flex-1 bg-transparent text-sm text-[var(--rs-text-primary)] placeholder:text-[var(--rs-text-muted)] focus:outline-none"
      />
    </form>
  );
}
