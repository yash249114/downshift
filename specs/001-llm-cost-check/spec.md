# Feature Specification: LLM cost check (MVP)

**Feature Branch**: `main` (MVP built before Spec Kit was adopted; this spec records it)
**Created**: 2026-12-19
**Status**: Implemented
**Input**: Credex "Web Dev Assignment 2026" brief. The PDF wins where this spec differs.

## User Scenarios & Testing

### User Story 1 - Describe a workload and see savings (Priority: P1)
A developer describes their LLM usage in plain text or a form and sees what they could save, lever by lever.

**Independent Test**: Load the example on /check, submit, and get a report with current cost, optimized cost and per-lever savings.

**Acceptance Scenarios**:
1. **Given** free text with volumes and models, **When** "Fill the form for me" is pressed, **Then** lines are filled and every guessed field is marked "inferred".
2. **Given** the AI helper is off, capped or failing, **When** intake runs, **Then** the deterministic parser fills the form and a notice says so.
3. **Given** a valid form, **When** submitted, **Then** the server recomputes the result and redirects to /r/{id}.

### User Story 2 - Share the report (Priority: P2)
**Independent Test**: Open /r/{id} in a new browser; the page and its OG image show the same savings figure.

**Acceptance Scenarios**:
1. **Given** a saved report, **When** its URL is shared, **Then** the preview card shows the annual savings.
2. **Given** an unknown id, **When** opened, **Then** a 404 page is shown.

### User Story 3 - Capture the lead honestly (Priority: P3)
**Independent Test**: Submit the save form with consent; the lead is stored and the report link is emailed when email is configured.

**Acceptance Scenarios**:
1. **Given** savings under $50/month, **Then** the report says the setup is already efficient and offers only a price alert.
2. **Given** savings over $1,000/month, **Then** the Meterline offer is shown.
3. **Given** a filled honeypot, **Then** the API returns success and stores nothing.

### Edge Cases
- "2,000 documents" parses as 2000; per day and per week convert to per month.
- Frontier-quality lines never get a router lever.
- Cache writes are never priced above list.

## Requirements

### Functional Requirements
- **FR-001**: System MUST price 19 models from 6 providers with source URL and check date.
- **FR-002**: System MUST compute downgrade, routing, caching, batch and commit savings without double counting.
- **FR-003**: System MUST cap LLM spend per day and rate limit each visitor.
- **FR-004**: System MUST persist reports and leads (Supabase, in-memory fallback).
- **FR-005**: System MUST store a lead only with explicit consent.
- **FR-006**: System MUST serve a share page with OG and Twitter metadata.

### Key Entities
- **Workload line**: model, monthly requests, input/output tokens, task, quality bar, cached and batch shares.
- **Report**: id, workload, computed result, pricing check date.
- **Lead**: report id, email, optional company/role/spend band, intent, consent.

## Success Criteria
- **SC-001**: A visitor gets a report in under 60 seconds from a blank page. TODO: measure with real users.
- **SC-002**: LLM spend never exceeds the daily cap (enforced by `reserve`, covered by tests/guard.test.ts).
- **SC-003**: TODO: lead conversion target, set from real traffic (see METRICS.md).

## Assumptions
- Model tiers are size-based defaults until benchmark overrides are sourced (MODEL_TIERS.md).
- Commit discount is a flat 20% assumption, shown as such in the report.
