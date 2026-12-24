import { MODELS, cacheWritePrice, getModel, type Model } from "./pricing";
import { MAX_TIER, tierFor, type Task, type Tier } from "./tiers";
import type { Line, Workload } from "./schema";

/** Share of a line's requests assumed easy enough for the provider's small model. See ARCHITECTURE.md. */
export const ROUTING_SHARE: Record<Task, number> = {
  chat: 0.3,
  classification: 0,
  summarization: 0.2,
  codegen: 0.15,
  rag: 0.25,
  agentic: 0,
};
export const COMMIT_DISCOUNT = 0.2;
export const MIN_CACHE_TOKENS = 1024;
const CACHE_WINDOWS_PER_MONTH = 30 * 24 * 12; // 5-minute windows
export const LOW_SAVINGS = 50;
export const HIGH_SAVINGS = 1000;

export type Lever = "downgrade" | "routing" | "caching" | "batch" | "commit";
export const LEVER_ORDER: readonly Lever[] = ["downgrade", "routing", "caching", "batch", "commit"];

interface Segment {
  model: Model;
  share: number;
}

export interface Option {
  modelId: string;
  monthly: number;
  tier: Tier;
  tradeoff: string;
}

export interface LineResult {
  lineId: string;
  current: { modelId: string; monthly: number; tier: Tier };
  recommended: { modelId: string; routedTo: string | null; routedShare: number };
  stages: Record<"baseline" | Lever, number>;
  savings: Record<Lever, number>;
  options: Option[];
  reason: string;
  notes: string[];
}

export interface Report {
  lines: LineResult[];
  current: number;
  optimized: number;
  withCommit: number;
  savings: Record<Lever, number>;
  monthlySavings: number;
  annualSavings: number;
  verdict: "low" | "medium" | "high";
}

const perM = (tokens: number, price: number) => (tokens * price) / 1e6;

export function listCost(m: Model, inTok: number, outTok: number): number {
  return perM(inTok, m.input) + perM(outTok, m.output);
}

/** Per-request cost with prompt caching on `requests` monthly requests. Never above list cost. */
export function cachedCost(m: Model, line: Line, requests: number, on: Date = new Date()): number {
  const list = listCost(m, line.inTokens, line.outTokens);
  const cached = Math.round(line.cachedShare * line.inTokens);
  if (m.cacheRead === null || cached < MIN_CACHE_TOKENS || requests <= 0) return list;
  const perWindow = requests / CACHE_WINDOWS_PER_MONTH;
  const writeShare = Math.min(1, 1 / perWindow);
  const writePrice = cacheWritePrice(m, on);
  const cost =
    perM(line.inTokens - cached, m.input) +
    writeShare * perM(cached, writePrice) +
    (1 - writeShare) * perM(cached, m.cacheRead) +
    perM(line.outTokens, m.output);
  return Math.min(cost, list);
}

function batchCost(m: Model, perRequest: number, batchShare: number): number {
  if (m.batch === null) return perRequest;
  return perRequest * (1 - batchShare) + perRequest * batchShare * m.batch;
}

/** Monthly cost of one model on the whole line after caching and batch (no routing). */
function effective(m: Model, line: Line): number {
  const R = line.requestsPerMonth;
  return R * batchCost(m, cachedCost(m, line, R), line.batchShare);
}

function candidates(line: Line, current: Model, sameProvider: boolean): Model[] {
  const max = MAX_TIER[line.quality];
  const ceiling = listCost(current, line.inTokens, line.outTokens);
  return MODELS.filter(
    (m) =>
      tierFor(m, line.task) <= max &&
      listCost(m, line.inTokens, line.outTokens) <= ceiling &&
      (!sameProvider || m.provider === current.provider),
  );
}

function pickRouter(target: Model, line: Line): Model | null {
  if (line.quality === "frontier" || ROUTING_SHARE[line.task] === 0) return null;
  const base = listCost(target, line.inTokens, line.outTokens);
  const smalls = MODELS.filter(
    (m) => m.provider === target.provider && m.size === "small" && listCost(m, line.inTokens, line.outTokens) < base,
  ).sort((a, b) => listCost(a, line.inTokens, line.outTokens) - listCost(b, line.inTokens, line.outTokens));
  return smalls[0] ?? null;
}

const tierName: Record<Tier, string> = { 1: "frontier", 2: "strong", 3: "basic" };

