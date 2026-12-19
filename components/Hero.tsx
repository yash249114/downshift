import { analyze, usd } from "@/lib/engine";
import { getModel } from "@/lib/pricing";
import { SAMPLE } from "@/lib/sample";
import { TAGLINE } from "@/lib/site";

export function Hero() {
  const r = analyze(SAMPLE, { sameProvider: true });
  const pct = r.current > 0 ? Math.round((r.monthlySavings / r.current) * 100) : 0;
  return (
    <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-16 md:grid-cols-[1.1fr_1fr] md:pt-24">
      <div className="rise">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-white/60 px-3 py-1 text-xs text-muted">
          <span aria-hidden className="pulse-dot h-1.5 w-1.5 rounded-full bg-save" />
          Prices checked against 6 providers&apos; official pages
        </p>
        <h1 className="text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">{TAGLINE}</h1>
        <p className="mt-5 max-w-xl text-lg text-muted">
          Describe your workload in plain English. Get a line-by-line plan to cut your API spend, with every price linked to its source.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="/check" className="rounded-full bg-ink px-6 py-3 font-medium text-paper transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
            Check my bill, free
          </a>
          <a href="#levers" className="rounded-full border border-line px-6 py-3 font-medium transition hover:border-ink">
            See the math
          </a>
        </div>
        <p className="mt-4 text-sm text-muted">No login. Email only if you want to keep the report.</p>
      </div>

      <figure className="rise rounded-2xl border border-line bg-white p-6 shadow-sm [animation-delay:120ms]" aria-label="Example report">
        <figcaption className="mb-4 text-xs uppercase tracking-wider text-muted">Example: support bot + ticket tagging, same provider</figcaption>
        <dl className="grid grid-cols-2 gap-4">
          <div>
            <dt className="text-sm text-muted">Today</dt>
            <dd className="font-mono text-2xl text-spend sm:text-3xl">{usd(r.current)}<span className="text-sm text-muted">/mo</span></dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Optimised</dt>
            <dd className="font-mono text-2xl text-save sm:text-3xl">{usd(r.optimized)}<span className="text-sm text-muted">/mo</span></dd>
          </div>
        </dl>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-save-soft" role="img" aria-label={`${pct}% lower`}>
          <div className="bar h-full rounded-full bg-save" style={{ width: `${100 - pct}%` }} />
        </div>
        <p className="mt-2 text-sm"><strong>{usd(r.annualSavings)}</strong> a year, {pct}% lower</p>
        <ul className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
          {r.lines.map((l, i) => (
            <li key={l.lineId} className="flex items-start justify-between gap-3">
              <span>
                <span className="font-medium">{SAMPLE.lines[i].label}</span>
                <span className="block text-muted">
                  {getModel(l.current.modelId).name} → {getModel(l.recommended.modelId).name}
                </span>
              </span>
              <span className="font-mono text-save">−{usd(l.stages.baseline - l.stages.batch)}</span>
            </li>
          ))}
        </ul>
      </figure>
    </section>
  );
}
