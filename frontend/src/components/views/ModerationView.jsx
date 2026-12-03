"use client";

import { useEffect, useState } from "react";
import { Check, Eye, EyeOff, Mail, ShieldCheck } from "lucide-react";
import { useAppStore } from "@/features/store/AppStoreContext";
import { apiClient } from "@/lib/apiClient";

export default function ModerationView() {
  const { activeUser, reports, auditLogs, resolveReport, apiConnected, authSession, pushToast } =
    useAppStore();

  const [supportTickets, setSupportTickets] = useState([]);
  const isAllowed = activeUser?.role === "ADMIN" || activeUser?.role === "MODERATOR";

  useEffect(() => {
    if (!isAllowed || !apiConnected || !authSession?.access_token) return;
    apiClient
      .listAdminSupportTickets(authSession.access_token)
      .then((rows) => setSupportTickets(rows || []))
      .catch(() => null);
  }, [isAllowed, apiConnected, authSession]);

  if (!isAllowed) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-[var(--rs-status-danger)]" />
        <h1 className="font-display mt-3 text-2xl font-bold">403 — Moderator Access Required</h1>
        <p className="mt-2 text-sm text-[var(--rs-text-muted)]">
          Sign in with a Moderator or Admin account to review content reports and support tickets.
        </p>
      </main>
    );
  }

  const updateTicketStatus = async (ticketId, status) => {
    if (!authSession?.access_token) return;
    try {
      const updated = await apiClient.updateAdminSupportTicket(
        ticketId,
        { status },
        authSession.access_token
      );
      setSupportTickets((prev) => prev.map((t) => (t.id === ticketId ? updated : t)));
      pushToast(`Ticket updated to ${status.replace(/_/g, " ")}`);
    } catch (err) {
      pushToast(err.message || "Could not update ticket", "warning");
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">Moderation Triage Queue</h1>
        <p className="mt-1 text-sm text-[var(--rs-text-muted)]">
          Review community safety, allergen accuracy, copyright, privacy, and support tickets with audit logging.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <section className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--rs-text-muted)]">
              Reports ({reports.length})
            </h2>
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[var(--rs-status-danger-bg)] px-3 py-0.5 text-xs font-semibold text-[var(--rs-status-danger)]">
                    {rep.reason}
                  </span>
                  <span className="rounded-full bg-[var(--rs-bg-subtle)] px-2.5 py-0.5 text-xs font-semibold">
                    {rep.status}
                  </span>
                </div>
                <p className="mt-2 font-display text-lg font-bold">{rep.targetLabel}</p>
                <p className="mt-1 text-sm text-[var(--rs-text-secondary)]">{rep.details}</p>

                {rep.status === "OPEN" ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => resolveReport(rep.id, "DISMISS")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--rs-border-strong)] px-3.5 py-1.5 text-xs font-semibold"
                    >
                      <Check className="h-3.5 w-3.5" /> Dismiss
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveReport(rep.id, "HIDE_RECIPE")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--rs-status-danger)] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      <EyeOff className="h-3.5 w-3.5" /> Hide Content
                    </button>
                  </div>
                ) : (
                  rep.status === "RESOLVED" &&
                  apiConnected &&
                  authSession?.access_token && (
                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await apiClient.restoreContent(
                              rep.targetType.toLowerCase(),
                              rep.targetId,
                              "Restored after review",
                              authSession.access_token
                            );
                            pushToast("Content restored");
                          } catch (err) {
                            pushToast(err.message || "Restore failed", "warning");
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--rs-border-strong)] px-3.5 py-1.5 text-xs font-semibold"
                      >
                        <Eye className="h-3.5 w-3.5" /> Restore Content
                      </button>
                    </div>
                  )
                )}
              </div>
            ))}
          </section>

          <section className="space-y-4">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[var(--rs-text-muted)]">
              <Mail className="h-4 w-4 text-[var(--rs-brand-primary)]" />
              Support, Privacy &amp; Copyright Tickets ({supportTickets.length})
            </h2>
            {supportTickets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-6 text-xs text-[var(--rs-text-muted)]">
                No support tickets in the queue.
              </div>
            ) : (
              supportTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="rounded-2xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-[var(--rs-text-primary)]">
                      {ticket.reference_code}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[var(--rs-brand-subtle)] px-2.5 py-0.5 font-semibold capitalize text-[var(--rs-brand-text)]">
                        {ticket.category.replace(/_/g, " ")}
                      </span>
                      <span className="rounded-full bg-[var(--rs-bg-subtle)] px-2.5 py-0.5 font-semibold capitalize">
                        {ticket.status.replace(/_/g, " ")}
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 font-display text-base font-bold">{ticket.subject}</p>
                  <p className="mt-1 text-xs text-[var(--rs-text-muted)]">
                    From {ticket.contact_name} ({ticket.contact_email})
                  </p>
                  <p className="mt-2 text-sm text-[var(--rs-text-secondary)]">{ticket.message}</p>
                  {ticket.related_url && (
                    <p className="mt-1.5 truncate text-xs text-[var(--rs-brand-primary)]">
                      URL: {ticket.related_url}
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {["open", "in_progress", "awaiting_user", "resolved", "closed"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateTicketStatus(ticket.id, st)}
                        disabled={ticket.status === st}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold capitalize transition-colors ${
                          ticket.status === st
                            ? "bg-[var(--rs-brand-primary)] text-white"
                            : "border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-canvas)] text-[var(--rs-text-secondary)] hover:bg-[var(--rs-bg-subtle)]"
                        }`}
                      >
                        {st.replace(/_/g, " ")}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </section>
        </div>

        <aside className="h-fit rounded-3xl border border-[var(--rs-border-subtle)] bg-[var(--rs-bg-surface)] p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--rs-text-muted)]">
            Immutable Audit Log
          </h2>
          <div className="mt-4 space-y-3">
            {auditLogs.length === 0 ? (
              <p className="text-xs text-[var(--rs-text-muted)]">
                No moderation actions taken in this session.
              </p>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="rounded-xl bg-[var(--rs-bg-canvas)] p-3 text-xs">
                  <p className="font-bold text-[var(--rs-text-primary)]">{log.action}</p>
                  <p className="text-[var(--rs-text-secondary)]">{log.targetLabel}</p>
                  <p className="mt-1 text-[10px] text-[var(--rs-text-muted)]">{log.timestamp}</p>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
