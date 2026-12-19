# Architecture

## System diagram
See the Mermaid diagram in [docs/DESIGN.md §3](docs/DESIGN.md). TODO(you, Dec 24): paste the final diagram here once the routes exist.

## Data flow: plain English to report
1. User text → `POST /api/intake` (rate limit, length cap, spend reservation).
2. Gemini (free tier) returns JSON constrained to the intake schema; Zod validates; one retry; else fallback parser.
3. Draft lines shown for review; inferred fields badged; user edits.
4. Confirmed workload → `lib/engine.ts` (pure function) → report.
5. Save → `POST /api/reports` recomputes on the server, stores without PII → `/r/<id>`.

## Why this stack
- Next.js App Router: static landing for Lighthouse, server routes for secrets, OG images built in. One deploy target.
- TypeScript strict + Zod: one schema serves the form, the LLM output check and the API.
- Supabase Postgres: real SQL, row-level security, atomic functions for rate limits and the spend cap.
- TODO(you): anything you would add in your own words.

## Bounding LLM cost and latency
- Max input 2,000 characters; `max_tokens` 2,000; 12 s timeout; one retry.
- Worst-case cost reserved in Postgres before each call; refused past $5/day. When refused, the UI switches to the form.
- 5 calls per IP per 10 minutes.
- Calculation never calls an LLM.

## Engine
Formulas and order: [docs/DESIGN.md §4](docs/DESIGN.md).

## 10,000 reports a day
TODO(you, Dec 24): at about 10k intakes a day the $5 cap no longer fits. Discuss: caching identical descriptions, a smaller intake model, Upstash or Redis for rate limits, Supabase connection pooling, precomputed OG images, queueing emails.
