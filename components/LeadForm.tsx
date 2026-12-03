"use client";

import { useId, useState } from "react";
import { submitLead } from "@/lib/submit-lead";

export default function LeadForm({
  service = "",
  kind = "enquiry",
  compact = false,
  privacyNotice = "We use your details to respond to your enquiry.",
}: {
  service?: string;
  kind?: "enquiry" | "career";
  compact?: boolean;
  privacyNotice?: string;
}) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const inputClass = `${compact ? "text-[13px]" : ""} w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100`;

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    setBusy(true);
    setError("");
    try {
      await submitLead({ ...Object.fromEntries(new FormData(form)), kind });
      form.reset();
      setSuccess(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (success)
    return (
      <div role="status" className="rounded-2xl bg-green-50 p-8 text-green-900">
        <h3 className="text-2xl font-semibold">
          Thank you! Your request is received.
        </h3>
        <p className="mt-3">
          Our team will review your details and get in touch.
        </p>
        <button
          type="button"
          className="mt-6 underline"
          onClick={() => setSuccess(false)}
        >
          Send another request
        </button>
      </div>
    );

  return (
    <form
      onSubmit={send}
      className="space-y-4"
      aria-label={kind === "career" ? "Career enquiry" : "Project enquiry"}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label
          htmlFor={`${id}-name`}
          className={`${compact ? "text-xs" : "text-sm"} font-medium text-slate-700`}
        >
          Full name *
          <input
            id={`${id}-name`}
            className={`${inputClass} mt-1`}
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={120}
            placeholder="Your full name"
          />
        </label>
        <label
          htmlFor={`${id}-email`}
          className="text-sm font-medium text-slate-700"
        >
          Email address *
          <input
            id={`${id}-email`}
            className={`${inputClass} mt-1`}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="you@company.com"
          />
        </label>
        <label
          htmlFor={`${id}-phone`}
          className="text-sm font-medium text-slate-700"
        >
          Phone number
          <input
            id={`${id}-phone`}
            className={`${inputClass} mt-1`}
            name="phone"
            type="tel"
            autoComplete="tel"
            maxLength={40}
            placeholder="Include your country code"
          />
        </label>
        <label
          htmlFor={`${id}-service`}
          className="text-sm font-medium text-slate-700"
        >
          {kind === "career" ? "Role of interest" : "Service required"}
          <input
            id={`${id}-service`}
            className={`${inputClass} mt-1`}
            name="service"
            defaultValue={service}
            maxLength={300}
            placeholder={
              kind === "career"
                ? "Role or team"
                : "Web development, design, marketing…"
            }
          />
        </label>
      </div>
      <label
        htmlFor={`${id}-message`}
        className={`block ${compact ? "text-xs" : "text-sm"} font-medium text-slate-700`}
      >
        {kind === "career"
          ? "Experience and portfolio links"
          : "Project details"}{" "}
        *
        <textarea
          id={`${id}-message`}
          className={`${inputClass} mt-1`}
          name="message"
          required
          rows={4}
          maxLength={5000}
          placeholder={
            kind === "career"
              ? "Tell us about your experience and include your portfolio or resume link."
              : "Tell us about your goals, requirements, and timeline."
          }
        />
      </label>
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        disabled={busy}
        className="w-full rounded-xl bg-[#0f2a6b] px-6 py-3.5 font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
      >
        {busy
          ? "Sending…"
          : kind === "career"
            ? "Send career enquiry"
            : "Get a free consultation"}
      </button>
      <p className="text-center text-xs text-slate-500">
        {privacyNotice}
      </p>
    </form>
  );
}
