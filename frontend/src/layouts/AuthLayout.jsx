"use client";

import Link from "next/link";
import { ChefHat } from "lucide-react";
import CompactFooter from "@/components/layout/CompactFooter";
import AuthBanner from "@/features/auth/components/AuthBanner";

export default function AuthLayout({
  children,
  variant = "centered", // "split" | "centered"
  bannerVariant = "login", // "login" | "register"
}) {
  if (variant === "split") {
    return (
      <div className="grid min-h-screen bg-[#FFFDF9] lg:h-screen lg:overflow-hidden lg:grid-cols-2">
        <div className="flex min-h-screen flex-col lg:h-screen lg:min-h-0 lg:overflow-hidden">
          <header className="shrink-0 border-b border-[#E5E2DD] bg-[#FFFDF9]">
            <div className="mx-auto flex h-[56px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[60px] lg:px-10">
              <Link href="/" className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D65B36] text-white">
                  <ChefHat className="h-4 w-4" />
                </span>
                <span className="font-display text-lg font-bold tracking-tight text-[#252525]">
                  RecipeShare
                </span>
              </Link>
            </div>
          </header>

          <main className="flex flex-1 items-center justify-center px-4 py-4 sm:px-8 lg:px-10 lg:py-3">
            {children}
          </main>

          <div className="shrink-0 border-t border-[#E5E2DD]">
            <CompactFooter legalOnly />
          </div>
        </div>

        <AuthBanner variant={bannerVariant} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFDF9]">
      <header className="border-b border-[#E5E2DD] bg-[#FFFDF9]">
        <div className="mx-auto flex h-[60px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[72px] lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#D65B36] text-white">
              <ChefHat className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-[#252525]">
              RecipeShare
            </span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        {children}
      </main>

      <div className="border-t border-[#E5E2DD]">
        <CompactFooter legalOnly />
      </div>
    </div>
  );
}
