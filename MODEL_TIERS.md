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
| claude-opus-5-6 | 1 | "For long-running agentic coding and knowledge work" (added 2026-12-22) | same |
| claude-opus-5-5 | 1 | "For long-running agentic coding and knowledge work" | same |
| claude-sonnet-5-6 | 2 | "The best combination of speed and intelligence" (added 2026-12-22) | same |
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
Chat and code generation have overrides so far. Each row needs a source and date; the code is `OVERRIDES` in `lib/tiers.ts`.

| Model | Task | Tier | Benchmark / source (URL, date) | Judgment note |
|---|---|---|---|---|
| deepseek-flash | chat | 2 (default 3) | LMArena text leaderboard, data dated 2026-12-17: DeepSeek-V4-Flash 1,436 vs DeepSeek-V4-Pro 1,458 and GPT-6.3 Astra 1,550. https://arena.ai/leaderboard/text | A 22-point gap to its own larger sibling is small next to the 92-point gap from Pro to the top. Flash is treated as "strong" for chat, not "basic". Arena scores are human-preference ratings for open chat, so this says nothing about code or tool use. |
| deepseek-flash | codegen | 2 (default 3) | Code Arena WebDev leaderboard, data dated 2026-12-18: DeepSeek-V4.1-Flash-20261214 (Max) 1,710. https://arena.ai/leaderboard/code/webdev | DeepSeek's pricing page says `deepseek-flash` is now served by DeepSeek-V4.1-Flash-1214, the model scored here. 1,710 is in the 1,700-1,799 band, so "strong" for code. |
| gemini-4-carbon | codegen | 2 (default 1) | Same page and date: Gemini 4 Carbon (High) 1,757, in the same cluster as GPT-6.2 Sol (1,755) and Claude Sonnet 5.5 (1,771), and 61 points below Claude Fable 5.2 (1,818). | Carbon is Google's flagship, but on this coding benchmark it scores like the mid models, so a "must stay frontier" code line no longer accepts it. |
| mistral-large-4, deepseek-v4-pro, kimi-k3 | codegen | 2 (default 1) | Same page and date: none of the three is in the top 15, whose lowest score is 1,732 (MiniMax-M4). So each scores below 1,732 or is not ranked at all, short of the 1,800 needed for tier 1. | Added 2026-12-23 after a test run showed a "must stay frontier" code line being sent to Mistral Large 4, a model with no coding evidence near the top. "Frontier for code" now needs evidence. |

## Evidence that confirmed the defaults (chat only)
Same LMArena page, 2026-12-17 (top 15 shown): GPT-6.3 Astra 1,550 (#1), Gemini 4 Carbon 1,527 (#2), Claude Fable 5.2 1,507 (#6), Claude Opus 5.5 1,504 (#8). All four are tier 1 here, which matches the defaults. The page listed no score for GPT-6.2 Sol, GPT-6.1 Terra, GPT-6 Luna, Claude Sonnet 5.5, Claude Haiku 5.5, Gemini 4 Hydrogen, Gemini 3.5 Flash-Lite, Mistral Large 4, Kimi K3 or GLM-5.3, and had no entry for Mistral 5 Flash, Mistral 5 Nano or Qwen3.5-9B. Those stay on provider positioning.

## Code generation evidence (Dec 21)
Code Arena WebDev, https://arena.ai/leaderboard/code/webdev, data dated 2026-12-18 (1,141,933 votes, 173 models). Rule: tier 1 at 1,800 or more, tier 2 at 1,700 to 1,799. Below 1,700 or not listed keeps the default, except that a flagship with no score of 1,800+ is capped at tier 2 for codegen (Dec 23).

| Model in our catalog | Arena entry | Score | Tier for codegen |
|---|---|---|---|
| gpt-6.3-astra | GPT-6.3 Astra (Max) | 1,942 (#1) | 1, matches default |
| claude-opus-5-5 | Claude Opus 5.5 (Max) | 1,819 | 1, matches default |
| claude-fable-5-2 | Claude Fable 5.2 (xHigh) | 1,818 | 1, matches default |
| claude-sonnet-5-5 | Claude Sonnet 5.5 (xHigh) | 1,771 | 2, matches default |
| gemini-4-carbon | Gemini 4 Carbon (High) | 1,757 | 2, override (default 1) |
| gpt-6.2-sol | GPT-6.2 Sol (Max) | 1,755 | 2, matches default |
| deepseek-flash | DeepSeek-V4.1-Flash-20261214 (Max) | 1,710 | 2, override (default 3) |

Not scored on the page's ranked lists: Claude Opus 5.6 and Sonnet 5.6 (released after the Dec 18 data; Opus 5.6 keeps tier 1 as the same-priced successor of Opus 5.5, which is my judgment), GPT-6.1 Terra, GPT-6 Luna, Claude Haiku 5.5, Gemini 4 Hydrogen, Gemini 3.5 Flash-Lite, all Mistral models, DeepSeek V4 Pro, Kimi K3, GLM-5.3 and Qwen3.5 9B. They keep the default.

Judgment: the band edges (1,800 and 1,700) are mine. They follow the gaps on the page: GPT-6.3 Astra leads by 123 points, Opus 5.5 and Fable 5.2 sit together near 1,818, and the next group sits at 1,750 to 1,777. Arena runs most models at their highest reasoning effort (Max or xHigh), so a team on a lower effort setting may see lower quality than these scores suggest. WebDev covers building web apps, not every kind of code.

## Not done yet
- No classification, RAG or agentic benchmark has been checked. Until one is, those tasks use the defaults above. TODO(you): pick a source per task, record URL and date here, then add the override.
- The Arena page ranks models by human preference. It is a proxy for "good enough for chat", not a guarantee for your workload.

## Where judgment was used
- Size equals tier across providers is a simplification. A mid model from one provider may beat a flagship from another on a given task. Overrides exist for that.
- Classification/extraction: small models are often enough; brief examples treat it as the obvious downgrade case. Needs a source per model.
- Agentic: kept conservative; errors compound across steps.
