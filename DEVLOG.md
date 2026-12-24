# Dev log

A technical diary: what changed and why, day by day, taken from the real commit history. Hours and personal reflections are in BUILD_LOG.md and RETRO.md, not here. Each day is added on that day.

## 2026-12-19
Built the whole MVP in one day, by choice (the plan had spread it over Dec 19 to 24). Claude Code wrote most of the code and docs with me directing; commits are authored under my name with a Claude co-author trailer.

- **Pricing and engine:** 19 models from 6 providers with official sources (`1eb998a`); five levers applied in a fixed order so savings are never counted twice (`f8b7441`, `a9b6764`).
- **UI:** landing page, form with local persistence, report page with lever chart, share bar, lead form (`f8e14a9`, `36414a3`, `bff4bdf`, `d689c89`, `0bfa309`).
- **AI intake:** plain English to schema-checked JSON, parser fallback, $5/day spend cap and per-IP rate limits (`ea1870a`, `26bfd0e`, `c031f97`). Later switched from Claude to Gemini's free tier on request (`caace83`).
- **Tests and CI:** 21 tests; CI runs audit, lint, typecheck and tests on every push (`5286efd`, `f81f72f`, `1bcbca4`).
- **Security:** reviewed with Project CodeGuard; added a CSP and headers, JSON-only APIs, safer IP hashing and pinned CI actions (`9f83200`, `805ef92`, report in `docs/SECURITY_REPORT.md`).
- **Deploy:** live on Vercel with Supabase and Resend; checked from the PC with a real report, lead and email.
- **Bugs found by testing:** the parser read "2,000" as 2 and cut a model id at its dot (`805ef92`); /check overflowed on 375px phones (`b37e800`); the tunnel from the build container failed because its network blocked Cloudflare, so the app was tested on the PC instead.
- **Docs:** architecture, prompts with real failures, tier evidence from LMArena (data dated 2026-12-17), a Together batch pricing check, and draft GTM, unit economics, metrics and landing copy. Customer calls, hours and the retro are still mine to write.

## 2026-12-20
- **Engine: levers the team already uses.** "Spend today" was priced at list rates, so a team that already caches or batches saw its bill overstated and was credited savings it already had. Each line now has two checkboxes, "We already use prompt caching" and "We already use the batch API". Every stage is priced with the levers already on, so they are counted in today's bill and add no new saving. If a cheaper-at-list model or a routing split costs more once today's discounts count, the engine keeps the current setup. Two new tests (23 in total).

## 2026-12-21
- **Tiers: code generation now has benchmark evidence.** Checked the Code Arena WebDev leaderboard (data dated 2026-12-18) and set codegen tiers by score: tier 1 at 1,800+, tier 2 at 1,700-1,799. Two overrides follow: DeepSeek Flash rises to tier 2 for code (1,710), and Gemini 4 Carbon drops to tier 2 for code (1,757, level with the mid models). Five other catalog models on the page match their defaults. MODEL_TIERS.md has the table, the band rule and its limits. One new test (24 in total).

## 2026-12-22
- **Pricing re-check before the deadline.** Re-read all six official pricing pages and updated every "checked" date to 2026-12-22. No price changed. Anthropic now lists Claude Opus 5.6 and Sonnet 5.6 at the same prices as 5.5, so both are in the catalog (21 models) with tiers from Anthropic's own positioning. Kimi K3.1 Pro on Together is noted in PRICING_SOURCES.md but not added yet. Gemini's 1.25x cache-write charge from 2027-01-12 is recorded.

## 2026-12-23
- **Tiers: "frontier for code" now needs evidence.** A check run showed a "must stay frontier" code line on Claude Fable 5.2 being sent to Mistral Large 4, then DeepSeek V4 Pro and Kimi K3, none of which is near the top of Code Arena WebDev. Their flagship default made them tier 1. They are not in the board's top 15 (all 1,732+), so they now cap at tier 2 for code. The same line now goes to Claude Opus 5.6 or 5.5. One new test checks every model (25 in total). The top-three options also skip a model that matches one already listed on provider, tier and cost, so Opus 5.6 and 5.5 no longer take two of the three slots.

## 2026-12-24
- **Pricing: Gemini's announced cache-write charge now applies on its date.** Google's pricing page says cache writes on Gemini 4 models cost 1.25x base input from 2027-01-12; until now that was only noted in PRICING_SOURCES.md, and the engine priced writes at plain input. A model can now carry an announced cache-write price with a start date, and the engine uses it for any report made on or after that date: $5.00 for Gemini 4 Carbon and $1.875 for Gemini 4 Hydrogen per 1M written tokens. Gemini 3.5 Flash-Lite is not a Gemini 4 model and is unchanged. One new test checks Jan 11 against Jan 12 (26 in total).
