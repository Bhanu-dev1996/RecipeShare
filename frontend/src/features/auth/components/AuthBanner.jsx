"use client";

import { Bookmark, Check, ChefHat, Globe2, Users } from "lucide-react";

const REGISTER_BENEFITS = [
  { icon: Globe2, text: "Discover tested global recipes" },
  { icon: ChefHat, text: "Share your kitchen creations" },
  { icon: Users, text: "Connect with home cooks" },
  { icon: Bookmark, text: "Save and organize favorites" },
];

export default function AuthBanner({ variant = "login" }) {
  const isRegister = variant === "register";
  const imageUrl = isRegister
    ? "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1400&q=85"
    : "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=85";

  return (
    <aside
      aria-label="Editorial showcase"
      className="relative hidden h-screen overflow-hidden bg-[#242720] lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-12"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt="Freshly prepared home-cooked dishes on a rustic table"
        className="absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(36,39,32,0.55) 0%, rgba(36,39,32,0.88) 100%)",
        }}
      />

      <div className="relative z-10 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
        <ChefHat className="h-3.5 w-3.5 text-[#F4B199]" />
        RecipeShare Kitchen Community
      </div>

      <div className="relative z-10 max-w-md text-white">
        <h2 className="font-display text-4xl leading-tight font-bold tracking-tight text-white">
          {isRegister ? "Every recipe has a story." : "Good food. Great connections."}
        </h2>
        <p className="mt-4 text-base leading-relaxed text-white/85">
          {isRegister
            ? "Publish structured recipes, gather cooking notes from home chefs, and build your personal digital cookbook."
            : "Pick up right where you left off — explore trending dishes, check saved collections, and cook step by step."}
        </p>

        {isRegister ? (
          <ul className="mt-7 space-y-3">
            {REGISTER_BENEFITS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-white/90">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#58734B] text-white">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-7 flex items-center gap-3 text-sm text-white/85">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#58734B] text-white">
              <Check className="h-4 w-4" />
            </span>
            <span>Synced favorites, cookbooks, and step timers across every kitchen session.</span>
          </div>
        )}
      </div>
    </aside>
  );
}
