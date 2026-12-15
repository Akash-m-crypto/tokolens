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

No LLM calls exist yet. Future intake must enforce length limits, timeouts, output bounds, per-IP durable rate limits and atomic worst-case budget reservation before each request. Fail closed when budget accounting is unavailable; manual calculations remain available. Do not deploy the intake endpoint before this exists.

## 10,000 reports/day

Use pooled database connections, indexed UUID lookups, durable distributed abuse controls and retention rules. Measure traffic bursts, report size and database latency before adding infrastructure. Cache immutable public reports and social previews after assessing privacy requirements. Keep lead records separate. Add email retries with idempotency and budget-safe intake concurrency limits.
