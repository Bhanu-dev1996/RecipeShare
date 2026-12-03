"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const CUISINES = [
  {
    name: "Indian",
    region: "Spiced curries, dals & breads",
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Italian",
    region: "Handmade pasta & classics",
    image: "https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=300",
  },
  {
    name: "Chinese",
    region: "Wok dishes, noodles & dumplings",
    image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Japanese",
    region: "Ramen, donburi & broths",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Mexican",
    region: "Tacos, salsas & grains",
    image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?auto=format&fit=crop&w=300&q=80",
  },
  {
    name: "Mediterranean",
    region: "Olive oil, herbs & mezze",
    image: "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=300",
  },
  {
    name: "Thai",
    region: "Balanced curries & stir-fries",
    image: "https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg?auto=compress&cs=tinysrgb&w=300",
  },
  {
    name: "American",
    region: "Comfort bakes & grill favorites",
    image: "https://images.pexels.com/photos/230325/pexels-photo-230325.jpeg?auto=compress&cs=tinysrgb&w=300",
  },
];

export default function CuisineSection() {
  return (
    <section
      data-section="cuisines"
      aria-labelledby="cuisines-heading"
      className="relative overflow-hidden border-y border-[#EAE3D8] bg-[#FAF4EB]/65 py-12"
    >
      <div
        data-parallax-cuisines
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 right-12 h-44 w-44 rounded-full bg-[#58734B]/10 blur-2xl"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="cuisines-heading"
              className="font-display text-2xl font-bold text-[#252525] sm:text-3xl"
            >
              Explore by cuisine
            </h2>
            <p className="mt-1 text-sm text-[#4A4A48]">
              Travel across culinary traditions shared by home cooks worldwide.
            </p>
          </div>
          <Link
            href="/cuisines"
            className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-[#B84420] hover:underline"
          >
            View All <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {CUISINES.map((cuisine) => (
            <Link
              key={cuisine.name}
              data-reveal-cuisine
              href={`/explore?cuisine=${encodeURIComponent(cuisine.name)}`}
              className="group flex items-center gap-3.5 rounded-2xl border border-[#EAE3D8] bg-white p-3.5 shadow-[0_1px_4px_rgba(37,37,37,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#58734B] hover:shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cuisine.image}
                alt={cuisine.name}
                loading="lazy"
                className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-[#EAE3D8] transition-transform duration-200 group-hover:scale-105"
              />
              <div className="min-w-0">
                <p className="font-display text-base font-bold text-[#252525] group-hover:text-[#3F5C33]">
                  {cuisine.name}
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs text-[#6E6C66]">{cuisine.region}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
