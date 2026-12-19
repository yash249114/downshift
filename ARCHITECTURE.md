# Architecture

## System diagram
```mermaid
flowchart LR
  U[Visitor] -->|plain English| I[/api/intake/]
  I -->|rate limit + spend reserve| G[(Supabase: rate_limits, llm_spend)]
  I -->|JSON schema output| C[Gemini API, free tier]
  C --> V{Zod valid?}
  V -- no, retry once --> C
  V -- still no / timeout / cap --> F[Fallback parser]
  V -- yes --> R[Review table]
  F --> R
  U -->|form| R
  R -->|confirmed workload| E[Cost engine, pure TS]
  E --> P[Report view]
  P -->|save| S[/api/reports/]
  S --> DB[(Supabase: reports)]
  P -->|email| L[/api/leads/]
  L --> DB2[(Supabase: leads)]
  L --> M[Resend]
  DB --> SH[/r/id page + OG image/]
```

## Data flow: plain English to report
1. User text goes to `POST /api/intake`: JSON only, 10 to 2,000 characters, per-IP rate limit, worst-case cost reserved against the daily cap.
2. Gemini (`gemini-3.5-flash-lite`, free tier) returns JSON constrained to the intake schema. Zod validates it. One retry sends the validation error back. If that fails, a deterministic parser fills the form and the UI says so.
3. The draft lines appear for review. Guessed fields carry an "inferred" badge until the user edits them.
4. The confirmed workload goes through `lib/engine.ts`, a pure function with no LLM.
5. Saving calls `POST /api/reports`, which recomputes the result on the server, stores it without email or company, and returns a 10-character id. `/r/<id>` is public.
6. The lead form calls `POST /api/leads` with explicit consent, then sends the report link by Resend.

## Why this stack
- **Next.js App Router:** a static landing page for Lighthouse, server routes that keep keys off the client, and built-in OG images. One deploy target (Vercel).
- **TypeScript strict and Zod:** one schema serves the form, the LLM output check and the API bodies.
- **Supabase Postgres:** real SQL, row-level security with no public policies, and atomic functions (`hit_rate_limit`, `reserve_llm_spend`) so the cap and rate limits hold under concurrent requests.
- **In-memory store fallback:** the app runs with no database for local work and tests. It loses data on restart, so production needs Supabase.
- **Gemini free tier for intake:** the intake is a small extraction task, so a flash-lite model is enough and costs nothing at this scale. The cap still reserves the paid price in case billing is turned on.

## Bounding LLM cost and latency
- Input is capped at 2,000 characters; `maxOutputTokens` is 4,000; the call has a 15-second timeout and no SDK retries; at most 2 attempts per request.
- The worst-case cost of each attempt (our price table, prompt length plus max output) is reserved in Postgres before the call. Past $5/day (`LLM_DAILY_CAP_USD`) the request is refused and the UI falls back to the parser.
- Limits are 5 intakes per IP per 10 minutes and 30 per day; IPs are salted and hashed.
- Worst case at list price for the default model is about $0.01 per attempt, so the cap allows hundreds of attempts a day. At the free tier the real cost is $0.
- The savings calculation never calls an LLM, so a report costs no model spend and gives the same answer every time.

## Engine
Formulas and the fixed lever order (downgrade, routing, caching, batch, commit) are in [docs/DESIGN.md §4](docs/DESIGN.md). Each lever is priced on what the previous one left, so savings add up exactly.

## 10,000 reports a day
Reports themselves are cheap: no LLM, one insert, one read per view. The intake is the part that breaks:
- **Cap.** 10,000 intakes at about $0.01 worst case is $100 a day, far over the $5 cap. At an estimated 1,500 input and 600 output tokens per call (my estimate, not measured) the real cost is about $0.002, or about $20 a day. First move: cache by hash of the normalised text so repeat descriptions cost nothing, and shorten the system prompt.
- **Free tier limits.** Free-tier rate limits would throttle first. Move to a paid key and keep the reserve logic, which already counts the paid price.
- **Rate limits.** The Postgres counter is one write per request. At this volume move it to Upstash Redis and keep the daily cap in Postgres.
- **Connections.** Use Supabase's pooled connection string (PostgREST already pools) and index `reports(created_at)`.
- **Share images.** Cache `/r/<id>/opengraph-image` at the edge so crawlers don't re-render it.
- **Email.** Queue sends so a Resend outage doesn't slow the form; the lead is already saved first.
- **Abuse.** Add a bot check on the intake box before raising any cap.
