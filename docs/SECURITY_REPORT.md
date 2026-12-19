# Security Report (Project CodeGuard review, 2026-12-19)

References used: client-side-web-security, api-web-services, input-validation-injection, hardcoded-credentials, privacy-data-protection, logging, supply-chain-security, devops-ci-cd-containers.

| # | Issue (CWE) | Location | Severity | Status | Action | Residual risk |
|---|---|---|---|---|---|---|
| 1 | Missing CSP / clickjacking headers (CWE-1021, CWE-693) | next.config.ts | Medium | Remediated | CSP, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, COOP, HSTS; x-powered-by off | script-src keeps 'unsafe-inline' for Next hydration; no user HTML is rendered |
| 2 | Cross-site form posts to APIs (CWE-352) | app/api/* | Medium | Remediated | APIs accept application/json only, forcing a CORS preflight that is never granted | None known; no cookies or sessions exist |
| 3 | Spoofable client IP for rate limits (CWE-348) | lib/store.ts ipKey | Medium | Mitigated | Prefer platform-set x-real-ip, else the right-most x-forwarded-for hop | Depends on the host proxy setting x-real-ip (Vercel does) |
| 4 | Public default salt made IP hashes reversible (CWE-760) | lib/store.ts | Low | Remediated | Random per-process salt when IP_SALT is unset, with a production warning | Set IP_SALT in production so limits survive restarts |
| 5 | Unpinned CI actions, default token scope (CWE-829) | .github/workflows/ci.yml | Low | Remediated | SHA-pinned actions, contents: read, persist-credentials false, npm audit gate | None |
| 6 | Error objects logged in full (CWE-532) | app/api/leads/route.ts | Low | Remediated | Log message only | None |
| 7 | Secrets in client bundle (CWE-798) | .next/static | High if present | Prevented | server-only imports; grep of build found no keys | None |
| 8 | Injection via LLM or DB (CWE-74, CWE-89) | lib/intake, lib/store.ts | High if present | Prevented | Zod on every body, prompt wraps input as data, output re-validated, PostgREST ids regex-checked and encoded | None known |
| 9 | LLM cost abuse (CWE-770) | app/api/intake | High if present | Prevented | Worst-case reserve against daily cap, per-IP limits, deterministic fallback | None known |

npm audit: 0 vulnerabilities.
