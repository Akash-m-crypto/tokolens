# Day 2 implementation notes

I added plain-English intake with ChatGPT/Codex assistance. I am responsible for reviewing the code and understanding its trade-offs. These notes explain the implementation; live service verification is recorded separately from automated checks.

| Function or module | What I changed and why |
| --- | --- |
| `extractedLineSchema` / `intakeResultSchema` | I validate up to three extracted workloads with nullable fields, exact model IDs, bounded numbers and explicit inferred-field labels. Null means unknown rather than zero. |
| `intakeRequestSchema` | I trim and bound the description to 10–3,000 characters before reservation or generation. |
| `validateIntakeOutput()` | I parse JSON and validate it on the server; provider JSON mode alone cannot establish business validity. |
| `toReviewWorkloads()` | I convert unknown values into blank/invalid form fields so they require completion before costing. I do not invent token counts. |
| `intakePrompt` / `intakeJsonSchema` | I send the actual model catalogue and a generated schema. The instructions permit extraction, not recommendations or cost calculations. `PROMPTS.md` contains the full generated definitions. |
| `database` | I share one server-only Postgres client between reports and protection counters, with SSL required, pool size one and prepared statements off. I selected the Session pooler because the installed driver's documented transaction-mode pipelining caveat needs avoiding. |
| `intakeIdentity()` | I HMAC-hash the trusted Vercel client IP. Outside Vercel I use one conservative shared bucket rather than trusting arbitrary forwarded headers. Raw IPs are not stored. |
| `reserveIntakeAllowance()` | I update minute/day rate counters and the global UTC budget in one transaction. Conditional UPSERTs enforce limits under concurrent calls. Refusal rolls the transaction back. A failed transaction prevents generation. This still needs live database concurrency verification. |
| `IntakeUnavailable` | I carry an expected HTTP status and a safe message without leaking provider responses, keys or connection strings. |
| `generateIntake()` | I call a fixed Gemini model using server credentials, schema-constrained JSON, a 20-second timeout and bounded output. I reject provider errors, missing text and truncated results. I request no paid tools and perform no automatic retries. |
| `runIntake()` | I validate input, reserve once, generate once, then validate output. This order prevents generation after budget refusal and keeps the maths outside AI. |
| Intake route `POST()` | I expose the orchestration through a server endpoint and return safe failure messages that lead users to manual entry. |
| `IntakeEntry` / `extract()` | I added the initial description form, a 25-second browser timeout, review transition and manual fallback. The description is not stored in public reports. |
| `WorkloadForm` / `BrowserWorkloadForm` | I accept extracted prefill and provenance, add explicit missing-value options and require review confirmation before calling the existing report endpoint. The original manual path remains usable. |
| `removeWorkload()` / edit handling | I keep provenance aligned when removing a workload and reset review confirmation after edits. I save complete reviewed values on submission, including when no individual field needed editing. |
| `saveReport()` / `loadReport()` | I retained report snapshot behaviour while moving connection creation into the shared database module. |
| Schema tables | I added daily budget and rate-limit tables with constraints, RLS and no anonymous policies. I did not add login or expose these tables to browser clients. |
| Local setup script | I generate a local HMAC secret and create ignored settings only if absent; existing credentials are never overwritten or printed. |
| Prompt export script | I compile the local prompt/schema definitions for documentation only. It does not call Gemini or read secrets. |
| Styling and page wiring | I added a description textarea, manual-entry option and review-confirmation styles while keeping the report structure intact. |

## Main trade-offs

I deliberately use a conservative $0.48 reservation for each attempted intake call. With a $5 UTC daily ledger, at most ten calls are admitted globally. Actual cost should be lower under the much smaller request limits, but I do not recycle reservations after uncertain failures. More precise token accounting could improve utilisation later.

My rate limits are three requests per minute and ten per UTC day per hashed identity. Existing deployments outside Vercel share one bucket until a trusted proxy adapter is configured. Changing the HMAC secret must be deliberate because it changes identity buckets, while the global budget is unchanged.

I have not claimed a live provider call, applied Supabase migration or working Vercel deployment until those operations are actually verified. Mocked provider tests check control flow and response handling, not provider availability or SQL concurrency.

## Verified hosted setup

I created the Supabase project at its quoted $0/month and applied `create_reports_and_intake_protections`. Budget admission limits, rate admission limits and a report round-trip were checked in a real database transaction and rolled back. This is serial SQL verification, not a concurrent application integration test. The three tables intentionally have RLS and no anonymous policies; the security advisor reported only the expected INFO notices.

I added `GEMINI_FREE_TIER_CONFIRMED`, default false, after choosing free resources only. Both the intake route and provider adapter stop without that acknowledgement. It records my confirmation of a billing-disabled Google project; it cannot turn a billed key into a free key. No paid fallback is implemented.

## Diagnosing the first local database save failure

The app loaded but `/api/reports` returned 503. I added `databaseDiagnostic()` to classify allowlisted database/network/TLS codes without printing driver messages, query values or connection URIs. The report route now logs that safe code while preserving its generic public error.

I added `scripts/check-database.cjs` as a read-only local diagnostic. It loads ignored settings, checks structural connection fields, attempts `SELECT 1` and counts the three expected tables. It does not print the password or URI, modify the database or invoke Gemini. Tests cover known codes, nested causes and rejection of arbitrary strings that could contain credentials. The underlying local connection failure is not marked fixed until the diagnostic runs successfully in the user's normal terminal.
