# Build plan, Dec 19 to Dec 24 (deadline Dec 24, 11:59 PM IST)

Rule: commit only work done that day, under your own name. Push at least once a day.

## Dec 19 (today): foundation, engine, landing
- Goal: repo public, CI green, engine tested, landing page live locally.
- Files: `lib/pricing.ts`, `lib/tiers.ts`, `lib/schema.ts`, `lib/engine.ts`, `lib/sample.ts`, `lib/site.ts`, `tests/engine.test.ts`, `components/{Nav,Hero,FlowDiagram,Levers,Sources}.tsx`, `app/{layout,page}.tsx`, `app/globals.css`, `.github/workflows/ci.yml`, `.env.example`, root docs, `docs/`.
- Commits:
  - `chore: scaffold Next.js 16 app with TypeScript, Tailwind and Vitest`
  - `feat: add pricing for 19 models across 6 providers with official sources`
  - `feat: add deterministic cost engine with five levers in fixed order`
  - `test: cover engine levers and prove savings are not double counted`
  - `ci: run lint, typecheck and tests on push to main`
  - `feat: add landing page with hero, flow diagram and lever cards`
  - `docs: add design doc, build plan and required doc skeletons`
- Tests: 10 (engine 9, schema 1). Done.
- Docs: PRICING_SOURCES (filled), TESTS, BUILD_LOG Day 2 entry.
- You: create public GitHub repo, push, confirm CI green. Create Vercel, Supabase, Resend, Anthropic Console accounts. Message 6 to 8 people who pay for LLM APIs to book 3 calls (script in CUSTOMER_CONVERSATIONS.md). Write BUILD_LOG Day 1 (Dec 18) honestly and Day 2.

## Dec 20: workload form + AI intake
- Goal: user can describe or type a workload, review it, see numbers update; AI off still works.
- Files: `app/check/page.tsx`, `components/{WorkloadForm,LineCard,ReviewTable,InferredBadge}.tsx`, `lib/useLocalStorage.ts`, `lib/intake/{prompt,extract,fallback}.ts`, `lib/guard.ts`, `lib/db.ts`, `app/api/intake/route.ts`, `tests/intake.test.ts`, `tests/guard.test.ts`.
- Commits:
  - `feat: add multi-line workload form with localStorage persistence`
  - `feat: extract workload from plain English with schema-validated LLM output`
  - `feat: fall back to deterministic parser when intake JSON fails schema`
  - `feat: cap daily LLM spend at $5 and rate limit intake per IP`
  - `test: validate LLM intake output and fallback parsing`
  - `docs: add intake prompts and what changed to PROMPTS.md`
- Tests: +4 (intake 3, guard 1+).
- You: run Supabase SQL, add env vars locally, try 10 real descriptions and note one that breaks the prompt (RETRO Q3). First call if booked.

## Dec 21: results page + tiers
- Goal: shareable-quality report page; tiers backed by sources.
- Files: `components/{ReportHeadline,LineBreakdown,OptionsTable,LeverChart,MeterlineCTA,PriceAlertCTA}.tsx`, `lib/tiers.ts` overrides, MODEL_TIERS.md.
- Commits:
  - `feat: add report view with headline numbers and per-line breakdown`
  - `feat: show top three model options per line with tier and trade-off`
  - `feat: add lever contribution chart with table fallback`
  - `feat: show honest low-savings state and price-drop signup`
  - `feat: source per-task quality tiers from public benchmarks`
- Tests: +1 tier test (frontier bar never picks tier 2 after overrides).
- You: calls 1 and 2, write notes same day.

## Dec 22: persistence, leads, sharing
- Goal: report saved, emailed, shareable with OG image.
- Files: `app/api/reports/route.ts`, `app/r/[id]/page.tsx`, `app/r/[id]/opengraph-image.tsx`, `app/api/leads/route.ts`, `components/{LeadForm,ShareBar}.tsx`, `lib/email.ts`.
- Commits:
  - `feat: save reports to Supabase with short public ids`
  - `feat: render public report page without email or company`
  - `feat: generate Open Graph image with the savings figure`
  - `feat: capture leads with consent and send report email via Resend`
  - `feat: rate limit lead form per IP and add honeypot`
- Tests: +1 (public report payload has no PII).
- You: verify Resend domain or use onboarding sender; call 3.

## Dec 23: deploy, quality, business docs
- Goal: live on Vercel, Lighthouse targets met, entrepreneurial docs drafted by you.
- Commits:
  - `chore: deploy to Vercel with server-only env vars`
  - `perf: trim client JS on landing to pass Lighthouse mobile`
  - `fix: <real accessibility issues found by Lighthouse>`
  - `docs: write GTM, unit economics, metrics and landing copy`
  - `docs: add customer conversation notes`
- You: run Lighthouse mobile on prod URL, save screenshot. Re-check every price on its page and update dates. Write GTM, UNIT_ECONOMICS, METRICS, LANDING_COPY, CUSTOMER_CONVERSATIONS.

## Dec 24: ship
- Goal: submit before 11:59 PM IST.
- Commits:
  - `docs: add screenshots, demo link and decisions to README`
  - `docs: finish architecture write-up with scaling plan`
  - `docs: write retro and final build log entry`
- You: record 2 to 3 min demo (Loom or YouTube unlisted), take 3+ screenshots, run final Lighthouse, tick `docs/SUBMISSION_CHECKLIST.md`, submit the form.
