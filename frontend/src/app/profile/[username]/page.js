"use client";

import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import PublicLayout from "@/layouts/PublicLayout";
import ProfileView from "@/components/views/ProfileView";

function ProfileContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const username = params?.username ? decodeURIComponent(String(params.username)) : "";
  const initialTab = searchParams.get("tab") === "drafts" ? "drafts" : "published";

  return <ProfileView handle={username} initialTab={initialTab} />;
}

export default function ProfileUsernamePage() {
  return (
    <PublicLayout footer="compact">
      <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-12 text-sm text-[#6E6C66]">Loading creator profile...</div>}>
        <ProfileContent />
      </Suspense>
    </PublicLayout>
  );
}
