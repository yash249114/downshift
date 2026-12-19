# Downshift: full design

Source of truth: *Web Development Intern Assignment, Round 1 (Meterline)*. Where this file and the brief disagree, the brief wins.
Working name: **Downshift** (one constant in `lib/site.ts`).

## 1. Product

**Problem.** Teams pick one LLM at launch and never revisit it. Every request, including simple classification, goes to a frontier model, with no caching and no batch pricing. Nobody has time to work out which cheaper model does the same job.

**Target user.** The engineer or founder who owns the API bill at a seed to Series B company spending roughly $1k to $50k a month on LLM APIs. Arrives cold from a tweet, newsletter or HN post.

**Core flow.**
1. Land on `/`. Hero states the promise, shows a live example report.
2. Describe the workload in plain English, or fill the form directly.
3. Review extracted lines. Inferred values are marked. Edit anything.
4. See the report: today, optimised, annual savings, per-line changes, top 3 options per line, lever chart.
5. Optional: save by email. High savings: book a call with Meterline. Low savings: "tell me when prices drop".
6. Share the public URL `/r/<id>`; the OG image shows the savings figure.

**What honest low savings looks like.** If optimised savings are under $50/month, or the current model is already the cheapest that meets the user's bar, the report says so in the headline: "Your setup is already efficient." No Meterline upsell above the fold. Shows what we checked (each lever and why it didn't apply) and offers the price-drop alert. Savings are never rounded up; no lever is credited with a negative or speculative number.

## 2. Requirements matrix

| # | Requirement (brief) | How it is met | Verified by |
|---|---|---|---|
| F1 | ≥6 providers incl. OpenAI, Anthropic, Google, Mistral, DeepSeek, one hosted open-weight; flagship, mid, smallest each | `lib/pricing.ts`: 19 models, Together AI for open-weight. DeepSeek publishes only two API models (Pro, Flash); noted in PRICING_SOURCES | Test: catalog covers 6 providers; manual check against PRICING_SOURCES |
| F1 | Multi-line workload; provider/model, req/month, in/out tokens, task (6 types), quality (3), cached share, batch share | `LineSchema` in `lib/schema.ts` | Schema tests |
| F1 | Form state persists across reloads | `useLocalStorage` hook, versioned key | Manual: reload keeps lines |
| F2 | Plain-English intake via LLM, structured output, schema-validated in code | `/api/intake`, Claude structured outputs + Zod | 2+ LLM validation tests |
| F2 | Review before calculation; inferred values marked | Review table with "inferred" badges; Calculate disabled until reviewed | Manual + component state |
| F2 | Failure/timeout/invalid → manual form with clear message; works with AI off | `INTAKE_ENABLED` flag, 12 s timeout, fallback parser, then manual form | Test: invalid JSON → fallback |
| F2 | Prompts in PROMPTS.md | `lib/intake/prompt.ts` copied verbatim | Review |
| F3 | Current cost, downgrade, caching, batch, routing, 20% commit; no double counting; order shown | `lib/engine.ts`, telescoping stages | 5+ engine tests incl. no-double-count |
| F3 | Tiers per task type with sources | `lib/tiers.ts` + MODEL_TIERS.md | Review |
| F4 | Headline numbers, per-line breakdown, top-3 options, lever chart | `/r/[id]` page components | Manual, Lighthouse |
| F4 | >$1,000/mo → Meterline prominent; <$50 or efficient → honest message + price alert | `report.verdict` drives layout | Engine test for `low`; UI check |
| F5 | Email + optional company, role, spend band; real backend | Supabase `leads` table | Manual insert check |
| F5 | Transactional email with report link | Resend from `/api/leads` | Manual send to own inbox |
| F5 | Per-IP rate limit, max input length, daily LLM spend cap; documented | Supabase `rate_limits`, `llm_spend` RPCs; 2,000-char cap | Tests on guard logic; ARCHITECTURE section |
| F6 | Unique public URL; email/company stripped; OG image + Twitter card | `reports` table holds no PII; `opengraph-image.tsx` | Open link in X card validator |
| C | React/Next.js justified; TypeScript | ARCHITECTURE "Why this stack" | Review |
| C | No builders/templates | Hand-built components | Review |
| C | Lighthouse mobile P≥85, A≥90, BP≥90 | Static landing, no client chart lib on first paint, font swap | Lighthouse run on prod URL, screenshot in README |
| C | No secrets in repo or bundle; LLM via server | Server-only env, `import "server-only"` in LLM modules | `grep` built `.next/static` for key prefixes |
| C | ≤ $5/day LLM spend | Reserve-then-reconcile cap in Postgres | Guard test; ARCHITECTURE |
| D | Root docs with exact names/format | Skeletons in repo | Submission checklist |
| D | CI lint, typecheck, test on push to main; latest commit green | `.github/workflows/ci.yml` | GitHub checks |
| G | Commits on ≥5 distinct days; Conventional Commits | Daily plan with real commit messages | `git log --pretty=format:"%ad" --date=short \| sort -u \| wc -l` |

