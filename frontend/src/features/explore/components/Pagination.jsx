"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, total, pageSize, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    pages.push(i);
  }

  return (
    <nav
      aria-label="Recipe results pagination"
      className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#EAE4DA] pt-6"
    >
      <p className="text-xs font-medium text-[#6E6C66]">
        Page <span className="font-bold text-[#252525]">{page}</span> of{" "}
        <span className="font-bold text-[#252525]">{totalPages}</span>
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-lg border border-[#D4CBC0] bg-white px-3 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {pages.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onPageChange(num)}
            aria-current={num === page ? "page" : undefined}
            className={`inline-flex h-11 min-w-[44px] items-center justify-center rounded-lg px-3 text-xs font-semibold tabular-nums transition-colors ${
              num === page
                ? "bg-[#B84420] text-white"
                : "border border-[#D4CBC0] bg-white text-[#252525] hover:bg-[#F5F1EA]"
            }`}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-lg border border-[#D4CBC0] bg-white px-3 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
