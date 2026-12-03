"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Heart, MessageSquare, UserPlus } from "lucide-react";
import AppLayout from "@/layouts/AppLayout";

const INITIAL_NOTIFICATIONS = [
  {
    id: "n-1",
    icon: Heart,
    title: "New recipe appreciation",
    body: "Priya Nair liked your Charred Harissa Chickpea Bowl.",
    time: "12m ago",
    unread: true,
    href: "/feed",
  },
  {
    id: "n-2",
    icon: MessageSquare,
    title: "Cook note reply",
    body: "Mateo Rivera commented: \"Try roasting at 215°C for extra crispness!\"",
    time: "1h ago",
    unread: true,
    href: "/explore",
  },
  {
    id: "n-3",
    icon: UserPlus,
    title: "New follower",
    body: "Maya Lin started following your kitchen updates.",
    time: "Yesterday",
    unread: false,
    href: "/community",
  },
];

export default function NotificationsPage() {
  const [items, setItems] = useState(INITIAL_NOTIFICATIONS);

  const unreadCount = items.filter((n) => n.unread).length;

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  return (
    <AppLayout footer="compact">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--rs-brand-primary)]/12 text-[var(--rs-brand-primary)]">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-[var(--rs-text-primary)]">
                Notifications
              </h1>
              <p className="text-xs text-[var(--rs-text-muted)]">
                {unreadCount > 0 ? `${unreadCount} unread updates` : "You are all caught up"}
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--rs-text-primary)] hover:bg-[var(--rs-bg-subtle)]"
            >
              <CheckCheck className="h-4 w-4 text-[var(--rs-brand-secondary)]" />
              Mark all as read
            </button>
          )}
        </div>

        <ul className="mt-6 space-y-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() =>
                    setItems((prev) =>
                      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
                    )
                  }
                  className={`flex items-start gap-3.5 rounded-2xl border p-4 transition-colors ${
                    item.unread
                      ? "border-[var(--rs-brand-primary)]/30 bg-[var(--rs-brand-primary)]/5"
                      : "border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] hover:bg-[var(--rs-bg-subtle)]"
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--rs-bg-subtle)] text-[var(--rs-brand-primary)]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--rs-text-primary)]">
                        {item.title}
                      </p>
                      <span className="text-[11px] text-[var(--rs-text-muted)]">{item.time}</span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--rs-text-secondary)]">{item.body}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </AppLayout>
  );
}
