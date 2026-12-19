# Model quality tiers

Tier 1 frontier, 2 strong, 3 basic, per task type. Quality bar: "must stay frontier" = tier 1; "good enough" = tier ≤ 2; "cheapest that works" = tier ≤ 3. Code: `lib/tiers.ts`.

## Current default (Dec 19): provider positioning
Until per-task benchmark overrides land, a model's tier is its place in its own provider's lineup.

| Model | Default tier | Basis | Source |
|---|---|---|---|
| gpt-6.3-astra | 1 | Top of OpenAI's flagship table | https://developers.openai.com/api/docs/pricing |
| gpt-6.2-sol | 2 | Mid of lineup by price | same |
| gpt-6.1-terra | 2 | Mid of lineup by price | same |
| gpt-6-luna | 3 | Smallest | same |
| claude-fable-5-2 | 1 | "For demanding reasoning and long-horizon agentic work" | https://platform.claude.com/docs/en/about-claude/pricing |
| claude-opus-5-5 | 1 | "For long-running agentic coding and knowledge work" | same |
| claude-sonnet-5-5 | 2 | "The best combination of speed and intelligence" | same |
| claude-haiku-5-5 | 3 | "For high-volume, latency-sensitive tasks such as classification, extraction, and routing" | same |
| gemini-4-carbon | 1 | "Our most capable reasoning model" | https://aistudio.google.com/docs/pricing |
| gemini-4-hydrogen | 2 | "Speed and efficiency for everyday coding and agentic workflows" | same |
| gemini-3.5-flash-lite | 3 | Smallest listed text model | same |
| mistral-large-4 | 1 | Recommended "for most tasks and coding" | https://mistral.ai/pricing |
| mistral-5-flash | 2 | Mid of lineup by price | https://docs.mistral.ai/inference/pricing |
| mistral-5-nano | 3 | Smallest | same |
| deepseek-v4-pro | 1 | Larger of two API models | https://api-docs.deepseek.com/quick_start/pricing |
| deepseek-flash | 3 | Smaller of two API models | same |
| kimi-k3 | 1 | Largest Kimi on Together | https://www.together.ai/pricing |
| glm-5.3 | 2 | Mid by price | same |
| qwen3.5-9b | 3 | 9B parameters | same |

## Per-task overrides
Only one override so far. Each row needs a source and date; the code is `OVERRIDES` in `lib/tiers.ts`.

| Model | Task | Tier | Benchmark / source (URL, date) | Judgment note |
|---|---|---|---|---|
| deepseek-flash | chat | 2 (default 3) | LMArena text leaderboard, data dated 2026-12-17: DeepSeek-V4-Flash 1,436 vs DeepSeek-V4-Pro 1,458 and GPT-6.3 Astra 1,550. https://arena.ai/leaderboard/text | A 22-point gap to its own larger sibling is small next to the 92-point gap from Pro to the top. Flash is treated as "strong" for chat, not "basic". Arena scores are human-preference ratings for open chat, so this says nothing about code or tool use. |

## Evidence that confirmed the defaults (chat only)
Same LMArena page, 2026-12-17 (top 15 shown): GPT-6.3 Astra 1,550 (#1), Gemini 4 Carbon 1,527 (#2), Claude Fable 5.2 1,507 (#6), Claude Opus 5.5 1,504 (#8). All four are tier 1 here, which matches the defaults. The page listed no score for GPT-6.2 Sol, GPT-6.1 Terra, GPT-6 Luna, Claude Sonnet 5.5, Claude Haiku 5.5, Gemini 4 Hydrogen, Gemini 3.5 Flash-Lite, Mistral Large 4, Kimi K3 or GLM-5.3, and had no entry for Mistral 5 Flash, Mistral 5 Nano or Qwen3.5-9B. Those stay on provider positioning.

## Not done yet
- No code-generation, classification, RAG or agentic benchmark has been checked. Until one is, those tasks use the defaults above. TODO(you): pick a source per task (for example a SWE-bench Verified leaderboard for codegen), record URL and date here, then add the override.
- The Arena page ranks models by human preference. It is a proxy for "good enough for chat", not a guarantee for your workload.

## Where judgment was used
- Size equals tier across providers is a simplification. A mid model from one provider may beat a flagship from another on a given task. Overrides exist for that.
- Classification/extraction: small models are often enough; brief examples treat it as the obvious downgrade case. Needs a source per model.
- Agentic: kept conservative; errors compound across steps.