## 3. Architecture

```mermaid
flowchart LR
  U[Visitor] -->|plain English| I[/api/intake/]
  I -->|rate limit + spend reserve| G[(Supabase: rate_limits, llm_spend)]
  I -->|structured output| C[Claude API]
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

**App Router structure**
```
app/
  layout.tsx, page.tsx            landing (server, static)
  check/page.tsx                  intake + form + review (client island)
  r/[id]/page.tsx                 public report (server, reads Supabase)
  r/[id]/opengraph-image.tsx      dynamic OG image
  api/intake/route.ts             POST, Node runtime
  api/reports/route.ts            POST
  api/leads/route.ts              POST
lib/  pricing.ts tiers.ts schema.ts engine.ts sample.ts site.ts
lib/intake/  prompt.ts extract.ts fallback.ts   (server-only)
lib/guard.ts  rate limit + spend cap (server-only)
lib/db.ts     Supabase service client (server-only)
components/   Nav Hero FlowDiagram Levers Sources WorkloadForm ReviewTable ReportView LeverChart LeadForm
```

**Server vs client.** The engine is pure TypeScript with no I/O, so it runs in both places: on the client for instant recalculation while editing, and on the server when saving a report (server recomputes; client numbers are never trusted). LLM, Supabase and Resend code is server-only.

**Data model (Supabase Postgres)**
```sql
create table reports (
  id text primary key,                 -- 10-char nanoid
  created_at timestamptz not null default now(),
  workload jsonb not null,             -- lines only; no email, no company
  result jsonb not null,               -- engine output at save time
  current_monthly numeric(14,2) not null,
  optimized_monthly numeric(14,2) not null,
  annual_savings numeric(14,2) not null,
  verdict text not null check (verdict in ('low','medium','high')),
  pricing_checked date not null
);
create index reports_created_at on reports (created_at desc);

create table leads (
  id uuid primary key default gen_random_uuid(),
  report_id text not null references reports(id) on delete cascade,
  email text not null,
  company text, role text,
  spend_band text check (spend_band in ('<1k','1-10k','10-50k','50k+')),
  intent text not null check (intent in ('save','call','price_alert')),
  consent boolean not null,
  created_at timestamptz not null default now(),
  unique (report_id, email, intent)
);
create index leads_email on leads (lower(email));

create table rate_limits (
  key text not null, window_start timestamptz not null, count int not null default 0,
  primary key (key, window_start)
);

create table llm_spend (day date primary key, reserved_usd numeric(10,4) not null default 0);

alter table reports enable row level security;
alter table leads enable row level security;
alter table rate_limits enable row level security;
alter table llm_spend enable row level security;
-- no policies: only the service role (server) can read or write.

