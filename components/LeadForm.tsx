"use client";

import { useState } from "react";

type Intent = "save" | "call" | "price_alert";
const COPY: Record<Intent, { title: string; button: string; done: string }> = {
  save: { title: "Email me this report", button: "Send report", done: "Saved. Check your inbox for the link." },
  call: { title: "Talk to Meterline about capturing these savings", button: "Request a call", done: "Thanks. Meterline will email you to set up a call." },
  price_alert: { title: "Tell me when prices drop for my stack", button: "Notify me", done: "Done. We'll email you if prices for your models change." },
};

export function LeadForm({ reportId, intent }: { reportId: string; intent: Intent }) {
  const [status, setStatus] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const c = COPY[intent];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const opt = (k: string) => (String(f.get(k) ?? "").trim() || undefined);
    setStatus("busy");
    setError(null);
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId, intent, email: f.get("email"), company: opt("company"), role: opt("role"), spendBand: opt("spendBand"), consent: f.get("consent") === "on", website: opt("website") }),
    }).catch(() => null);
    const data = (await res?.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (data?.ok) setStatus("done");
    else {
      setError(data?.error ?? "Something went wrong. Try again.");
      setStatus("idle");
    }
  }

  if (status === "done") return <p role="status" className="rounded-xl bg-save-soft px-4 py-3 text-sm">{c.done}</p>;

  const input = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10";
  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      <h3 className="font-semibold">{c.title}</h3>
      <div>
        <label htmlFor={`${intent}-email`} className="text-xs font-medium text-muted">Work email</label>
        <input id={`${intent}-email`} name="email" type="email" required autoComplete="email" className={input} aria-describedby={error ? `${intent}-err` : undefined} />
      </div>
      {intent !== "price_alert" && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div><label htmlFor={`${intent}-company`} className="text-xs font-medium text-muted">Company (optional)</label><input id={`${intent}-company`} name="company" maxLength={100} autoComplete="organization" className={input} /></div>
          <div><label htmlFor={`${intent}-role`} className="text-xs font-medium text-muted">Role (optional)</label><input id={`${intent}-role`} name="role" maxLength={100} autoComplete="organization-title" className={input} /></div>
          <div>
            <label htmlFor={`${intent}-band`} className="text-xs font-medium text-muted">Monthly LLM spend</label>
            <select id={`${intent}-band`} name="spendBand" className={input} defaultValue="">
              <option value="">Prefer not to say</option>
              <option value="<1k">Under $1k</option><option value="1-10k">$1k to $10k</option><option value="10-50k">$10k to $50k</option><option value="50k+">Over $50k</option>
            </select>
          </div>
        </div>
      )}
      <div aria-hidden className="hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="flex items-start gap-2 text-xs text-muted">
        <input name="consent" type="checkbox" required className="mt-0.5 accent-[var(--color-ink)]" />
        Email me about this report. Meterline may contact me about my LLM costs. I can unsubscribe any time.
      </label>
      {error && <p id={`${intent}-err`} role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={status === "busy"} className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition hover:-translate-y-px hover:shadow-md disabled:opacity-50">
        {status === "busy" ? "Sending…" : c.button}
      </button>
    </form>
  );
}