export function analyzeLine(line: Line, opts: { sameProvider?: boolean } = {}): LineResult {
  const current = getModel(line.modelId);
  const R = line.requestsPerMonth;
  const notes: string[] = [];
  const curTier = tierFor(current, line.task);
  if (curTier > MAX_TIER[line.quality]) notes.push("Your current model is below the quality bar you chose; we never recommend an upgrade.");
  if (line.inTokens > 100_000) notes.push("Prompts over 100k tokens can trigger long-context rates on some providers; this estimate uses standard rates.");

  const pool = candidates(line, current, opts.sameProvider ?? false);
  const ranked = [...pool].sort((a, b) => effective(a, line) - effective(b, line));
  const target = ranked[0] ?? current;

  // Price every stage with the levers the team already uses, so those are counted in today's bill and never as savings.
  const has = { cache: line.alreadyCaching ?? false, batch: line.alreadyBatching ?? false };
  const cost = (g: Segment[], cache: boolean, batched: boolean) =>
    g.reduce((s, x) => {
      const req = cache ? cachedCost(x.model, line, R * x.share) : listCost(x.model, line.inTokens, line.outTokens);
      return s + R * x.share * (batched ? batchCost(x.model, req, line.batchShare) : req);
    }, 0);

  const baseline = cost([{ model: current, share: 1 }], has.cache, has.batch);
  let pick = target;
  let downgrade = cost([{ model: pick, share: 1 }], has.cache, has.batch);
  // A model that is cheaper at list price can be dearer once today's discounts count; then keep the current one.
  if (downgrade > baseline) {
    pick = current;
    downgrade = baseline;
  }
  let segs: Segment[] = [{ model: pick, share: 1 }];
  const router = pickRouter(pick, line);
  let r = router ? ROUTING_SHARE[line.task] : 0;
  let routing = downgrade;
  if (router) {
    const mix: Segment[] = [{ model: pick, share: 1 - r }, { model: router, share: r }];
    const mixed = cost(mix, has.cache, has.batch);
    if (mixed < downgrade) {
      segs = mix;
      routing = mixed;
    } else r = 0;
  }
  const routedTo = r > 0 ? router : null;
  const caching = cost(segs, true, has.batch);
  const batch = cost(segs, true, true);
  const commit = batch * (1 - COMMIT_DISCOUNT);

  if (line.cachedShare > 0 && segs.every((g) => g.model.cacheRead === null)) notes.push(`${pick.name} has no published prompt-caching price.`);
  if (line.batchShare > 0 && segs.every((g) => g.model.batch === null)) notes.push(`${pick.provider} has no batch discount, so waiting traffic saves nothing here.`);

  // Same provider, tier and cost (e.g. Opus 5.6 and 5.5) is one choice for the reader, so list the newer one only.
  const seen = new Set<string>();
  const distinct = ranked.filter((m) => {
    const k = `${m.provider}|${tierFor(m, line.task)}|${effective(m, line).toFixed(6)}`;
    return !seen.has(k) && seen.add(k);
  });
  const options: Option[] = distinct.slice(0, 3).map((m) => {
    const t = tierFor(m, line.task);
    const sw = m.provider === current.provider ? "same provider" : `switch to ${m.provider}`;
    return { modelId: m.id, monthly: effective(m, line), tier: t, tradeoff: `${tierName[t]} tier for ${line.task}, ${sw}` };
  });

  if (has.cache) notes.push("You already cache this prompt, so today's bill uses cached rates and caching adds no new saving.");
  if (has.batch) notes.push("You already batch the traffic that can wait, so batch adds no new saving.");

  const reason =
    pick.id === current.id
      ? `${current.name} is already the cheapest model that meets your "${line.quality.replace("_", " ")}" bar for ${line.task}.`
      : `${pick.name} meets your "${line.quality.replace("_", " ")}" bar for ${line.task} (${tierName[tierFor(pick, line.task)]} tier) at a lower price than ${current.name}.`;

  const stages = { baseline, downgrade, routing, caching, batch, commit };
  return {
    lineId: line.id,
    current: { modelId: current.id, monthly: baseline, tier: curTier },
    recommended: { modelId: pick.id, routedTo: routedTo?.id ?? null, routedShare: r },
    stages,
    savings: {
      downgrade: baseline - downgrade,
      routing: downgrade - routing,
      caching: routing - caching,
      batch: caching - batch,
      commit: batch - commit,
    },
    options,
    reason,
    notes,
  };
}

export function analyze(w: Workload, opts: { sameProvider?: boolean } = {}): Report {
  const lines = w.lines.map((l) => analyzeLine(l, opts));
  const sum = (f: (x: LineResult) => number) => lines.reduce((s, x) => s + f(x), 0);
  const savings = Object.fromEntries(LEVER_ORDER.map((k) => [k, sum((x) => x.savings[k])])) as Record<Lever, number>;
  const current = sum((x) => x.stages.baseline);
  const optimized = sum((x) => x.stages.batch);
  const withCommit = sum((x) => x.stages.commit);
  const monthlySavings = current - optimized;
  const verdict = monthlySavings < LOW_SAVINGS ? "low" : current - withCommit > HIGH_SAVINGS ? "high" : "medium";
  return { lines, current, optimized, withCommit, savings, monthlySavings, annualSavings: monthlySavings * 12, verdict };
}

export const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n >= 100 ? 0 : 2 });
