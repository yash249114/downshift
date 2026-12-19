const levers = [
  { n: "Model downgrade", d: "The cheapest model whose quality tier meets your bar for that task. Applied first, because every other lever depends on which model you end up on." },
  { n: "Routing", d: "A stated share of easy requests goes to the provider's small model. Never applied to lines you marked “must stay frontier”." },
  { n: "Prompt caching", d: "Your repeated prefix, priced at the new model's cache rate. No credit below 1,024 tokens or when traffic is too sparse to keep a cache warm." },
  { n: "Batch", d: "Half price on the share of traffic that can wait 24 hours, where the provider offers it." },
  { n: "Committed capacity", d: "Meterline's flat 20% off list price, shown separately so you can see what you get without it." },
];

export function Levers() {
  return (
    <section id="levers" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
      <h2 className="text-3xl font-semibold tracking-tight">Five levers, one order, no double counting</h2>
      <p className="mt-2 max-w-2xl text-muted">Each lever is priced on what is left after the one before it. The savings add up to exactly the difference between today and the optimised bill.</p>
      <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {levers.map((l, i) => (
          <li key={l.n} className="group rounded-2xl border border-line bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-ink hover:shadow-lg">
            <span className="font-mono text-xs text-muted">Step {i + 1}</span>
            <h3 className="mt-2 font-semibold">{l.n}</h3>
            <p className="mt-2 text-sm text-muted">{l.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
