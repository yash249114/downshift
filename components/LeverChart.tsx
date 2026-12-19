import { usd, type Lever } from "@/lib/engine";

const NAMES: Record<Lever, string> = { downgrade: "Model downgrade", routing: "Routing", caching: "Prompt caching", batch: "Batch", commit: "Meterline commit (20%)" };

export function LeverChart({ savings }: { savings: Record<Lever, number> }) {
  const rows = (Object.keys(NAMES) as Lever[]).map((k) => ({ k, v: savings[k] }));
  const max = Math.max(...rows.map((r) => r.v), 1);
  return (
    <figure>
      <figcaption className="sr-only">Monthly savings by lever</figcaption>
      <table className="w-full text-sm">
        <thead className="sr-only"><tr><th>Lever</th><th>Monthly savings</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.k} className="group">
              <th scope="row" className="w-40 py-2 pr-3 text-left font-normal text-muted">{NAMES[r.k]}</th>
              <td className="py-2">
                <div className="flex items-center gap-3">
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-paper">
                    <div
                      className={`bar h-full rounded-full transition-opacity group-hover:opacity-80 ${r.k === "commit" ? "bg-ink/70" : "bg-save"}`}
                      style={{ width: `${(r.v / max) * 100}%`, animationDelay: `${i * 90}ms` }}
                    />
                  </div>
                  <span className="w-24 text-right font-mono">{usd(r.v)}</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
