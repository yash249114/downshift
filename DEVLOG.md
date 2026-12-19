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
