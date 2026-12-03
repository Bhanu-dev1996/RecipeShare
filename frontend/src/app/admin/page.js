"use client";

import AdminLayout from "@/layouts/AdminLayout";
import ModerationView from "@/components/views/ModerationView";

export default function AdminPage() {
  return (
    <AdminLayout>
      <ModerationView />
    </AdminLayout>
  );
}
