# TokoLens by Meterline

TokoLens is an independent LLM API cost audit for technical founders and engineering leads. It compares manually entered workloads against sourced pricing and task tiers, then saves a report with a verdict, an incremental savings chart and expandable evidence.

## Current status

Optimisation milestone, not a complete assignment submission. Nineteen models cover six providers; DeepSeek has only two distinct current models, an explicit exception to the requested three per provider. Replacement, caching, batch, routing and an illustrative Meterline offer are calculated deterministically. Task tiers and token volumes are planning assumptions, not proof of replacement quality. AI intake, email, lead capture, abuse controls, social previews and production deployment remain outstanding.

## Quick start

Use Node.js 24 and npm. Run `npm ci`, `npm run dev`, then open http://localhost:3000. The committed lockfile pins the dependency installation.

Validation: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

No environment variables or LLM keys are required for the local baseline preview. Reports are stored in `.data/reports` and draft inputs in browser localStorage. Local report URLs are not internet-shareable.

For durable deployment, create a Postgres database, execute `db/schema.sql`, and set server-only `DATABASE_URL` using `.env.example`. Import the repository into Vercel using the Next.js preset and set DATABASE_URL there. Local file persistence deliberately refuses writes on Vercel. Database integration has not yet been exercised against a live database.

## Decisions

1. Next.js with TypeScript keeps UI, server validation and reports in one application.
2. Deterministic calculations precede AI intake so the app can work independently of an LLM.
3. Sourced prices and explicit task-tier judgments replace brand-wide rankings; unverified discounts receive zero savings. Input scope is capped at 100,000 input and 16,000 output tokens/request until long-context pricing is supported.
4. Reports freeze inputs and pricing evidence rather than changing silently with catalogue updates.
5. Local files make the first slice usable without accounts; a Postgres adapter provides the production storage path. This is explicitly a development fallback.

## Submission assets — pending

- Live URL: not deployed.
- Demo video: not recorded.
- Screenshots: capture at least three after browser validation.
- Validation: lint, type-check, 27 unit/regression tests, production build and production HTTP report creation/reload checks passed on 2026-12-15 via direct Node entrypoints. Akash manually confirmed draft persistence in the baseline milestone. New-dashboard visual checks, real database integration and remote CI remain unverified.

See BUILD_LOG.md for actual progress and TESTS.md for the current test inventory.
