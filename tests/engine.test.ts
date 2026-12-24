import { describe, expect, it } from "vitest";
import { analyze, analyzeLine, cachedCost, listCost, COMMIT_DISCOUNT, LEVER_ORDER } from "../lib/engine";
import { getModel, MODELS } from "../lib/pricing";
import { tierFor } from "../lib/tiers";
import { LineSchema, type Line } from "../lib/schema";

const line = (p: Partial<Line> = {}): Line => ({
  id: "a",
  label: "",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 100_000,
  inTokens: 3000,
  outTokens: 500,
  task: "chat",
  quality: "good_enough",
  cachedShare: 0.7,
  batchShare: 0.3,
  ...p,
});

describe("cost engine", () => {
  it("prices the current setup from published per-token rates", () => {
    const r = analyzeLine(line({ requestsPerMonth: 1000, inTokens: 1000, outTokens: 500 }));
    expect(r.stages.baseline).toBeCloseTo(28, 6); // 1000 * (1000*$8 + 500*$40) / 1M
  });

  it("does not double count: lever savings add up exactly to the total", () => {
    const r = analyzeLine(line());
    const sum = LEVER_ORDER.reduce((s, k) => s + r.savings[k], 0);
    expect(sum).toBeCloseTo(r.stages.baseline - r.stages.commit, 9);
    for (const k of LEVER_ORDER) expect(r.savings[k]).toBeGreaterThanOrEqual(0);
  });

  it("credits caching on the recommended model, not the one being replaced", () => {
    const l = line({ batchShare: 0 });
    const r = analyzeLine(l);
    expect(r.recommended.modelId).not.toBe(l.modelId);
    const onOldModel = l.requestsPerMonth * (listCost(getModel(l.modelId), l.inTokens, l.outTokens) - cachedCost(getModel(l.modelId), l, l.requestsPerMonth));
    expect(r.savings.caching).toBeLessThan(onOldModel);
  });

  it("keeps 'must stay frontier' lines on frontier models and skips routing", () => {
    const r = analyzeLine(line({ quality: "frontier" }));
    expect(tierFor(getModel(r.recommended.modelId), "chat")).toBe(1);
    expect(r.recommended.routedTo).toBeNull();
    expect(r.savings.routing).toBe(0);
  });

  it("gives no caching credit for short prefixes or traffic too sparse to keep a cache warm", () => {
    const short = analyzeLine(line({ inTokens: 800, cachedShare: 1, batchShare: 0 }));
    expect(short.savings.caching).toBe(0);
    const sparse = line({ requestsPerMonth: 500, cachedShare: 0.9, modelId: "claude-opus-5-5", quality: "frontier" });
    const m = getModel("claude-opus-5-5");
    expect(cachedCost(m, sparse, 500)).toBe(listCost(m, sparse.inTokens, sparse.outTokens));
  });

  it("prices Gemini 4 cache writes at 1.25x input from 2027-01-12, and not before", () => {
    const g = getModel("gemini-4-carbon");
    const l = line({ modelId: g.id, requestsPerMonth: 17_280 }); // two requests per 5-minute window, so half the cached prefix is written
    const before = cachedCost(g, l, 17_280, new Date("2027-01-11T12:00:00Z"));
    const after = cachedCost(g, l, 17_280, new Date("2027-01-12T00:00:00Z"));
    expect(after - before).toBeCloseTo(0.5 * 2100 * (5 - 4) / 1e6, 10);
    const lite = getModel("gemini-3.5-flash-lite");
    expect(cachedCost(lite, l, 17_280, new Date("2027-02-01"))).toBe(cachedCost(lite, l, 17_280, new Date("2026-12-24")));
  });

  it("applies batch pricing only to the waiting share, and not on providers without batch", () => {
    const ds = analyzeLine(line({ modelId: "deepseek-flash", quality: "cheapest", cachedShare: 0, task: "classification" }), { sameProvider: true });
    expect(ds.recommended.modelId).toBe("deepseek-flash");
    expect(ds.savings.batch).toBe(0);
    const oa = analyzeLine(line({ quality: "frontier", cachedShare: 0, batchShare: 0.4, modelId: "claude-opus-5-5" }));
    expect(oa.savings.batch).toBeCloseTo(oa.stages.caching * 0.4 * 0.5, 9);
  });

  it("adds the 20% commit discount on top of the optimised spend", () => {
    const r = analyzeLine(line());
    expect(r.savings.commit).toBeCloseTo(r.stages.batch * COMMIT_DISCOUNT, 9);
  });

  it("never recommends a model with a higher list price than the current one", () => {
    for (const m of MODELS) {
      const l = line({ modelId: m.id, quality: "cheapest" });
      const r = analyzeLine(l);
      expect(listCost(getModel(r.recommended.modelId), l.inTokens, l.outTokens)).toBeLessThanOrEqual(listCost(m, l.inTokens, l.outTokens));
    }
  });

  it("reports honest low savings for an already-efficient setup", () => {
    const rep = analyze({ lines: [line({ modelId: "mistral-5-nano", quality: "cheapest", requestsPerMonth: 20_000, cachedShare: 0, batchShare: 0, task: "classification" })] });
    expect(rep.verdict).toBe("low");
    expect(rep.monthlySavings).toBeLessThan(50);
  });
});

