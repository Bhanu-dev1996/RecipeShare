"use client";

import AppLayout from "@/layouts/AppLayout";
import ComposerView from "@/components/views/ComposerView";

export default function CreateRecipePage() {
  return (
    <AppLayout footer="none">
      <ComposerView />
    </AppLayout>
  );
}
