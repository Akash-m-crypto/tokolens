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

Pending: real database integration, visual/browser checks for the new dashboard and actual AI-output validation. The existing draft schema tests do not replace tests for an implemented LLM intake endpoint.
