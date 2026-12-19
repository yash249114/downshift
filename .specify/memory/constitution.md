# Downshift Constitution

## Core Principles

### I. Honest numbers
Every price cites its official source and the date it was checked (PRICING_SOURCES.md). Savings are computed by one deterministic engine (`lib/engine.ts`), never by the LLM. Levers telescope so no saving is counted twice. Customer quotes, hours and metrics are never invented; unknowns stay as marked TODOs.

### II. Server-side secrets, capped spend
API keys live only in server env vars and never reach the client bundle or the repo. Every LLM call reserves its worst-case cost against a daily cap (default $5) before it runs, and every visitor is rate limited by a salted IP hash. When the LLM is off, capped or fails, the app falls back to a deterministic parser and says so.

### III. Untrusted input is data
All request bodies are validated with Zod at the API boundary and APIs accept JSON only. Text given to the LLM is wrapped as data, and its output is re-validated before use. No user input is rendered as raw HTML.

### IV. Tested core (NON-NEGOTIABLE)
The cost engine, intake normalizer, fallback parser and abuse guards have unit tests. Lint, typecheck, tests and `npm audit` must pass in CI before merge.

### V. Smallest thing that works
No dependency, abstraction or feature without a present need. One constant for the app name, one store interface with an in-memory default.

## Security Requirements
Follow the Project CodeGuard skill (`.claude/skills/codeguard`). Security headers and CSP are set in `next.config.ts`. CI runs with read-only token permissions and SHA-pinned actions. Leads are stored only with explicit consent.

## Development Workflow
Specs live in `specs/` and follow the Spec Kit flow (specify, plan, tasks, implement). The assignment PDF wins over any spec here. Commits reflect real work on the day they are made; no backdating.

## Governance
This constitution overrides other practice docs in the repo. Amendments update the version and date below and note why in the commit message.

**Version**: 1.0.0 | **Ratified**: 2026-12-19 | **Last Amended**: 2026-12-19