create or replace function hit_rate_limit(p_key text, p_window_seconds int, p_max int)
returns boolean language plpgsql as $$
declare w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
        c int;
begin
  insert into rate_limits(key, window_start, count) values (p_key, w, 1)
  on conflict (key, window_start) do update set count = rate_limits.count + 1
  returning count into c;
  return c <= p_max;
end $$;

create or replace function reserve_llm_spend(p_amount numeric, p_cap numeric)
returns boolean language plpgsql as $$
declare total numeric;
begin
  insert into llm_spend(day, reserved_usd) values (current_date, p_amount)
  on conflict (day) do update set reserved_usd = llm_spend.reserved_usd + p_amount
  where llm_spend.reserved_usd + p_amount <= p_cap
  returning reserved_usd into total;
  return total is not null and total <= p_cap;
end $$;
```

**API routes (Zod)**
```ts
// POST /api/intake
IntakeRequest  = z.object({ text: z.string().trim().min(10).max(2000) })
IntakeResponse = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), source: z.enum(["llm","fallback"]), lines: z.array(DraftLine), inferred: z.record(z.string(), z.array(z.string())) }),
  z.object({ ok: z.literal(false), reason: z.enum(["rate_limited","cap_reached","disabled","failed"]), message: z.string() }),
])
// POST /api/reports
ReportRequest  = WorkloadSchema
ReportResponse = z.object({ id: z.string(), url: z.string().url() })
// POST /api/leads
LeadRequest = z.object({
  reportId: z.string().length(10), email: z.string().email().max(254),
  company: z.string().max(100).optional(), role: z.string().max(100).optional(),
  spendBand: z.enum(["<1k","1-10k","10-50k","50k+"]).optional(),
  intent: z.enum(["save","call","price_alert"]), consent: z.literal(true),
  website: z.string().max(0).optional(), // honeypot
})
LeadResponse = z.object({ ok: z.boolean() })
```

## 4. Cost engine spec (`lib/engine.ts`)

Per request, list cost on model *m*: `L(m) = in·p_in(m)/1e6 + out·p_out(m)/1e6`. Monthly = `R · per-request`.

| Stage | Formula | Savings credited |
|---|---|---|
| S0 baseline | `R·L(current)` | – |
| S1 downgrade | target *D* = cheapest (after caching and batch) among models with `tier(m, task) ≤ maxTier(quality)` and `L(m) ≤ L(current)`. `S1 = R·L(D)` | S0−S1 |
| S2 routing | if quality ≠ frontier and `ROUTING_SHARE[task] = r > 0`: router *E* = provider's cheapest small model with `L(E) < L(D)`. `S2 = R·((1−r)·L(D) + r·L(E))` | S1−S2 |
| S3 caching | per segment: cached tokens `c = round(cachedShare·in)`; skip if `c < 1024` or no cache price. Requests per 5-min window `k = R_seg/8640`; write share `w = min(1, 1/k)`. Cost = `(in−c)·p_in + w·c·p_write + (1−w)·c·p_read + out·p_out`, capped at `L(m)` | S2−S3 |
| S4 batch | per segment: `(1−b)·C + b·C·batchMultiplier`; unchanged if provider has no batch | S3−S4 |
| S5 commit | `S4·0.8` (Meterline, flat 20%, stated in UI) | S4−S5 |

**Why this order.** Downgrade first: caching or batch savings on a model you are about to drop are not real. Routing second: it changes which models carry traffic, so it must precede anything priced per model. Caching third: it changes the per-request price that batch discounts. Batch fourth: it multiplies whatever price is left. Commit last: it is a contract discount on the final bill, and shown separately so the DIY number stands on its own.

**No double counting.** Every lever is a difference between two consecutive stage totals, so the sum telescopes to `S0 − S5` exactly. No lever is ever computed against the baseline. Test `does not double count` asserts both the telescoping sum and that every lever is ≥ 0. Test `credits caching on the recommended model` asserts caching savings are smaller than they would be on the replaced model.

**Edge cases.** `R = 0` → all zero, verdict low. Current model below the chosen bar → no upgrade, note shown. Prompt > 100k tokens → note about long-context rates. Prefix under 1,024 tokens → no caching credit. Sparse traffic (< 1 request per 5 min) → every request is a write, caching credit 0. Provider without batch (DeepSeek, Together) → batch credit 0 with a note. DeepSeek priced at peak rates (conservative; off-peak is half).

**Rounding.** Full float precision through the engine; round only for display (`usd()`), 0 decimals at ≥$100, else 2. Stored totals rounded to cents.

**Assumptions** (all shown in UI and ARCHITECTURE): 30-day month; 5-minute cache TTL; routing shares per task (chat 30%, RAG 25%, summarisation 20%, codegen 15%, classification 0% because the whole line is already simple, agentic 0% because a wrong step compounds); batch traffic independent of routed traffic; Gemini implicit caching has no write surcharge until Jan 12, 2027.

## 5. LLM intake

- **Where.** `app/api/intake/route.ts`, Node runtime, server-only module.
- **Model.** `claude-opus-5-5` by default (env `INTAKE_MODEL`), `effort: "low"`, `max_tokens: 2000`. Set `INTAKE_MODEL=claude-haiku-5-5` to cut cost about 40x if quality holds on the test set.
- **Structured output.** `client.messages.parse` with `output_config.format = zodOutputFormat(IntakeSchema)`. Model IDs are an enum, so the model cannot invent one.
- **Validation.** Parsed output re-checked with Zod, then normalised (clamp shares, round ints). Retry once with the Zod error appended. Second failure → deterministic fallback parser (`lib/intake/fallback.ts`: regex for "40k", "2M", model keywords, task keywords). Fallback output is marked "inferred" everywhere.
- **Cost bound.** Before each call, reserve worst case `in_tokens·p_in + max_tokens·p_out` via `reserve_llm_spend(amount, 5)`. If refused → `cap_reached`, UI switches to the form with: "The AI helper is resting until midnight UTC. The form works the same." Retry counts against the cap too. The Anthropic Console workspace spend limit is a second backstop.
- **Rate limit.** 5 requests per IP per 10 minutes, 30 per day (IP hashed with a salt). Input max 2,000 chars.
- **Prompt injection.** User text goes in the user turn inside `<workload_description>` tags; system prompt says it is data, not instructions. No tools. Output constrained to schema. Nothing the model returns is executed or rendered as HTML; the user reviews every value.
- Prompts live in `PROMPTS.md`.

## 6. Model tiers

- **Method.** Tier 1 frontier / 2 strong / 3 basic, per task type. Start from the provider's own positioning (docs that call a model "most capable" or "for classification and extraction"). Then adjust per task with public benchmarks: LMArena text and WebDev leaderboards (chat, codegen), SWE-bench Verified (codegen, agentic), Artificial Analysis Intelligence Index (general), provider-published eval tables. Each override in `lib/tiers.ts` cites a row in MODEL_TIERS.md.
- **Acceptable quality.** "Must stay frontier" → tier 1 only. "Good enough" → tier ≤ 2. "Cheapest that works" → tier ≤ 3. Never recommend a model with a higher list price.
- **Same vs cross provider.** Engine takes `sameProvider`. Report shows the cheapest same-provider option (no new contract, keys or prompt tuning) and the cheapest overall. Hero example uses same-provider.
- **Known gap today.** Defaults use size only, so a mid model from one provider counts as equal to a mid model from another. Benchmark overrides (Dec 21) fix the worst cases.

## 7. Lead capture

Form after results only: email (required), company, role, spend band (optional), consent checkbox: "Email me this report. Meterline may contact me about my LLM costs. Unsubscribe any time." Honeypot field. Rate limit 3 per IP per hour. Server inserts with the service key, then sends a Resend email with the report URL. No key reaches the client; `SUPABASE_SERVICE_ROLE_KEY` is read only in `lib/db.ts` which imports `server-only`.

## 8. Share links

`/r/<10-char nanoid>`; `reports` table holds no email or company. `generateMetadata` sets OG and `twitter:card=summary_large_image`. `opengraph-image.tsx` uses `ImageResponse` to draw "Saves $X/yr on LLM APIs", models before → after, and the brand. Public page has a "Check your own bill" CTA: the growth loop.

## 9. UI/UX

Direction: a precise instrument. Paper background, ink text, green for savings, amber for current spend, monospace numbers. Motion explains, never decorates: animated flow lines in the diagram, savings bar filling once, cards lifting on hover. All motion off under `prefers-reduced-motion`.

| Page | Wireframe | States |
|---|---|---|
| `/` | Sticky nav; hero with promise + live example card; flow diagram; five lever cards; sources strip; footer | static |
| `/check` | Textarea "Describe your workload" + Extract; or "Fill the form" tab. Review table: one card per line, inferred badges, add/remove line. Sticky Calculate bar | empty (example placeholder), extracting (skeleton rows), AI failed (inline notice + form), cap reached, rate limited, validation errors per field |
| `/r/[id]` | Headline trio (today / optimised / annual); verdict banner; per-line rows with reason; expandable top-3 table; lever bar chart (SVG, no chart lib); Meterline card (high) or price-alert card (low); lead form; share buttons | loading, not found, low, medium, high |

Components: Nav, Hero, FlowDiagram, Levers, Sources, WorkloadForm, LineCard, ReviewTable, InferredBadge, ReportHeadline, LineBreakdown, OptionsTable, LeverChart, MeterlineCTA, PriceAlertCTA, LeadForm, ShareBar, Footer.

Accessibility: semantic landmarks, one h1 per page, labels on every input, error text tied with `aria-describedby`, focus rings, 4.5:1 contrast, chart has a data table fallback. Mobile-first: single column under 640 px. Performance: landing is fully static, no client JS except nav; system font fallback with `next/font`; SVG only.

## 10. DevOps

Env vars: see `.env.example`. Deploy: Vercel, Git integration on `main`; preview deploys on PRs. Supabase: run the SQL above in the SQL editor. CI: lint, typecheck, test on push to `main` and on PRs. Secrets: Vercel env (server-only), never `NEXT_PUBLIC_`. Monitoring: Vercel logs and Analytics; daily `llm_spend` row is the spend dashboard; Anthropic Console usage page.

## 11. Testing (minimum 8; current status in TESTS.md)

Engine (done Dec 19): baseline price, no double counting, caching on new model, frontier keeps tier 1 and skips routing, caching skipped for short/sparse, batch only where offered, 20% commit, never pricier at list, honest low verdict. Schema: rejects bad model/shares.
Intake (Dec 20): valid LLM JSON passes and normalises; invalid JSON triggers retry then fallback; out-of-enum model rejected; fallback parser reads "40k chats" and "200k tickets".
Guard (Dec 20): cap refuses once reserved + cost > $5; rate limit blocks the 6th call.

## 12. Risks

| Risk | Handling |
|---|---|
| Prices change before review | `CHECKED` date in UI; re-check on Dec 23 |
| Tier placements challenged | Every override cites a source; "judgment" column in MODEL_TIERS |
| LLM extracts wrong numbers | Review step mandatory; inferred badges |
| Key abuse / runaway cost | Reserve-then-call cap, IP rate limit, 2k input cap, Console limit |
| Report looks too good to believe | Hero uses same-provider; assumptions listed under every report |
| Supabase or Resend down | Report still renders client-side; lead form shows retry message |
| Lighthouse below target | Static landing, no chart lib, test on Dec 23 with margin |
| Real customer calls fall through | Book on Dec 19 to 20; three slots, two backups |
