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

## Per-task overrides (TODO Dec 21)
Fill one row per override, then add it to `OVERRIDES` in `lib/tiers.ts`.

| Model | Task | Tier | Benchmark / source (URL, date) | Judgment note |
|---|---|---|---|---|
| TODO | codegen | | e.g. SWE-bench Verified leaderboard | |
| TODO | chat | | e.g. LMArena text leaderboard | |
| TODO | classification | | provider eval table | |

## Where judgment was used
- Size equals tier across providers is a simplification. A mid model from one provider may beat a flagship from another on a given task. Overrides exist for that.
- Classification/extraction: small models are often enough; brief examples treat it as the obvious downgrade case. Needs a source per model.
- Agentic: kept conservative; errors compound across steps.
