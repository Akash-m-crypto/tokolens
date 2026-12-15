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

Pending: route/API failures, database integration, browser happy path, actual AI-output validation and compatible-lever scenarios.
