import { LineSchema, type Line } from "../schema";
import { IntakeOutput, type Field } from "./schema";

export interface Draft {
  lines: Line[];
  inferred: Record<string, Field[]>;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));

/** Validate raw LLM JSON and coerce it into engine-ready lines. Throws with a readable message on failure. */
export function normalize(raw: unknown): Draft {
  const parsed = IntakeOutput.safeParse(raw);
  if (!parsed.success) throw new Error(`Schema mismatch: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
  if (parsed.data.lines.length === 0) throw new Error("No workload lines found");
  const lines: Line[] = [];
  const inferred: Record<string, Field[]> = {};
  parsed.data.lines.forEach((l, i) => {
    const id = `l${i + 1}`;
    const share = (x: number) => clamp(x > 1 ? x / 100 : x, 0, 1);
    const line = LineSchema.parse({
      id,
      label: l.label.slice(0, 80),
      modelId: l.modelId,
      requestsPerMonth: Math.round(clamp(l.requestsPerMonth, 0, 10_000_000_000)),
      inTokens: Math.round(clamp(l.inTokens, 0, 2_000_000)),
      outTokens: Math.round(clamp(l.outTokens, 0, 400_000)),
      task: l.task,
      quality: l.quality,
      cachedShare: share(l.cachedShare),
      batchShare: share(l.batchShare),
    });
    lines.push(line);
    inferred[id] = [...new Set(l.inferred)];
  });
  return { lines, inferred };
}
