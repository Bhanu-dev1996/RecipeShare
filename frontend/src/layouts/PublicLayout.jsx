"use client";

import { useAppStore } from "@/features/store/AppStoreContext";
import PublicHeader from "@/components/layout/PublicHeader";
import AuthenticatedHeader from "@/components/layout/AuthenticatedHeader";
import PublicFooter from "@/components/layout/PublicFooter";
import CompactFooter from "@/components/layout/CompactFooter";
import MobileNavigation from "@/components/layout/MobileNavigation";

export default function PublicLayout({
  children,
  footer = "full", // "full" | "compact" | "none"
  forcePublicHeader = false,
}) {
  const { isAuthenticated } = useAppStore();
  const useAuthHeader = !forcePublicHeader && isAuthenticated;

  return (
    <div className="flex min-h-screen flex-col">
      {useAuthHeader ? <AuthenticatedHeader /> : <PublicHeader />}
      <div className={`flex-1 ${useAuthHeader ? "pb-20 lg:pb-0" : ""}`}>{children}</div>
      {footer === "full" && <PublicFooter />}
      {footer === "compact" && <CompactFooter />}
      {useAuthHeader && <MobileNavigation />}
    </div>
  );
}
