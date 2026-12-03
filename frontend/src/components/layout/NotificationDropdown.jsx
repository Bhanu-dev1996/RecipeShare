"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, Heart, MessageSquare, UserPlus } from "lucide-react";

const SAMPLE_NOTIFICATIONS = [
  {
    id: "n-1",
    icon: Heart,
    text: "Priya Nair liked your Charred Harissa Chickpea Bowl",
    time: "12m ago",
    unread: true,
  },
  {
    id: "n-2",
    icon: MessageSquare,
    text: "Mateo Rivera commented: \"Try roasting at 215°C for extra crispness!\"",
    time: "1h ago",
    unread: true,
  },
  {
    id: "n-3",
    icon: UserPlus,
    text: "Maya Lin started following you",
    time: "Yesterday",
    unread: false,
  },
];

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(SAMPLE_NOTIFICATIONS);

  const unreadCount = items.filter((n) => n.unread).length;

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Notifications"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] text-[var(--rs-text-secondary)] transition-colors hover:bg-[var(--rs-bg-subtle)]"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--rs-brand-primary)] px-1 text-[10px] font-bold text-white tabular-nums">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="animate-rs-modal absolute right-0 z-50 mt-2 w-80 rounded-xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-elevated)] p-2 shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--rs-border-subtle)] px-3 py-2">
              <span className="text-sm font-bold text-[var(--rs-text-primary)]">Notifications</span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.map((x) => ({ ...x, unread: false })))}
                  className="text-xs font-semibold text-[var(--rs-brand-primary)] hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="divide-y divide-[var(--rs-border-subtle)] py-1">
              {items.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    className={`flex items-start gap-2.5 rounded-lg px-3 py-2.5 text-xs ${
                      item.unread ? "bg-[var(--rs-brand-subtle)]/40" : ""
                    }`}
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rs-brand-primary)]" />
                    <div className="flex-1">
                      <p className="text-[var(--rs-text-primary)]">{item.text}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--rs-text-muted)]">{item.time}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[var(--rs-border-subtle)] pt-1.5">
              <Link
                href="/notifications"
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2 text-center text-xs font-semibold text-[var(--rs-brand-primary)] hover:bg-[var(--rs-bg-subtle)]"
              >
                View all notifications
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
