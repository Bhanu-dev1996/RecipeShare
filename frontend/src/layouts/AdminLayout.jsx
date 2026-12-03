"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import AdminHeader from "@/components/layout/AdminHeader";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { sanitizeReturnUrl } from "@/features/auth/schemas/authSchema";

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, authResolved } = useAuth();
  const safeReturnTo = sanitizeReturnUrl(pathname === "/" ? "/admin" : pathname, "/admin");

  useEffect(() => {
    if (authResolved && !isAuthenticated) {
      router.replace(`/login?returnTo=${encodeURIComponent(safeReturnTo)}`);
    }
  }, [authResolved, isAuthenticated, router, safeReturnTo]);

  if (!authResolved || !isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFFDF9] px-4 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#B84420]" />
        <p className="mt-3 text-sm font-medium text-[#4A4A48]">
          {!authResolved ? "Verifying moderator session..." : "Sign in required — redirecting..."}
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <AdminHeader />
      <div className="flex-1">{children}</div>
    </div>
  );
}
