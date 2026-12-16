# Architecture

## Implemented first slice

```mermaid
flowchart TD
    A[Manual workload form] --> B[Browser schema validation]
    B --> C[Server schema validation]
    C --> D[Deterministic baseline engine]
    D --> E[Immutable report snapshot]
    E --> F[Postgres or local development files]
    F --> G[Report with expandable evidence]
```

The browser persists the draft and submits only structured usage. The server ignores no invalid fields: the strict schema rejects them. The engine attaches a copy of the rates, evidence URL and assumptions to each snapshot. UUID report routes render snapshots server-side. No lead details or raw conversation content are collected in this slice.

## Planned intake flow

Description → bounded server LLM call → schema validation → editable review with inferred values marked → explicit user confirmation → existing calculation pipeline. Manual entry remains available on any AI failure.

## Stack reasoning

Next.js and TypeScript share types across forms and server code and support report metadata later. Zod enforces runtime input contracts. Postgres is the durable store; no public table policy is granted. The server connection must use a role that can access reports. Never expose the database URL to the browser.

## Cost and latency

The deterministic optimiser retains the baseline engine for old reports and attaches an optional optimisation snapshot to new reports. Task thresholds filter candidates; retaining the current model remains a reference option. Each candidate accounts for its own cache reads/writes and disjoint batch traffic. Routing compares an easy-model share with retained original-model traffic. Report chart contributions telescope from baseline to final cost, including any negative model-change contribution. Meterline is shown separately and is not stacked onto existing contract discounts. Historical baseline-only reports remain unchanged.

The intake endpoint enforces length limits, timeouts, output bounds, shared rate counters and a worst-case reservation before generation. Missing settings or unavailable protection storage disable AI intake; manual calculations remain available. A live request has not yet been verified.

Day 2 implementation: I added a Gemini endpoint with a 3,000-character description limit, generated JSON schema, 4,096-token output setting and 20-second timeout. I validate output again and require editable review before invoking the deterministic report pipeline. The Postgres transaction atomically admits rate counters and a $0.48 global budget reservation. UTC limits are three calls/minute and ten/day per hashed identity, with at most ten globally under the conservative $5 ledger. I retain reservations for uncertain failures. This code has automated coverage; live database and provider verification remain pending.

## 10,000 reports/day

Use pooled database connections, indexed UUID lookups, durable distributed abuse controls and retention rules. Measure traffic bursts, report size and database latency before adding infrastructure. Cache immutable public reports and social previews after assessing privacy requirements. Keep lead records separate. Add email retries with idempotency and budget-safe intake concurrency limits.
