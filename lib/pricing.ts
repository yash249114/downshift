export type Provider = "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "together";
export type Size = "flagship" | "mid" | "small";

export interface Model {
  id: string;
  provider: Provider;
  name: string;
  size: Size;
  /** USD per 1M tokens */
  input: number;
  output: number;
  /** USD per 1M cached input tokens read; null = provider has no prompt caching for this model */
  cacheRead: number | null;
  /** USD per 1M tokens written to cache; null = writes billed at normal input rate */
  cacheWrite: number | null;
  /** a cache-write price the provider has announced, from an ISO date on */
  cacheWriteFrom?: { date: string; price: number };
  /** price multiplier for batch/async traffic; null = no batch API */
  batch: number | null;
  source: string;
}

export const CHECKED = "2026-12-22";

const SRC = {
  openai: "https://developers.openai.com/api/docs/pricing",
  anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  google: "https://aistudio.google.com/docs/pricing",
  mistral: "https://docs.mistral.ai/inference/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing",
  together: "https://www.together.ai/pricing",
} as const;

const m = (x: Omit<Model, "source">): Model => ({ ...x, source: SRC[x.provider] });

export const MODELS: readonly Model[] = [
  m({ id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", size: "flagship", input: 8, output: 40, cacheRead: 0.4, cacheWrite: 10, batch: 0.5 }),
  m({ id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", size: "mid", input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5, batch: 0.5 }),
  m({ id: "gpt-6.1-terra", provider: "openai", name: "GPT-6.1 Terra", size: "mid", input: 1, output: 5, cacheRead: 0.05, cacheWrite: 1.25, batch: 0.5 }),
  m({ id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", size: "small", input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125, batch: 0.5 }),

  m({ id: "claude-fable-5-2", provider: "anthropic", name: "Claude Fable 5.2", size: "flagship", input: 8, output: 40, cacheRead: 0.2, cacheWrite: 10, batch: 0.5 }),
  m({ id: "claude-opus-5-6", provider: "anthropic", name: "Claude Opus 5.6", size: "flagship", input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5, batch: 0.5 }),
  m({ id: "claude-opus-5-5", provider: "anthropic", name: "Claude Opus 5.5", size: "flagship", input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5, batch: 0.5 }),
  m({ id: "claude-sonnet-5-6", provider: "anthropic", name: "Claude Sonnet 5.6", size: "mid", input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5, batch: 0.5 }),
  m({ id: "claude-sonnet-5-5", provider: "anthropic", name: "Claude Sonnet 5.5", size: "mid", input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5, batch: 0.5 }),
  m({ id: "claude-haiku-5-5", provider: "anthropic", name: "Claude Haiku 5.5", size: "small", input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125, batch: 0.5 }),

  m({ id: "gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", size: "flagship", input: 4, output: 20, cacheRead: 0.2, cacheWrite: null, cacheWriteFrom: { date: "2027-01-12", price: 5 }, batch: 0.5 }),
  m({ id: "gemini-4-hydrogen", provider: "google", name: "Gemini 4 Hydrogen", size: "mid", input: 1.5, output: 7.5, cacheRead: 0.075, cacheWrite: null, cacheWriteFrom: { date: "2027-01-12", price: 1.875 }, batch: 0.5 }),
  m({ id: "gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", size: "small", input: 0.3, output: 2.5, cacheRead: 0.03, cacheWrite: null, batch: 0.5 }),

  m({ id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", size: "flagship", input: 0.7, output: 2.1, cacheRead: 0.07, cacheWrite: null, batch: 0.5 }),
  m({ id: "mistral-5-flash", provider: "mistral", name: "Mistral 5 Flash", size: "mid", input: 0.21, output: 0.6, cacheRead: 0.025, cacheWrite: null, batch: 0.5 }),
  m({ id: "mistral-5-nano", provider: "mistral", name: "Mistral 5 Nano", size: "small", input: 0.105, output: 0.3, cacheRead: 0.0125, cacheWrite: null, batch: 0.5 }),

  m({ id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", size: "flagship", input: 1.32, output: 3.96, cacheRead: 0.044, cacheWrite: null, batch: null }),
  m({ id: "deepseek-flash", provider: "deepseek", name: "DeepSeek Flash (V4.1)", size: "small", input: 0.3, output: 1.2, cacheRead: 0.006, cacheWrite: null, batch: null }),

  m({ id: "kimi-k3", provider: "together", name: "Kimi K3 (Together)", size: "flagship", input: 3, output: 15, cacheRead: 0.3, cacheWrite: null, batch: null }),
  m({ id: "glm-5.3", provider: "together", name: "GLM-5.3 (Together)", size: "mid", input: 1.26, output: 3.96, cacheRead: 0.234, cacheWrite: null, batch: null }),
  m({ id: "qwen3.5-9b", provider: "together", name: "Qwen3.5 9B (Together)", size: "small", input: 0.17, output: 0.25, cacheRead: null, cacheWrite: null, batch: null }),
];

export const MODEL_IDS = MODELS.map((x) => x.id) as [string, ...string[]];

const byId = new Map(MODELS.map((x) => [x.id, x]));
export function getModel(id: string): Model {
  const x = byId.get(id);
  if (!x) throw new Error(`Unknown model: ${id}`);
  return x;
}

/** Price per 1M tokens written to cache on a given day. */
export function cacheWritePrice(m: Model, on: Date = new Date()): number {
  const next = m.cacheWriteFrom;
  if (next && on.toISOString().slice(0, 10) >= next.date) return next.price;
  return m.cacheWrite ?? m.input;
}
