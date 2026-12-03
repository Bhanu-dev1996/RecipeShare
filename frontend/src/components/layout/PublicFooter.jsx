"use client";

import Link from "next/link";
import { useState } from "react";
import { ChefHat } from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";

export default function PublicFooter() {
  const { pushToast } = useAppStore();
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    pushToast("Subscribed to RecipeShare kitchen updates!");
    setEmail("");
  };

  return (
    <footer
      className="no-print mt-16 text-[#E7E5DF]"
      style={{ backgroundColor: "var(--rs-footer-bg)" }}
    >
      {/* Newsletter Top Bar */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              A little inspiration for your kitchen.
            </h2>
            <p className="mt-1 text-sm text-white/75">
              Discover new recipes, cooking tips and community favorites.
            </p>
          </div>
          <form onSubmit={handleSubscribe} className="flex w-full max-w-md gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
              className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/60 focus:border-[var(--rs-brand-primary)] focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-[var(--rs-brand-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--rs-brand-primary-hover)]"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Five-Column Main Footer */}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-5 lg:px-8">
        <div className="sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--rs-brand-primary)] text-white">
              <ChefHat className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-bold text-white">RecipeShare</span>
          </div>
          <p className="mt-3 text-xs font-semibold tracking-wide text-amber-200/90">
            Discover. Cook. Share. Connect.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-white/70">
            Bringing food lovers together, one recipe at a time.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Discover</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/75">
            <li>
              <Link href="/explore" className="hover:text-white">
                All Recipes
              </Link>
            </li>
            <li>
              <Link href="/explore?sort=trending" className="hover:text-white">
                Trending Recipes
              </Link>
            </li>
            <li>
              <Link href="/explore?sort=latest" className="hover:text-white">
                Latest Recipes
              </Link>
            </li>
            <li>
              <Link href="/cuisines" className="hover:text-white">
                Cuisines
              </Link>
            </li>
            <li>
              <Link href="/explore" className="hover:text-white">
                Categories
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Community</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/75">
            <li>
              <Link href="/community" className="hover:text-white">
                Food Creators
              </Link>
            </li>
            <li>
              <Link href="/recipes/create" className="hover:text-white">
                Share a Recipe
              </Link>
            </li>
            <li>
              <Link href="/community-guidelines" className="hover:text-white">
                Community Guidelines
              </Link>
            </li>
            <li>
              <Link href="/community#challenges" className="hover:text-white">
                Cooking Challenges
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Company</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/75">
            <li>
              <Link href="/community#about" className="hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/community#story" className="hover:text-white">
                Our Story
              </Link>
            </li>
            <li>
              <Link href="/support" className="hover:text-white">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/explore?sort=newest" className="hover:text-white">
                Blog
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Support</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/75">
            <li>
              <Link href="/help" className="hover:text-white">
                Help Center
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-white">
                FAQs
              </Link>
            </li>
            <li>
              <Link href="/support?category=report" className="hover:text-white">
                Report Content
              </Link>
            </li>
            <li>
              <Link href="/support?category=feedback" className="hover:text-white">
                Feedback
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Legal Information Bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 RecipeShare. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms of Service
            </Link>
            <Link href="/cookies" className="hover:text-white">
              Cookie Policy
            </Link>
            <Link href="/copyright" className="hover:text-white">
              Copyright Policy
            </Link>
            <Link href="/disclaimer" className="hover:text-white">
              Food Safety Disclaimer
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("rs:open-cookie-settings"))}
              className="text-left underline-offset-2 hover:text-white hover:underline"
            >
              Cookie Settings
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
