# Tests

Run all: `npm test` (Vitest). CI runs the same on every push to `main`.

| # | File | Test | Covers |
|---|---|---|---|
| 1 | tests/engine.test.ts | prices the current setup from published per-token rates | Baseline cost formula |
| 2 | tests/engine.test.ts | does not double count: lever savings add up exactly to the total | Telescoping stages; every lever ≥ 0 |
| 3 | tests/engine.test.ts | credits caching on the recommended model, not the one being replaced | Lever order |
| 4 | tests/engine.test.ts | keeps "must stay frontier" lines on frontier models and skips routing | Quality bar |
| 5 | tests/engine.test.ts | gives no caching credit for short prefixes or sparse traffic | Caching edge cases |
| 6 | tests/engine.test.ts | applies batch pricing only to the waiting share, and not on providers without batch | Batch lever, same-provider option |
| 7 | tests/engine.test.ts | adds the 20% commit discount on top of the optimised spend | Commit lever |
| 8 | tests/engine.test.ts | never recommends a model with a higher list price | Safety across all 19 models |
| 9 | tests/engine.test.ts | reports honest low savings for an already-efficient setup | Verdict |
| 10 | tests/engine.test.ts | rejects unknown models and out-of-range shares | Workload schema |

Planned (Dec 20): LLM intake validation (valid output passes, invalid triggers retry then fallback, unknown model rejected), fallback parser, spend cap, rate limit.
