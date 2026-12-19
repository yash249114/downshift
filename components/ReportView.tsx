import Link from "next/link";
import { COMMIT_DISCOUNT, ROUTING_SHARE, usd, type Report } from "@/lib/engine";
import { getModel } from "@/lib/pricing";
import type { Workload } from "@/lib/schema";
import { LeadForm } from "./LeadForm";
import { LeverChart } from "./LeverChart";
import { ShareBar } from "./ShareBar";

const TIER = { 1: "Frontier", 2: "Strong", 3: "Basic" } as const;
const fmt = (n: number) => n.toLocaleString("en-US");

export function ReportView({ id, workload, r, url, checked }: { id: string; workload: Workload; r: Report; url: string; checked: string }) {
  const pct = r.current > 0 ? Math.round((r.monthlySavings / r.current) * 100) : 0;
  const shareText = r.verdict === "low" ? "My LLM setup is already efficient, per Downshift." : `Downshift found ${usd(r.annualSavings)}/yr in LLM API savings for my stack.`;
  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <p className="font-mono text-xs text-muted">Report {id} · prices checked {checked}</p>

      <section aria-label="Summary" className="rise mt-3 grid gap-4 sm:grid-cols-3">
        {[
          { k: "Spend today", v: usd(r.current), s: "/mo", c: "text-spend" },
          { k: "Optimised spend", v: usd(r.optimized), s: "/mo", c: "text-save" },
          { k: "Annual savings", v: usd(r.annualSavings), s: pct > 0 ? `${pct}% lower` : "", c: "text-ink" },
        ].map((x) => (
          <div key={x.k} className="rounded-2xl border border-line bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-sm text-muted">{x.k}</p>
            <p className={`mt-1 font-mono text-3xl sm:text-4xl ${x.c}`}>{x.v}</p>
            <p className="text-sm text-muted">{x.s}</p>
          </div>
        ))}
      </section>

      {r.verdict === "low" ? (
        <section className="mt-6 rounded-2xl border border-line bg-white p-6">
          <h1 className="text-2xl font-semibold tracking-tight">Your setup is already efficient.</h1>
          <p className="mt-2 text-muted">We found under $50 a month to save. We won&apos;t invent more. Prices change often, so we can tell you when they drop for your models.</p>
          <div className="mt-5 max-w-xl"><LeadForm reportId={id} intent="price_alert" /></div>
        </section>
      ) : (
        <h1 className="mt-8 text-2xl font-semibold tracking-tight sm:text-3xl">You could spend {usd(r.monthlySavings)} less every month.</h1>
      )}

      {r.verdict === "high" && (
        <section className="mt-6 rounded-2xl bg-ink p-6 text-paper shadow-lg">
          <p className="text-xs uppercase tracking-wider text-paper/60">Capture more of it</p>
          <h2 className="mt-1 text-xl font-semibold">Meterline can make these changes for you.</h2>
          <p className="mt-2 text-sm text-paper/75">Its gateway routes each request to the cheapest model that can handle it, so you don&apos;t have to rewrite anything. Committed capacity then takes a flat {COMMIT_DISCOUNT * 100}% off list price, bringing you to {usd(r.withCommit)}/mo.</p>
          <div className="mt-5 rounded-xl bg-paper p-5 text-ink"><LeadForm reportId={id} intent="call" /></div>
        </section>
      )}

      <section className="mt-10" aria-labelledby="levers">
        <h2 id="levers" className="text-lg font-semibold">Where the savings come from</h2>
        <p className="mt-1 text-sm text-muted">Applied in this order. Each lever is priced on what is left after the one before, so they add up exactly.</p>
        <div className="mt-4 rounded-2xl border border-line bg-white p-5"><LeverChart savings={r.savings} /></div>
      </section>

      <section className="mt-10" aria-labelledby="lines">
        <h2 id="lines" className="text-lg font-semibold">Line by line</h2>
        <ul className="mt-4 space-y-4">
          {r.lines.map((l, i) => {
            const w = workload.lines[i];
            const cur = getModel(l.current.modelId);
            const rec = getModel(l.recommended.modelId);
            const saved = l.stages.baseline - l.stages.batch;
            return (
              <li key={l.lineId} className="rounded-2xl border border-line bg-white p-5 transition hover:shadow-md">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-semibold">{w.label || `Line ${i + 1}`}</h3>
                  <span className="font-mono text-save">−{usd(saved)}/mo</span>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {fmt(w.requestsPerMonth)} requests/mo · {fmt(w.inTokens)} in / {fmt(w.outTokens)} out tokens
                </p>
                <p className="mt-3 text-sm">
                  <span className="text-spend">{cur.name} {usd(l.stages.baseline)}</span>
                  <span aria-hidden> → </span>
                  <span className="sr-only"> to </span>
                  <span className="text-save">{rec.name}{l.recommended.routedTo ? ` + ${Math.round(l.recommended.routedShare * 100)}% routed to ${getModel(l.recommended.routedTo).name}` : ""} {usd(l.stages.batch)}</span>
                </p>
                <p className="mt-2 text-sm">{l.reason}</p>
                {l.notes.map((n) => <p key={n} className="mt-1 text-sm text-muted">{n}</p>)}
                <details className="group mt-4">
                  <summary className="cursor-pointer text-sm font-medium text-muted transition hover:text-ink">Top options compared</summary>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[480px] text-left text-sm">
                      <thead className="text-xs text-muted"><tr><th className="py-2 pr-3 font-medium">Model</th><th className="py-2 pr-3 font-medium">Monthly</th><th className="py-2 pr-3 font-medium">Tier</th><th className="py-2 font-medium">Trade-off</th></tr></thead>
                      <tbody>
                        {l.options.map((o) => (
                          <tr key={o.modelId} className="border-t border-line">
                            <td className="py-2 pr-3">{getModel(o.modelId).name}</td>
                            <td className="py-2 pr-3 font-mono">{usd(o.monthly)}</td>
                            <td className="py-2 pr-3">{TIER[o.tier]}</td>
                            <td className="py-2 text-muted">{o.tradeoff}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </section>

      {r.verdict === "medium" && (
        <section className="mt-10 max-w-xl rounded-2xl border border-line bg-white p-6"><LeadForm reportId={id} intent="save" /></section>
      )}

      <section className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <ShareBar url={url} text={shareText} />
        <Link href="/check" className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition hover:-translate-y-px hover:shadow-md">Check your own bill</Link>
      </section>

      <details className="mt-8 text-sm text-muted">
        <summary className="cursor-pointer hover:text-ink">Assumptions</summary>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>Prices are list prices from each provider&apos;s official page, checked {checked}. See PRICING_SOURCES.md in the repo.</li>
          <li>Routing sends {Object.entries(ROUTING_SHARE).filter(([, v]) => v > 0).map(([k, v]) => `${Math.round(v * 100)}% of ${k}`).join(", ")} traffic to the provider&apos;s small model. Never on frontier-only lines.</li>
          <li>Caching assumes a 5-minute cache and needs a prefix of at least 1,024 tokens.</li>
          <li>Batch saves 50% on traffic that can wait, where the provider offers it.</li>
          <li>Meterline&apos;s committed-capacity discount is a flat {COMMIT_DISCOUNT * 100}% and is not included in &quot;optimised spend&quot;.</li>
          <li>Quality tiers follow each provider&apos;s positioning; see MODEL_TIERS.md.</li>
        </ul>
      </details>
    </div>
  );
}
