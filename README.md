# Downshift

Downshift tells engineers and founders what their LLM API bill should be. Describe your workload in plain English, review what was extracted, and get a line-by-line plan: cheaper models that meet your quality bar, prompt caching, batch pricing and routing, with every price linked to its official source. Built for Meterline (fictional) as a free tool and lead source.

**Live:** TODO(you): Vercel URL
**Demo video:** TODO(you): link

## Screenshots
TODO(you): 3+ screenshots (landing, review step, report). Put them in `docs/screenshots/`.

## Quick start
```bash
npm ci
cp .env.example .env.local   # fill values; the app runs without them, AI intake off
npm run dev                  # http://localhost:3000
npm test                     # engine and intake tests
npm run lint && npm run typecheck
```

### Environment variables
| Name | Needed for | Notes |
|---|---|---|
| ANTHROPIC_API_KEY | AI intake | Server only |
| INTAKE_MODEL | AI intake | Default `claude-opus-5-5` |
| LLM_DAILY_CAP_USD | Spend cap | Default 5 |
| SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY | Reports, leads, limits | Server only |
| RESEND_API_KEY, RESEND_FROM | Report email | Server only |
| NEXT_PUBLIC_SITE_URL | Share links, OG | Public |

### Deploy
Import the repo in Vercel, add the env vars above, run the SQL in `docs/DESIGN.md` §3 in Supabase. Pushes to `main` deploy.

## Decisions
1. **The LLM only fills the form.** All math is deterministic TypeScript, so the same input always gives the same report and every number can be traced to a price row.
2. **Lever order is fixed and savings telescope.** Downgrade, routing, caching, batch, commit. Each lever is priced on what is left after the previous one, so the parts always sum to the total.
3. **Same-provider example on the landing page.** Cross-provider savings are bigger but harder to act on. The hero shows the version a team could ship this week.
4. TODO(you): a trade-off you made this week and why.
5. TODO(you): a trade-off you made this week and why.

## Docs
[ARCHITECTURE](ARCHITECTURE.md) · [BUILD_LOG](BUILD_LOG.md) · [TESTS](TESTS.md) · [PRICING_SOURCES](PRICING_SOURCES.md) · [MODEL_TIERS](MODEL_TIERS.md) · [PROMPTS](PROMPTS.md) · [GTM](GTM.md) · [UNIT_ECONOMICS](UNIT_ECONOMICS.md) · [METRICS](METRICS.md) · [LANDING_COPY](LANDING_COPY.md) · [CUSTOMER_CONVERSATIONS](CUSTOMER_CONVERSATIONS.md) · [RETRO](RETRO.md) · [Design](docs/DESIGN.md) · [Plan](docs/PLAN.md)
