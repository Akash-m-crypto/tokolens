# TokoLens by Meterline

I am building TokoLens as an independent LLM API cost audit for technical founders and engineering leads. It compares manually entered workloads against sourced pricing and task tiers, then saves a report with a verdict, an incremental savings chart and expandable evidence.

## Current status

This is a working assignment in progress. Nineteen models cover six providers; DeepSeek has only two distinct current models, an explicit exception to the requested three per provider. Replacement, caching, batch, routing and an illustrative Meterline offer are calculated deterministically. Task tiers and token volumes are planning assumptions, not proof of replacement quality. AI intake, review and conservative intake protections are implemented with automated coverage, pending live service verification. Email, lead capture/protection, social previews and production deployment remain outstanding.

## Quick start

Use Node.js 24 and npm. Run `npm ci`, `npm run dev`, then open http://localhost:3000. The committed lockfile pins the dependency installation.

Validation: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

No service credentials are required for manual local reports. Reports are stored in `.data/reports` and draft inputs in browser localStorage. AI intake now has a server endpoint, validation, review and conservative shared spending controls, but live service verification remains pending. Local report URLs are not internet-shareable.

For durable deployment, create a Postgres database, execute `db/schema.sql`, and set server-only `DATABASE_URL` using `.env.example`. Import the repository into Vercel using the Next.js preset and set DATABASE_URL there. Local file persistence deliberately refuses writes on Vercel. Database integration has not yet been exercised against a live database.

## Decisions

1. I chose Next.js with TypeScript because it keeps UI, server validation and reports in one application.
2. I implemented deterministic calculations before AI intake so the app can work independently of an LLM.
3. I use sourced prices and explicit task-tier judgments instead of brand-wide rankings; unverified discounts receive zero savings. Input scope is capped at 100,000 input and 16,000 output tokens/request until long-context pricing is supported.
4. I preserve inputs and pricing evidence in saved snapshots so catalogue updates do not silently change shared reports.
5. I use local files for development without accounts and a Postgres adapter for production storage. This is explicitly a development fallback.

## Submission assets — pending

- Live URL: not deployed.
- Demo video: not recorded.
- Screenshots: capture at least three after browser validation.
- Validation: lint, type-check, 27 unit/regression tests, production build and production HTTP report creation/reload checks passed on 2026-12-15 via direct Node entrypoints. I manually confirmed draft persistence in the baseline milestone. New-dashboard visual checks, real database integration and remote CI remain unverified.

See BUILD_LOG.md for actual progress and TESTS.md for the current test inventory.

## Day 2 setup and walkthrough

I use Gemini 3.5 Flash-Lite only to extract fields. I require review before calculation and keep manual input available on failure. Live intake requires server-only DATABASE_URL, GEMINI_API_KEY and RATE_LIMIT_SECRET; `node scripts/init-local-env.cjs` creates ignored local settings with a random HMAC secret. Follow SETUP.md for the Supabase Session pooler, SQL schema and eventual Vercel configuration. DAY_2_IMPLEMENTATION.md explains each new function and its trade-offs. PROMPTS.md is exported from the actual prompt/schema definitions.

Free-only constraint: I created the Supabase project at its quoted $0/month, applied the schema and verified serial SQL limit/report assertions with test writes rolled back. I keep GEMINI_FREE_TIER_CONFIRMED=false until I verify that the key's Google project has billing disabled and free quota. No paid fallback is used. The final Day 2 suite has 41 passing tests plus lint/type-check/build; local app-to-database and live Gemini verification remain pending private configuration.
