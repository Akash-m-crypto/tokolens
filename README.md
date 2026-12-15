# TokoLens by Meterline

TokoLens is an independent LLM API cost audit for technical founders and engineering leads. The first milestone accepts manually entered workloads, validates them, calculates a transparent monthly baseline, and saves a report with an honest baseline-only verdict.

## Current status

Source scaffold, not a complete assignment submission. One officially sourced Google model is included to establish the engine. Optimisation, the required six-provider catalogue, AI intake, email, lead capture, rate limiting, social previews and production deployment remain outstanding. No savings or model-quality superiority is claimed.

## Quick start

Use Node.js 24 and npm. Run `npm install`, `npm run dev`, then open http://localhost:3000. Once a package-lock.json has been generated, commit it and use `npm ci` thereafter.

Validation: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

No environment variables or LLM keys are required for the local baseline preview. Reports are stored in `.data/reports` and draft inputs in browser localStorage. Local report URLs are not internet-shareable.

For durable deployment, create a Postgres database, execute `db/schema.sql`, and set server-only `DATABASE_URL` using `.env.example`. Import the repository into Vercel using the Next.js preset and set DATABASE_URL there. Local file persistence deliberately refuses writes on Vercel. Database integration has not yet been exercised against a live database.

## Decisions

1. Next.js with TypeScript keeps UI, server validation and reports in one application.
2. Deterministic calculations precede AI intake so the app can work independently of an LLM.
3. One researched model precedes broad catalogue expansion; placeholders are not presented as real prices.
4. Reports freeze inputs and pricing evidence rather than changing silently with catalogue updates.
5. Local files make the first slice usable without accounts; a Postgres adapter provides the production storage path. This is explicitly a development fallback.

## Submission assets — pending

- Live URL: not deployed.
- Demo video: not recorded.
- Screenshots: capture at least three after browser validation.
- Validation: dependencies installed by Arpit; lint, type-check, 14 tests and production build passed on 2026-12-15 via direct Node entrypoints. Remote CI and browser behaviour still need verification. Commit the generated lockfile with this fix.

See BUILD_LOG.md for actual progress and TESTS.md for the current test inventory.
