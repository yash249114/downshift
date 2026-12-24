# Downshift

Downshift tells engineers and founders what their LLM API bill should be. Describe your workload in plain English, review what was extracted, and get a line-by-line plan: cheaper models that meet your quality bar, prompt caching, batch pricing and routing, with every price linked to its official source. Built for Meterline (fictional) as a free tool and lead source.

**Live:** https://downshift-mu.vercel.app
**Demo video:** TODO(you): link

## Screenshots
![Landing](docs/screenshots/1-landing.png)
![Review step](docs/screenshots/2-check.png)
![Report](docs/screenshots/3-report.png)
![Report on a phone](docs/screenshots/4-report-mobile.png)

## Lighthouse (mobile, live site, 2026-12-19)
| Page | Performance | Accessibility | Best Practices |
|---|---|---|---|
| Home | 98 | 100 | 100 |
| /check | 95 | 100 | 96 |
| Report | 96 | 100 | 100 |

## Quick start
```bash
npm ci
cp .env.example .env.local   # optional: without values the app uses an in-memory store and the fallback parser
npm run dev                  # http://localhost:3000
npm test                     # 26 tests: engine, LLM validation, guard
npm run lint && npm run typecheck
```

### Environment variables
| Name | Needed for | Notes |
|---|---|---|
| GEMINI_API_KEY | AI intake (free tier key from aistudio.google.com) | Server only |
| INTAKE_MODEL | AI intake | Default `gemini-3.5-flash-lite` (free tier) |
| LLM_DAILY_CAP_USD | Spend cap | Default 5 |
| SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY | Reports, leads, limits | Server only |
| RESEND_API_KEY, RESEND_FROM | Report email | Server only |
| NEXT_PUBLIC_SITE_URL | Share links, OG | Public |

### Deploy
Import the repo in Vercel, add the env vars above, run `supabase/schema.sql` in the Supabase SQL editor. Pushes to `main` deploy.

## Decisions
1. **The LLM only fills the form.** All math is deterministic TypeScript, so the same input always gives the same report and every number can be traced to a price row.
2. **Lever order is fixed and savings telescope.** Downgrade, routing, caching, batch, commit. Each lever is priced on what is left after the previous one, so the parts always sum to the total.
3. **Same-provider example on the landing page.** Cross-provider savings are bigger but harder to act on. The hero shows the version a team could ship this week.
4. **AI failure is never a dead end.** No key, rate limit, budget cap, timeout or invalid JSON all fall back to a deterministic parser, then to the manual form. The tool works with the AI switched off.
5. **Storage behind one interface.** Supabase in production, an in-memory store when env vars are missing, so the app runs locally with zero accounts and tests need no database.

## Docs
[ARCHITECTURE](ARCHITECTURE.md) · [BUILD_LOG](BUILD_LOG.md) · [TESTS](TESTS.md) · [PRICING_SOURCES](PRICING_SOURCES.md) · [MODEL_TIERS](MODEL_TIERS.md) · [PROMPTS](PROMPTS.md) · [GTM](GTM.md) · [UNIT_ECONOMICS](UNIT_ECONOMICS.md) · [METRICS](METRICS.md) · [LANDING_COPY](LANDING_COPY.md) · [CUSTOMER_CONVERSATIONS](CUSTOMER_CONVERSATIONS.md) · [RETRO](RETRO.md) · [Design](docs/DESIGN.md) · [Plan](docs/PLAN.md)
