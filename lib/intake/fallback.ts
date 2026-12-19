import { MODEL_IDS } from "../pricing";
import type { Line } from "../schema";
import type { Task } from "../tiers";
import type { Draft } from "./normalize";
import type { Field } from "./schema";

const TOKENS: Record<Task, [number, number]> = {
  chat: [1500, 300],
  classification: [500, 20],
  summarization: [3000, 300],
  codegen: [2000, 600],
  rag: [3000, 400],
  agentic: [4000, 800],
};

const MODEL_HINTS: [RegExp, string][] = [
  ...MODEL_IDS.map((id): [RegExp, string] => [new RegExp(`\\b${id.replace(/[.]/g, "\\.")}\\b`, "i"), id]),
  [/\bsol\b/i, "gpt-6.2-sol"],
  [/\bterra\b/i, "gpt-6.1-terra"],
  [/\bastra\b/i, "gpt-6.3-astra"],
  [/haiku/i, "claude-haiku-5-5"],
  [/sonnet/i, "claude-sonnet-5-5"],
  [/fable/i, "claude-fable-5-2"],
  [/opus|claude|anthropic/i, "claude-opus-5-5"],
  [/luna|mini|nano gpt/i, "gpt-6-luna"],
  [/gpt|openai/i, "gpt-6.3-astra"],
  [/flash-?lite/i, "gemini-3.5-flash-lite"],
  [/gemini|google/i, "gemini-4-carbon"],
  [/deepseek/i, "deepseek-v4-pro"],
  [/mistral/i, "mistral-large-4"],
  [/kimi|llama|qwen|glm|together|groq|open[- ]?weight/i, "kimi-k3"],
];

const TASK_HINTS: [RegExp, Task][] = [
  [/\b(tag|tags|tagging|classif|label|extract|categor|moderat|rout)/i, "classification"],
  [/summar|digest|recap/i, "summarization"],
  [/\bcode|coding|review(s|ing)? pr|copilot/i, "codegen"],
  [/\brag\b|search|retriev|knowledge base|docs q|question/i, "rag"],
  [/agent|multi-step|workflow|tool/i, "agentic"],
  [/chat|support|bot|assistant|conversation/i, "chat"],
];

const COUNT = /(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(k|m|million|thousand)?\s+(?:\w+\s+){0,2}?(chats?|requests?|calls?|tickets?|messages?|documents?|docs|emails?|queries|conversations?|runs?|jobs?|tasks?|prompts?|completions?|reviews?|articles?|summaries)\b/gi;

function amount(n: string, unit?: string): number {
  const v = parseFloat(n.replace(/,/g, ""));
  const u = (unit ?? "").toLowerCase();
  return Math.round(v * (u === "k" || u === "thousand" ? 1e3 : u === "m" || u === "million" ? 1e6 : 1));
}

function first<T>(hints: [RegExp, T][], s: string): T | undefined {
  return hints.find(([re]) => re.test(s))?.[1];
}

/** Deterministic parser used when the AI is off, over budget, or returns invalid data. Everything except volume is marked inferred. */
export function fallbackParse(text: string): Draft {
  const sentences = text.split(/(?<=[;!?\n])|(?<=\.)(?=\s)|\b(?:and|plus|also)\b(?=\s+(?:a|an|the|another|our)?\s*\w*\s*(?:job|bot|pipeline|agent|feature|tool))/i).filter(Boolean);
  const globalModel = first(MODEL_HINTS, text) ?? "gpt-6.3-astra";
  const globalQuality = /frontier|best|top|can'?t (?:drop|lose)/i.test(text) ? "frontier" : /cheap/i.test(text) ? "cheapest" : "good_enough";
  const lines: Line[] = [];
  const inferred: Record<string, Field[]> = {};

  for (const s of sentences) {
    for (const m of s.matchAll(COUNT)) {
      const id = `l${lines.length + 1}`;
      const ctx = s;
      const task = first(TASK_HINTS, ctx) ?? "chat";
      let req = amount(m[1], m[2]);
      if (/per day|a day|daily|each day/i.test(ctx)) req *= 30;
      else if (/per week|a week|weekly/i.test(ctx)) req = Math.round(req * 4.3);
      const longPrompt = /long (system )?prompt|big (system )?prompt|large context|shared context/i.test(ctx) || /long (system )?prompt/i.test(text);
      const [inTok, outTok] = TOKENS[task];
      const modelHit = first(MODEL_HINTS, ctx);
      lines.push({
        id,
        label: s.trim().slice(0, 80),
        modelId: modelHit ?? globalModel,
        requestsPerMonth: Math.min(req, 10_000_000_000),
        inTokens: longPrompt && task === "chat" ? 3000 : inTok,
        outTokens: outTok,
        task,
        quality: globalQuality,
        cachedShare: longPrompt && task === "chat" ? 0.6 : 0,
        batchShare: /nightly|overnight|batch|async|offline|background|can wait/i.test(ctx) ? 1 : 0,
      });
      inferred[id] = ["inTokens", "outTokens", "task", "quality", "cachedShare", "batchShare", ...(modelHit ? [] : (["modelId"] as Field[]))];
      if (lines.length >= 10) return { lines, inferred };
    }
  }
  return { lines, inferred };
}