describe("levers the team already uses", () => {
  it("prices today's bill with existing caching and batch, and credits neither as a new saving", () => {
    const l = line({ quality: "frontier", modelId: "claude-opus-5-5" });
    const fresh = analyzeLine(l);
    const done = analyzeLine({ ...l, alreadyCaching: true, alreadyBatching: true });
    expect(done.stages.baseline).toBeLessThan(fresh.stages.baseline);
    expect(done.savings.caching).toBeCloseTo(0, 9);
    expect(done.savings.batch).toBeCloseTo(0, 9);
    expect(done.stages.batch).toBeCloseTo(fresh.stages.batch, 9); // same optimised end state
  });

  it("still adds up exactly and never goes negative when levers are already on", () => {
    for (const m of MODELS) {
      const r = analyzeLine(line({ modelId: m.id, alreadyCaching: true, alreadyBatching: true }));
      const sum = LEVER_ORDER.reduce((s, k) => s + r.savings[k], 0);
      expect(sum).toBeCloseTo(r.stages.baseline - r.stages.commit, 9);
      for (const k of LEVER_ORDER) expect(r.savings[k]).toBeGreaterThanOrEqual(-1e-9);
    }
  });
});

describe("workload schema", () => {
  it("rejects unknown models and out-of-range shares", () => {
    expect(LineSchema.safeParse(line({ modelId: "gpt-99" as never })).success).toBe(false);
    expect(LineSchema.safeParse(line({ cachedShare: 1.5 })).success).toBe(false);
    expect(LineSchema.safeParse(line()).success).toBe(true);
  });
});

describe("tier overrides", () => {
  it("rates deepseek-flash as tier 2 for chat but keeps the size default elsewhere", async () => {
    const { tierFor } = await import("../lib/tiers");
    const { getModel } = await import("../lib/pricing");
    expect(tierFor(getModel("deepseek-flash"), "chat")).toBe(2);
    expect(tierFor(getModel("deepseek-flash"), "classification")).toBe(3);
  });

  it("uses Code Arena WebDev bands for codegen: Carbon is strong, not frontier", async () => {
    const { tierFor } = await import("../lib/tiers");
    const { getModel } = await import("../lib/pricing");
    expect(tierFor(getModel("gemini-4-carbon"), "codegen")).toBe(2);
    expect(tierFor(getModel("gemini-4-carbon"), "chat")).toBe(1);
    expect(tierFor(getModel("deepseek-flash"), "codegen")).toBe(2);
    expect(tierFor(getModel("claude-opus-5-5"), "codegen")).toBe(1);
  });

  it("sends a must-stay-frontier code line only to models with a 1,800+ coding score", () => {
    const evidenced = new Set(["gpt-6.3-astra", "claude-opus-5-5", "claude-opus-5-6", "claude-fable-5-2"]);
    for (const m of MODELS) {
      const r = analyzeLine(line({ modelId: m.id, task: "codegen", quality: "frontier" }));
      if (r.recommended.modelId !== m.id) expect(evidenced.has(r.recommended.modelId)).toBe(true);
    }
  });
});
