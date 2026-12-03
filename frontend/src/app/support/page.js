"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Loader2,
  Paperclip,
  Search,
  Send,
  ShieldAlert,
} from "lucide-react";
import PublicLayout from "@/layouts/PublicLayout";
import { useAppStore } from "@/features/store/AppStoreContext";
import { apiClient } from "@/lib/apiClient";
import { EMAIL_REGEX } from "@/features/auth/schemas/authSchema";

const SUPPORT_CATEGORIES = [
  { value: "account", label: "Account & Login" },
  { value: "recipe", label: "Recipes & Publishing" },
  { value: "technical_issue", label: "Technical Issue / Bug" },
  { value: "report", label: "Report Unsafe or Policy Content" },
  { value: "copyright", label: "Copyright Complaint / Dispute" },
  { value: "privacy", label: "Privacy / Data Request / Deletion" },
  { value: "feedback", label: "Product Feedback" },
  { value: "other", label: "Other Inquiry" },
];

const ALLOWED_ATTACHMENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "text/plain",
]);

function SupportContent() {
  const searchParams = useSearchParams();
  const { activeUser, authSession, isAuthenticated, apiConnected } = useAppStore();

  const initialCat = searchParams.get("category") || "account";
  const validInitialCat = SUPPORT_CATEGORIES.some((c) => c.value === initialCat)
    ? initialCat
    : "account";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState(validInitialCat);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [relatedUrl, setRelatedUrl] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [privacyAck, setPrivacyAck] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);
  const [cooldown, setCooldown] = useState(0);

  // Ticket tracker state
  const [trackRef, setTrackRef] = useState("");
  const [trackEmail, setTrackEmail] = useState("");
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState("");
  const [trackedTicket, setTrackedTicket] = useState(null);
  const [myTickets, setMyTickets] = useState([]);

  useEffect(() => {
    setCategory(validInitialCat);
  }, [validInitialCat]);

  useEffect(() => {
    if (isAuthenticated && authSession?.user) {
      setName((prev) => prev || activeUser?.displayName || "");
      setEmail((prev) => prev || authSession.user.email || "");
      setTrackEmail((prev) => prev || authSession.user.email || "");
      if (apiConnected) {
        apiClient
          .listMySupportTickets(authSession.access_token)
          .then((rows) => setMyTickets(rows || []))
          .catch(() => null);
      }
    }
  }, [isAuthenticated, authSession, activeUser, apiConnected]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const handleAttachmentChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setAttachment(null);
      return;
    }
    if (!ALLOWED_ATTACHMENT_TYPES.has(file.type)) {
      setFieldErrors((p) => ({
        ...p,
        attachment: "Allowed attachment formats: JPEG, PNG, WebP, PDF, or TXT.",
      }));
      setAttachment(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors((p) => ({
        ...p,
        attachment: "Attachments must be 5 MB or smaller.",
      }));
      setAttachment(null);
      return;
    }
    setFieldErrors((p) => ({ ...p, attachment: "" }));
    setAttachment({
      name: file.name,
      type: file.type,
      size: file.size,
    });
  };

  const validateForm = () => {
    const errs = {};
    if (name.trim().length < 2 || name.trim().length > 100) {
      errs.name = "Enter your name (2–100 characters).";
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      errs.email = "Enter a valid email address.";
    }
    if (!category) {
      errs.category = "Choose a support category.";
    }
    if (subject.trim().length < 5 || subject.trim().length > 120) {
      errs.subject = "Subject must be 5–120 characters.";
    }
    if (message.trim().length < 20 || message.trim().length > 3000) {
      errs.message = "Please provide 20–3000 characters describing your request.";
    }
    if (!privacyAck) {
      errs.privacyAck = "Please acknowledge the Privacy Policy notice before sending.";
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || cooldown > 0) return;

    const errs = validateForm();
    setFieldErrors(errs);
    setSubmitError("");
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const ticket = await apiClient.createSupportTicket(
        {
          name: name.trim(),
          email: email.trim(),
          category,
          subject: subject.trim(),
          message: message.trim(),
          related_url: relatedUrl.trim() || null,
          attachment_name: attachment?.name || null,
          attachment_type: attachment?.type || null,
          attachment_size: attachment?.size || null,
          privacy_acknowledged: true,
        },
        authSession?.access_token
      );
      setCreatedTicket(ticket);
      setTrackRef(ticket.reference_code);
      setTrackEmail(email.trim());
      setSubject("");
      setMessage("");
      setRelatedUrl("");
      setAttachment(null);
      setCooldown(30);
      if (isAuthenticated && authSession?.access_token) {
        setMyTickets((prev) => [ticket, ...prev]);
      }
    } catch (err) {
      setSubmitError(
        err?.message || "Unable to submit support ticket right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!trackRef.trim() || !trackEmail.trim()) return;
    setTrackLoading(true);
    setTrackError("");
    setTrackedTicket(null);
    try {
      const res = await apiClient.trackSupportTicket(trackRef.trim(), trackEmail.trim());
      setTrackedTicket(res);
    } catch (err) {
      setTrackError(err?.message || "Could not find a ticket matching those details.");
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#6E6C66]">
        <Link href="/" className="hover:text-[#B84420] hover:underline">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/help" className="hover:text-[#B84420] hover:underline">
          Help Center
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-[#252525]">Contact &amp; Support</span>
      </nav>

      <header className="mt-4 flex flex-col gap-3 border-b border-[#EAE4DA] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#252525] sm:text-4xl">
            Contact RecipeShare support
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#4A4A48]">
            Submit an account question, content report, privacy request, or copyright claim and track your ticket reference code.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/help"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#D4CBC0] bg-white px-3.5 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
          >
            <HelpCircle className="h-3.5 w-3.5 text-[#D65B36]" />
            Help Center
          </Link>
          <Link
            href="/faq"
            className="inline-flex h-10 items-center rounded-lg border border-[#D4CBC0] bg-white px-3.5 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
          >
            FAQs
          </Link>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Support Request Form */}
        <section className="rounded-2xl border border-[#EAE4DA] bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-start gap-2.5 rounded-xl border border-[#EAE4DA] bg-[#FFFDF9] p-3.5 text-xs text-[#4A4A48]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B84420]" />
            <span>
              For your security, never include passwords, recovery links, or payment secrets in support messages.
            </span>
          </div>

          {createdTicket && (
            <div
              role="status"
              className="mt-5 rounded-xl border border-[#58734B]/30 bg-[#EEF4EC] p-4 text-xs text-[#3F5C33]"
            >
              <p className="flex items-center gap-2 text-sm font-bold">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Support ticket created
              </p>
              <p className="mt-1">
                Reference code:{" "}
                <span className="rounded bg-white px-2 py-0.5 font-mono font-bold text-[#252525]">
                  {createdTicket.reference_code}
                </span>{" "}
                — keep this code to check your status below.
              </p>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-xl border border-[#C81E3A]/25 bg-[#FDF2F4] p-3.5 text-xs font-medium text-[#C81E3A]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sup-name" className="text-xs font-semibold text-[#252525]">
                  Your name *
                </label>
                <input
                  id="sup-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: "" }));
                  }}
                  placeholder="Maya Lin"
                  className="mt-1 h-11 w-full rounded-lg border border-[#D4CBC0] bg-white px-3 text-sm text-[#252525] focus:border-[#D65B36] focus:outline-none"
                />
                {fieldErrors.name && (
                  <p role="alert" className="mt-1 text-xs text-[#C81E3A]">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="sup-email" className="text-xs font-semibold text-[#252525]">
                  Email address *
                </label>
                <input
                  id="sup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
                  }}
                  placeholder="you@example.com"
                  className="mt-1 h-11 w-full rounded-lg border border-[#D4CBC0] bg-white px-3 text-sm text-[#252525] focus:border-[#D65B36] focus:outline-none"
                />
                {fieldErrors.email && (
                  <p role="alert" className="mt-1 text-xs text-[#C81E3A]">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sup-category" className="text-xs font-semibold text-[#252525]">
                  Category *
                </label>
                <select
                  id="sup-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#D4CBC0] bg-white px-3 text-sm text-[#252525] focus:border-[#D65B36] focus:outline-none"
                >
                  {SUPPORT_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sup-url" className="text-xs font-semibold text-[#252525]">
                  Related URL (optional)
                </label>
                <input
                  id="sup-url"
                  type="url"
                  value={relatedUrl}
                  onChange={(e) => setRelatedUrl(e.target.value)}
                  placeholder="https://recipeshare.local/..."
                  className="mt-1 h-11 w-full rounded-lg border border-[#D4CBC0] bg-white px-3 text-sm text-[#252525] focus:border-[#D65B36] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="sup-subject" className="text-xs font-semibold text-[#252525]">
                Subject *
              </label>
              <input
                id="sup-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  if (fieldErrors.subject) setFieldErrors((p) => ({ ...p, subject: "" }));
                }}
                placeholder="Brief summary (5–120 characters)"
                className="mt-1 h-11 w-full rounded-lg border border-[#D4CBC0] bg-white px-3 text-sm text-[#252525] focus:border-[#D65B36] focus:outline-none"
              />
              {fieldErrors.subject && (
                <p role="alert" className="mt-1 text-xs text-[#C81E3A]">
                  {fieldErrors.subject}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="sup-message" className="text-xs font-semibold text-[#252525]">
                Message *
              </label>
              <textarea
                id="sup-message"
                rows={5}
                required
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: "" }));
                }}
                placeholder="Describe what happened or what you need (20–3000 characters)..."
                className="mt-1 w-full rounded-lg border border-[#D4CBC0] bg-white p-3 text-sm text-[#252525] focus:border-[#D65B36] focus:outline-none"
              />
              {fieldErrors.message && (
                <p role="alert" className="mt-1 text-xs text-[#C81E3A]">
                  {fieldErrors.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="sup-file" className="text-xs font-semibold text-[#252525]">
                Attachment reference (optional, max 5 MB)
              </label>
              <div className="mt-1 flex items-center gap-3">
                <label
                  htmlFor="sup-file"
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#D4CBC0] bg-[#FFFDF9] px-3.5 text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA]"
                >
                  <Paperclip className="h-3.5 w-3.5 text-[#6E6C66]" />
                  {attachment ? attachment.name : "Choose JPEG, PNG, WebP, PDF, or TXT"}
                </label>
                <input
                  id="sup-file"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf,.txt"
                  onChange={handleAttachmentChange}
                  className="sr-only"
                />
                {attachment && (
                  <button
                    type="button"
                    onClick={() => setAttachment(null)}
                    className="text-xs font-semibold text-[#C81E3A] hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
              {fieldErrors.attachment && (
                <p role="alert" className="mt-1 text-xs text-[#C81E3A]">
                  {fieldErrors.attachment}
                </p>
              )}
            </div>

            <div>
              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#4A4A48]">
                <input
                  type="checkbox"
                  checked={privacyAck}
                  onChange={(e) => {
                    setPrivacyAck(e.target.checked);
                    if (fieldErrors.privacyAck) {
                      setFieldErrors((p) => ({ ...p, privacyAck: "" }));
                    }
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-[#D4CBC0] accent-[#B84420]"
                />
                <span>
                  I understand my support details will be processed to review and respond to this request under the{" "}
                  <Link href="/privacy" className="font-semibold text-[#B84420] hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {fieldErrors.privacyAck && (
                <p role="alert" className="mt-1 text-xs text-[#C81E3A]">
                  {fieldErrors.privacyAck}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || cooldown > 0}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#B84420] px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#9E3818] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>
                {cooldown > 0
                  ? `Wait ${cooldown}s before sending another`
                  : submitting
                  ? "Submitting ticket..."
                  : "Submit support request"}
              </span>
            </button>
          </form>
        </section>

        {/* Right Column: Ticket Tracker + My Recent Tickets */}
        <aside className="space-y-6">
          <section
            id="track-ticket"
            className="scroll-mt-24 rounded-2xl border border-[#EAE4DA] bg-white p-5 shadow-xs"
          >
            <h2 className="font-display text-lg font-bold text-[#252525]">
              Track a support ticket
            </h2>
            <p className="mt-1 text-xs text-[#4A4A48]">
              Enter your reference code (e.g. RS-A1B2C3D4) and contact email.
            </p>

            <form onSubmit={handleTrack} className="mt-4 space-y-3">
              <div>
                <label htmlFor="track-ref" className="text-xs font-semibold text-[#252525]">
                  Reference code
                </label>
                <input
                  id="track-ref"
                  type="text"
                  required
                  value={trackRef}
                  onChange={(e) => setTrackRef(e.target.value.toUpperCase())}
                  placeholder="RS-1234ABCD"
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4CBC0] bg-white px-3 font-mono text-xs text-[#252525] focus:border-[#D65B36] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="track-email" className="text-xs font-semibold text-[#252525]">
                  Contact email
                </label>
                <input
                  id="track-email"
                  type="email"
                  required
                  value={trackEmail}
                  onChange={(e) => setTrackEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4CBC0] bg-white px-3 text-xs text-[#252525] focus:border-[#D65B36] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={trackLoading}
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#D4CBC0] bg-[#FFFDF9] text-xs font-semibold text-[#252525] hover:bg-[#F5F1EA] disabled:opacity-60"
              >
                {trackLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Search className="h-3.5 w-3.5" />
                )}
                Check status
              </button>
            </form>

            {trackError && (
              <p role="alert" className="mt-3 text-xs text-[#C81E3A]">
                {trackError}
              </p>
            )}

            {trackedTicket && (
              <div className="mt-4 rounded-xl border border-[#EAE4DA] bg-[#FFFDF9] p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#252525]">
                    {trackedTicket.reference_code}
                  </span>
                  <span className="rounded-full bg-[#FCEBE5] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#B84420]">
                    {trackedTicket.status.replace(/_/g, " ")}
                  </span>
                </div>
                <p className="mt-1.5 font-semibold text-[#252525]">{trackedTicket.subject}</p>
                <p className="mt-0.5 text-[11px] text-[#6E6C66]">
                  Category: {trackedTicket.category.replace(/_/g, " ")}
                </p>
              </div>
            )}
          </section>

          {isAuthenticated && myTickets.length > 0 && (
            <section className="rounded-2xl border border-[#EAE4DA] bg-white p-5 shadow-xs">
              <h2 className="font-display text-base font-bold text-[#252525]">
                Your submitted tickets
              </h2>
              <ul className="mt-3 space-y-2.5">
                {myTickets.slice(0, 5).map((t) => (
                  <li
                    key={t.id}
                    className="rounded-xl border border-[#EAE4DA] bg-[#FFFDF9] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#252525]">
                        {t.reference_code}
                      </span>
                      <span className="rounded-full bg-[#EEF4EC] px-2 py-0.5 text-[10px] font-semibold capitalize text-[#3F5C33]">
                        {t.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="mt-1 truncate font-medium text-[#4A4A48]">{t.subject}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function SupportPage() {
  return (
    <PublicLayout footer="full">
      <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#6E6C66]">Loading support form...</div>}>
        <SupportContent />
      </Suspense>
    </PublicLayout>
  );
}
