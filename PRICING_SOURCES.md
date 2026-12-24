# Pricing sources

All prices USD per 1M tokens, standard tier, global endpoint, short context. Engine data: `lib/pricing.ts`.
Re-check every row before submission and update the date.

## OpenAI
- gpt-6.3-astra: input $8.00 / output $40.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- gpt-6.2-sol: input $2.00 / output $10.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- gpt-6.1-terra: input $1.00 / output $5.00 — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- gpt-6-luna: input $0.10 / output $0.50 — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Prompt caching: cached input $0.40 / $0.10 / $0.05 / $0.01; 30-min write $10.00 / $2.50 / $1.25 / $0.125 (astra / sol / terra / luna) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Batch: 50% of standard (Batch table) — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- Note: requests over 272k input tokens use Long rates; engine uses Short.

## Anthropic
- claude-fable-5-2: input $8 / output $40 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- claude-opus-5-6: input $4 / output $20 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22 (new since Dec 19)
- claude-opus-5-5: input $4 / output $20 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- claude-sonnet-5-6: input $2 / output $10 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22 (new since Dec 19)
- claude-sonnet-5-5: input $2 / output $10 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- claude-haiku-5-5: input $0.10 / output $0.50 (prompts up to 100k tokens) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Prompt caching: 5-min write $10 / $5 / $2.50 / $0.125; read $0.20 / $0.20 / $0.10 / $0.01 (fable / opus / sonnet / haiku); Opus 5.6 and Sonnet 5.6 share the 5.5 cache prices — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Batch: 50% of standard — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22

## Google (Gemini Developer API, paid tier)
- gemini-4-carbon: input $4.00 / output $20.00 — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- gemini-4-hydrogen: input $1.50 / output $7.50 — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- gemini-3.5-flash-lite: input $0.30 / output $2.50 — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Context caching (read): $0.20 / $0.075 / $0.03; implicit caching, no write surcharge until 2027-01-12 (then 1.25x input: $5.00 / $1.875 for Carbon / Hydrogen, applied by the engine from that date; Flash-Lite unchanged) — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Batch: 50% cost reduction — https://aistudio.google.com/docs/pricing — checked 2026-12-22

## Mistral
- mistral-large-4: input $0.70 / output $2.10 — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- mistral-5-flash: input $0.21 / output $0.60 — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- mistral-5-nano: input $0.105 / output $0.30 — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Cached input: $0.07 / $0.025 / $0.0125 — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Batch: 50% reduction (pricing FAQ) — https://mistral.ai/pricing — checked 2026-12-22

## DeepSeek
- deepseek-v4-pro: input $1.32 / output $3.96 (peak; off-peak is half) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- deepseek-flash (V4.1 Flash): input $0.30 / output $1.20 (peak) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- Cache hit (automatic): $0.044 / $0.006 (peak) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- No batch API listed. DeepSeek publishes two API models, so there is no separate mid tier.

## Together AI (hosted open-weight)
- kimi-k3: input $3.00 / output $15.00 — https://www.together.ai/pricing — checked 2026-12-22
- glm-5.3: input $1.26 / output $3.96 — https://www.together.ai/pricing — checked 2026-12-22
- qwen3.5-9b: input $0.17 / output $0.25 — https://www.together.ai/pricing — checked 2026-12-22
- Cached input: $0.30 / $0.234 / none listed — https://www.together.ai/pricing — checked 2026-12-22
- Batch: not modelled. https://docs.together.ai/docs/batch-inference says "up to 50% lower cost" but lists only `openai/whisper-large-v3` as discounted and says "Models not listed run at standard rates"; it does not name kimi-k3, glm-5.3 or qwen3.5-9b. The fetched copy of that page was dated 2026-10-28, so re-check it before relying on this. Checked 2026-12-19.

## Re-check log
- 2026-12-22: every row above re-read on its official page. No price changed. New on the pages since Dec 19: Claude Opus 5.6 and Claude Sonnet 5.6 (same prices as 5.5, now in the catalog) and Kimi K3.1 Pro on Together ($2.00 / $10.00, cached $0.20), not yet in the catalog. Gemini's page says cache writes on all Gemini 4 models cost 1.25x base input from 2027-01-12.

## Meterline committed capacity
- Flat 20% off list price, as instructed by the assignment brief (assumption, not a published price).
