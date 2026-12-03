"use client";

import Link from "next/link";

const CATEGORY_CARDS = [
  {
    name: "Breakfast",
    href: "/explore?category=breakfast",
    subtitle: "Morning plates",
    image: "https://images.pexels.com/photos/704569/pexels-photo-704569.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    name: "Lunch",
    href: "/explore?category=lunch",
    subtitle: "Midday bowls",
    image: "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    name: "Dinner",
    href: "/explore?category=dinner",
    subtitle: "Evening mains",
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Desserts",
    href: "/explore?category=desserts",
    subtitle: "Baked sweets",
    image: "https://images.pexels.com/photos/230325/pexels-photo-230325.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
  {
    name: "Snacks",
    href: "/explore?category=snacks-drinks",
    subtitle: "Quick bites",
    image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=600&q=80",
  },
  {
    name: "Quick Meals",
    href: "/explore?collection=quick-easy",
    subtitle: "30 mins or less",
    image: "https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg?auto=compress&cs=tinysrgb&w=600",
  },
];

export default function CategoryStrip() {
  return (
    <section
      aria-labelledby="categories-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="categories-heading" className="font-display text-2xl font-bold text-[#252525] sm:text-3xl">
            Popular categories
          </h2>
          <p className="mt-1 text-sm text-[#4A4A48]">
            Jump straight to the meal you are planning today.
          </p>
        </div>
        <Link
          href="/explore"
          className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#B84420] hover:underline"
        >
          Explore all recipes →
        </Link>
      </div>

      <div className="mt-6 flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 lg:grid-cols-6">
        {CATEGORY_CARDS.map((cat) => (
          <Link
            key={cat.name}
            href={cat.href}
            className="group relative aspect-[4/3] w-[165px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#EAE3D8] bg-[#F5F1EA] shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md sm:w-auto sm:shrink"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cat.image}
              alt={cat.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.06]"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: "linear-gradient(180deg, rgba(18,17,16,0.05) 30%, rgba(18,17,16,0.8) 100%)",
              }}
            />
            <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
              <p className="font-display text-base leading-tight font-bold">{cat.name}</p>
              <p className="mt-0.5 text-[11px] text-white/80">{cat.subtitle}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
