const steps = [
  { t: "Describe", d: "Plain English or the form" },
  { t: "Extract", d: "LLM fills the fields, schema-checked" },
  { t: "Review", d: "You confirm every inferred value" },
  { t: "Calculate", d: "Deterministic engine, 5 levers" },
  { t: "Share", d: "Public link with a preview card" },
];

export function FlowDiagram() {
  const w = 180;
  return (
    <section id="how" className="scroll-mt-20 border-y border-line bg-white/60">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-3xl font-semibold tracking-tight">How it works</h2>
        <p className="mt-2 max-w-2xl text-muted">AI reads your description. Plain code does the math. You see every number before it is used.</p>
        <ol className="mt-8 space-y-3 sm:hidden">
          {steps.map((s, i) => (
            <li key={s.t} className="flex gap-4 rounded-xl border border-line bg-white p-4">
              <span className="font-mono text-xs text-muted">0{i + 1}</span>
              <span><span className="block font-semibold">{s.t}</span><span className="text-sm text-muted">{s.d}</span></span>
            </li>
          ))}
        </ol>
        <div className="mt-10 hidden sm:block">
          <svg viewBox={`0 0 ${w * steps.length} 150`} className="w-full" role="img" aria-label="Flow: describe, extract, review, calculate, share">
            {steps.slice(0, -1).map((_, i) => (
              <line key={i} x1={i * w + 150} y1={52} x2={(i + 1) * w + 10} y2={52} className="flow-line" stroke="var(--color-save)" strokeWidth={2} />
            ))}
            {steps.map((s, i) => (
              <g key={s.t} transform={`translate(${i * w + 10},12)`} className="group">
                <rect width={140} height={80} rx={14} fill="white" stroke={i === 1 ? "var(--color-save)" : "var(--color-line)"} strokeWidth={i === 1 ? 2 : 1} className="transition-[stroke] group-hover:stroke-[var(--color-ink)]" />
                <text x={16} y={30} className="fill-[var(--color-muted)] font-mono text-[11px]">0{i + 1}</text>
                <text x={16} y={56} className="fill-[var(--color-ink)] text-[17px] font-semibold">{s.t}</text>
                <foreignObject x={0} y={92} width={150} height={44}>
                  <p className="text-[12px] leading-snug text-muted">{s.d}</p>
                </foreignObject>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}
