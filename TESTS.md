# Tests

Run all: `npm test` (Vitest, 26 tests). CI runs the same on every push to `main`.

| # | File | Test | Covers |
|---|---|---|---|
| 1 | tests/engine.test.ts | prices the current setup from published per-token rates | Baseline cost formula |
| 2 | tests/engine.test.ts | does not double count: lever savings add up exactly to the total | Telescoping stages; every lever ≥ 0 |
| 3 | tests/engine.test.ts | credits caching on the recommended model, not the one being replaced | Lever order |
| 4 | tests/engine.test.ts | keeps "must stay frontier" lines on frontier models and skips routing | Quality bar |
| 5 | tests/engine.test.ts | gives no caching credit for short prefixes or sparse traffic | Caching edge cases |
| 6 | tests/engine.test.ts | applies batch pricing only to the waiting share, and not on providers without batch | Batch lever, same-provider option |
| 7 | tests/engine.test.ts | adds the 20% commit discount on top of the optimised spend | Commit lever |
| 8 | tests/engine.test.ts | never recommends a model with a higher list price | All 21 models |
| 9 | tests/engine.test.ts | reports honest low savings for an already-efficient setup | Verdict |
| 10 | tests/engine.test.ts | rejects unknown models and out-of-range shares | Workload schema |
| 11 | tests/intake.test.ts | accepts schema-valid output and normalises it for the engine | LLM output validation, inferred fields |
| 12 | tests/intake.test.ts | rejects a model outside the priced catalog | LLM output validation |
| 13 | tests/intake.test.ts | rejects missing fields, wrong types and empty results | LLM output validation |
| 14 | tests/intake.test.ts | clamps out-of-range numbers instead of passing them to the engine | LLM output normalisation |
| 15 | tests/intake.test.ts | reads the brief's example into two lines | Fallback parser (AI off) |
| 16 | tests/intake.test.ts | converts daily volumes and returns nothing for text without volumes | Fallback parser, "2,000" thousands separator, injection text |
| 17 | tests/guard.test.ts | refuses LLM calls once the daily cap would be exceeded | $5/day spend cap |
| 18 | tests/guard.test.ts | rate limits per key within a window | Per-IP rate limit |
| 19 | tests/guard.test.ts | rejects non-JSON content types so cross-site forms can't post | API hardening (CodeGuard review) |
| 20 | tests/intake.test.ts | reads an exact model id with dots and keeps the full label | Fallback parser, found in live testing |
| 21 | tests/engine.test.ts | rates deepseek-flash as tier 2 for chat but keeps the size default elsewhere | Tier override |
| 22 | tests/engine.test.ts | prices today's bill with existing caching and batch, and credits neither as a new saving | Levers the team already uses |
| 23 | tests/engine.test.ts | still adds up exactly and never goes negative when levers are already on | No double counting, all models |
| 24 | tests/engine.test.ts | uses Code Arena WebDev bands for codegen: Carbon is strong, not frontier | Codegen tier overrides |
| 25 | tests/engine.test.ts | sends a must-stay-frontier code line only to models with a 1,800+ coding score | Codegen frontier needs evidence, all models |
| 26 | tests/engine.test.ts | prices Gemini 4 cache writes at 1.25x input from 2027-01-12, and not before | Announced price change takes effect on its date only |
