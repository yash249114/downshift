import type { Model } from "./pricing";

export const TASKS = ["chat", "classification", "summarization", "codegen", "rag", "agentic"] as const;
export type Task = (typeof TASKS)[number];

export const QUALITY = ["frontier", "good_enough", "cheapest"] as const;
export type Quality = (typeof QUALITY)[number];

/** 1 = frontier, 2 = strong, 3 = basic. Lower is better. */
export type Tier = 1 | 2 | 3;

const DEFAULT: Record<Model["size"], Tier> = { flagship: 1, mid: 2, small: 3 };

/**
 * Per-task overrides, each backed by a source in MODEL_TIERS.md.
 * The default is the provider's own positioning. Chat: LMArena text, 2026-12-17.
 * Codegen: Code Arena WebDev, 2026-12-18 (tier 1 at 1,800+, tier 2 at 1,700-1,799).
 */
export const OVERRIDES: Partial<Record<string, Partial<Record<Task, Tier>>>> = {
  "deepseek-flash": { chat: 2, codegen: 2 },
  "gemini-4-carbon": { codegen: 2 },
  // Codegen tier 1 needs a Code Arena score of 1,800+. These flagships are not in its top 15 (all 1,732+), so they cap at tier 2.
  "mistral-large-4": { codegen: 2 },
  "deepseek-v4-pro": { codegen: 2 },
  "kimi-k3": { codegen: 2 },
};

export function tierFor(model: Model, task: Task): Tier {
  return OVERRIDES[model.id]?.[task] ?? DEFAULT[model.size];
}

export const MAX_TIER: Record<Quality, Tier> = { frontier: 1, good_enough: 2, cheapest: 3 };
