import { ChefHat, Compass, Share2 } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Discover recipes",
    description:
      "Search by ingredient, cuisine, meal course, or cooking time to find dishes that fit your kitchen.",
    icon: Compass,
  },
  {
    step: "02",
    title: "Cook with confidence",
    description:
      "Scale servings cleanly, convert between Metric and US measurements, and follow step timers hands-free.",
    icon: ChefHat,
  },
  {
    step: "03",
    title: "Share your creations",
    description:
      "Publish tested recipes with photos, save personal favorites, and connect with home cooks worldwide.",
    icon: Share2,
  },
];

export default function HowItWorks() {
  return (
    <section
      data-section="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
    >
      <div className="max-w-2xl">
        <h2
          id="how-it-works-heading"
          className="font-display text-2xl font-bold text-[#252525] sm:text-3xl"
        >
          How RecipeShare works
        </h2>
        <p className="mt-1 text-sm text-[#4A4A48]">
          Built to make home cooking calmer, clearer, and more connected.
        </p>
      </div>

      <div className="mt-7 grid gap-5 md:grid-cols-3">
        {STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              data-reveal-step
              className="rounded-2xl border border-[#E5E2DD] bg-white p-6 shadow-2xs transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FCEBE5] text-[#B84420]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-bold text-[#6E6C66]">{item.step}</span>
              </div>
              <h3 className="font-display mt-4 text-lg font-bold text-[#252525]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4A4A48]">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
