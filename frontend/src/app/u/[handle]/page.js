"use client";

import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import PublicLayout from "@/layouts/PublicLayout";
import ProfileView from "@/components/views/ProfileView";

function UserProfileContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const handle = params?.handle ? decodeURIComponent(String(params.handle)) : "";
  const initialTab = searchParams.get("tab") === "drafts" ? "drafts" : "published";

  return <ProfileView handle={handle} initialTab={initialTab} />;
}

export default function UserProfilePage() {
  return (
    <PublicLayout footer="compact">
      <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-12 text-sm text-[var(--rs-text-muted)]">Loading profile...</div>}>
        <UserProfileContent />
      </Suspense>
    </PublicLayout>
  );
}
