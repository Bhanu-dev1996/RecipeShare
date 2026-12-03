"use client";

export default function FloatingIngredients() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block"
    >
      {/* Top-right Herb Sprig Accent */}
      <div
        data-float-ingredient
        className="absolute -top-3 right-6 z-10 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E2DD] bg-white/95 shadow-md"
      >
        <svg viewBox="0 0 36 36" className="h-7 w-7" fill="none">
          <path
            d="M10 26C10 16 17 9 27 9C27 19 20 26 10 26Z"
            fill="#58734B"
            fillOpacity="0.9"
          />
          <path d="M9 27L22 14" stroke="#FFFDF9" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>

      {/* Mid-left Cherry Tomato Accent */}
      <div
        data-float-ingredient
        className="absolute top-1/2 -left-4 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-2xl border border-[#E5E2DD] bg-white/95 shadow-md"
      >
        <svg viewBox="0 0 36 36" className="h-7 w-7" fill="none">
          <circle cx="18" cy="19" r="9.5" fill="#D65B36" />
          <path
            d="M18 9.5C16.5 7 14 7 13 8.5M18 9.5C19.5 7 22 7 23 8.5M18 9.5V6.5"
            stroke="#58734B"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Bottom-left Citrus Slice Accent */}
      <div
        data-float-ingredient
        className="absolute bottom-6 left-10 z-10 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E5E2DD] bg-white/95 shadow-md"
      >
        <svg viewBox="0 0 36 36" className="h-7 w-7" fill="none">
          <circle cx="18" cy="18" r="10" fill="#F59E0B" />
          <circle cx="18" cy="18" r="7.5" fill="#FEF3C7" />
          <path
            d="M18 10.5V25.5M10.5 18H25.5M12.8 12.8L23.2 23.2M23.2 12.8L12.8 23.2"
            stroke="#F59E0B"
            strokeWidth="1.4"
          />
        </svg>
      </div>
    </div>
  );
}
