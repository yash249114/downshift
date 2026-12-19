# Submission checklist

## Form fields
- [ ] Public GitHub repo URL (open it logged out to confirm it is public)
- [ ] Live URL on Vercel (open on phone, not logged in to anything)

## Repo root files (exact names)
- [ ] README.md: 2 to 3 sentence summary, 3+ screenshots, demo video link, quick start, env vars, Decisions (5 trade-offs), live URL
- [ ] ARCHITECTURE.md: diagram, data flow, stack choice, LLM cost and latency bounds, 10k reports/day plan
- [ ] BUILD_LOG.md: one entry per day, exact heading format, honest hours
- [ ] RETRO.md: 5 answers, each 150 to 400 words
- [ ] TESTS.md: every test, file, what it covers, how to run; 8+ tests, 5+ engine, 2+ LLM validation
- [ ] .github/workflows/ci.yml: lint, typecheck, test on push to main
- [ ] PRICING_SOURCES.md: every price, URL, date checked
- [ ] MODEL_TIERS.md: tiers per task, source per placement, judgment notes
- [ ] PROMPTS.md: full prompts, schema, why, what failed
- [ ] GTM.md (300 to 700 words)
- [ ] UNIT_ECONOMICS.md (300 to 700 words)
- [ ] CUSTOMER_CONVERSATIONS.md: 3 real calls, 150 to 300 words each
- [ ] LANDING_COPY.md
- [ ] METRICS.md (200 to 500 words)

## Checks
- [ ] Latest commit on main shows green CI
- [ ] `git log --pretty=format:"%ad" --date=short | sort -u | wc -l` ≥ 5
- [ ] No "update"/"wip" commit messages
- [ ] `npm test` passes locally; count ≥ 8
- [ ] Lighthouse mobile on live URL: Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 90 (screenshot saved)
- [ ] `grep -r "sk-" .next/static` finds nothing; no `.env` committed
- [ ] AI off (`INTAKE_ENABLED=false`): form still works end to end
- [ ] Spend cap tested: set cap to $0.01 locally, confirm friendly fallback
- [ ] Share link: email and company absent; OG image renders in a link preview
- [ ] Low-savings workload shows the honest message; high-savings shows Meterline
- [ ] Every word count checked (`wc -w`)
