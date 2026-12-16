# Automated tests

Run `npm test` after installing dependencies. Current source is in `tests/engine.test.ts`.

| Test | Coverage |
| --- | --- |
| Input/output cost | Per-million scaling and separate cost components |
| Multiple workloads | Correct total aggregation |
| Existing discount once | Flat contractual discount applied once; future flags do not reduce baseline |
| Annual projection | No intermediate rounding of tiny costs |
| Honest verdict | No invented savings or efficiency judgment |
| Zero volume | Zero monthly spend |
| Engine validation | Negative/nonfinite values, unknown models, invalid percentages rejected |
| Numeric-string rejection | Structured data must contain numbers |
| Strict fields/categories | Missing/extra fields and unsupported task rejected |
| Input bounds | Workload counts and nonzero usage constraints |

These are test sources, not proof of passing checks. The structured validation tests cover manual inputs today; required LLM-output tests must also exercise the actual intake validator when implemented. The existing-discount test does not substitute for a full optimisation-lever double-counting test. Add that when optimisation exists.

## Draft persistence regression tests

`tests/draft-storage.test.ts` covers restoring prior values, preserving the last valid draft during incomplete numeric edits, recovering from malformed/incompatible data, and blocked storage access.

Validation on 2026-12-15: lint, TypeScript, all 14 tests across two files, and the production build passed using the installed tools' Node entrypoints. npm script dispatch from the managed shell could not find the eslint shim; direct execution succeeded. No browser or production database validation has been completed.

## Optimisation tests

`tests/optimise.test.ts` (13 tests, run with `npm test`):

| Test | Purpose |
| --- | --- |
| Six providers / unique IDs | Catalogue coverage; two actual DeepSeek models rather than aliases |
| Known replacement example | Independent $480 → $14.64 monthly arithmetic |
| Frontier eligibility | Frontier alternatives and no easy-model routing |
| Read/write plus batch partition | Independent $1.54 cache and $1.27 mixed scenario, no stacked discounts |
| Stronger synchronous caching | Does not force more expensive batch processing |
| Cold cache after partition | Accounts for first requests separately on reduced traffic |
| Prefix threshold / single request | No unsupported cache savings |
| Existing free contract | No invented savings or additional Meterline stacking |
| Unverified levers | Zero unverified cache/batch benefit |
| Mixed-scenario reconciliation | Chart contributions equal savings across all models and requirements |
| Routing assumptions | Explicit easy share and zero-share opt-out |
| Unsupported long context | Rejects rather than misprices large inputs |
| Task-specific tiers | Classification eligibility differs from general chat |

All 27 unit/regression tests, lint, type-check and production build passed on 2026-12-15 after the optimisation changes. `tests/http-smoke.cjs` additionally checks the production home, invalid-input response, report creation, exact rendered sample figures, saved-report reload and missing-report response. Run `npm run build`, start `npm run start -- -p 3100` in another terminal, then run `npm run test:smoke`; it creates a local test report. Production HTTP checks passed; this is not visual/browser automation.

Pending after the optimisation milestone: real database integration, visual/browser checks and live extraction. Day 2 adds mocked intake-output validation below; that still does not establish live provider availability.

## Day 2 intake tests

`tests/intake.test.ts` adds 13 cases, run with `npm test`:

- Structured extraction retains inferred labels.
- Unknown counts remain blank and cannot become a valid zero-cost input.
- Invalid JSON, invented models, extra fields and numeric strings are rejected.
- Contradictory inferred/null values and excess workloads are rejected.
- Reservation failure prevents provider calls.
- Invalid descriptions are rejected before reservation or generation.
- Invalid provider output does not trigger retries or a second reservation.
- Extraction returns review data rather than calculated costs.
- Conservative model-limit reservation bounds admitted cost below $5.
- HMAC identities ignore spoofed proxy headers outside Vercel.
- Missing identity secrets disable intake.
- Mocked Gemini requests enforce JSON/schema/output/timeout settings and filter thought text.
- Provider errors and truncated responses are rejected.

These mocked tests validate application behaviour, not live Gemini availability or Postgres concurrency. Actual Supabase schema execution, simultaneous budget admission, live extraction and browser review remain pending service setup.

Day 2 final checks: lint, type-check, all 40 tests and production build passed. Setup scripts successfully generated ignored local settings and exported the exact prompt/schema. Subsequent review-state edits were checked with lint, type-check and build. No live Gemini request was made.

Production HTTP fallback checks also passed with credentials absent: the manual report smoke suite still works, and `/api/intake` returns 503 without invoking a provider. Git confirmed `.env.local` is ignored. Supabase project creation, real SQL concurrency and live Gemini extraction remain pending configuration.

Free-only continuation: a fourteenth intake test proves the provider is never invoked without `GEMINI_FREE_TIER_CONFIRMED=true`. The final suite now has 41 passing tests, with lint/type-check/build passing. Supabase project creation and schema application succeeded; serial SQL assertions verified ten budget admissions plus an eleventh refusal, three minute-limit admissions plus a fourth refusal, and report round-trip. Every test write was rolled back and all three tables were confirmed empty afterward. These are real SQL tests through the connector, not local application connectivity or parallel concurrency tests. Live Gemini extraction is still pending; no model call has been made.

`tests/database-diagnostics.test.ts` adds three cases for known-code classification, nested network causes and exclusion of arbitrary potentially secret-bearing codes/messages. The suite now has 44 passing tests. This validates redaction, not a fix for the user's connection failure.

Subsequent integration verification on 2026-12-16: the local SSL diagnostic passed and found 3/3 required tables. The running app returned 201 for two report creations and 200 on their report routes. Independent Supabase SQL confirmed both report snapshots with baseline $480/month and optimised estimate $14.64/month. This establishes local app-to-hosted-database persistence for this path. Gemini generation, concurrent admission and the AI-review UI are still unverified.
