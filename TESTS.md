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

Validation on 2026-12-15: lint, TypeScript, all 14 tests across two files, and the production build passed using the installed tools' Node entrypoints. No browser or production database validation has been completed.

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

`tests/database-diagnostics.test.ts` adds three cases for known-code classification, nested network causes and exclusion of arbitrary potentially secret-bearing codes/messages. The suite now has 44 passing tests. These cases validate safe error reporting.

Integration verification on 2026-12-16: hosted report creation and retrieval passed through the app, with independent SQL confirming the saved snapshots ($480/month baseline and $14.64/month optimised estimate). Live Gemini generation, concurrent admission and AI-review UI verification remain pending.

## Day 3 additions

Run unit tests with `npm test`.

| File | Added cases |
| --- | --- |
| `tests/token-volume.test.ts` | Missing basis/period; 15M combined-token conversion and rounding; separate input/output totals; 30-day daily/weekly normalisation; invalid averages/totals and request bounds. |
| `tests/report-sharing.test.ts` | Trusted-origin construction and rejection of unsafe origins; honest baseline/zero-savings summaries; exclusion of contact fields. |
| `tests/lead.test.ts` | Consent/normalisation/length/bot-trap validation; free-tier send gate; shared-sender recipient gate; bounded idempotent plain-text sending; refusal/malformed-output/timeout handling. |
| `tests/intake.test.ts` | Clarification metadata validation and exclusion from the cost-engine workload. |
| `tests/sharing-smoke.cjs` | Production report rendering, copy/contact UI, OG/Twitter tags, PNG signature, unknown-report image 404, disabled AI intake, cross-origin denial and storage-unavailable lead fallback. |

For the sharing HTTP smoke test, run a production build/server on localhost:3100 with DATABASE_URL and GEMINI_API_KEY empty, both provider acknowledgements false, and APP_URL=http://localhost:3100; then run `node tests/sharing-smoke.cjs`. This isolates the test from live provider calls and hosted writes.

Hosted SQL checks passed for contact insertion, unique report/email rejection and serial 40/41 cap assertions in a transaction; all dummy writes were rolled back. RLS is enabled and anon/authenticated reads are denied. These are not parallel application tests. The earlier Day 2 live intake/report flow is verified; extended-schema extraction, browser clarification, live contact capture and inbox delivery remain pending.

Day 3 current verification: all 63 unit tests, lint, type-check and production build passed. Production sharing/fallback HTTP checks passed. These results do not establish live sender delivery or the new schema's provider acceptance.

Provenance regression: tests/intake.test.ts additionally covers metadata-only correction with null values preserved, a single reservation/provider call, and rejection of malformed values or unsupported labels during preparation.

Live integration verification on 2026-12-18: a manual 833-request report saved a $199.92 monthly baseline; independent hosted SQL confirmed the workload, baseline and provider-accepted email status. The report email arrived in the permitted account-owner inbox. This verifies that test recipient only; the token-helper interaction and deployed/public-recipient path remain unverified.

Production integration checkpoint on 2026-12-18: the deployed saved report rendered at https://tokolens.vercel.app/reports/770c7d22-cd3c-4064-9177-16a0e24d1a05; independent hosted SQL confirmed the $199.92 baseline, $3.04878 unrounded optimised amount and accepted email status. The test recipient confirmed receipt of the public link and opened the report. Lighthouse scores are not yet recorded.

## Deployed mobile Lighthouse — 2026-12-18

I ran Chrome DevTools Lighthouse 13.6.0 against the deployed saved report at `https://tokolens.vercel.app/reports/770c7d22-cd3c-4064-9177-16a0e24d1a05`. The audit used mobile navigation mode, emulated Moto G Power, Slow 4G and Chromium 159.0.0.0, captured at 22:34 IST. Scores were read from the completed DevTools report and verified against the saved lighthouse-report-mobile.json export.

| Category | Measured | Required | Result |
| --- | --- | --- | --- |
| Performance | 87 | 85 | Pass |
| Accessibility | 100 | 90 | Pass |
| Best Practices | 96 | 90 | Pass |
| SEO | 90 | Not specified | Informational |

FCP and LCP were 1.1s, Total Blocking Time 410ms, CLS 0 and Speed Index 4.4s. The audit flagged a browser console error and missing report meta description; these require inspection rather than an assumed cause. The run used the existing Chrome profile, not an extension-free controlled lab. Scores vary across runs and automated accessibility is not a substitute for keyboard/manual review. The separate homepage audit also passed: Performance 91, Accessibility 100, Best Practices 96 and SEO 100. Its export is lighthouse-home-mobile.json (22:37 IST).

Audit follow-up: both JSON exports identify /favicon.ico returning 404 as the console error. I added a reproducible icon and an HTTP smoke assertion for a successful ICO response. New production scores are not claimed before deploying the fix.

## Palette preference tests

Run npm test. tests/palette.test.ts adds seven cases: allowlisted palette/server default; early classic restoration; blocked or untrusted startup storage; isolated preference persistence and subscriber notification; write-failure current-tab fallback; cross-tab updates with unrelated keys ignored; and listener cleanup. The full suite now has 72 passing tests. The sharing HTTP smoke suite also asserts the default root attribute, accessible palette control and startup-script position before body content.
