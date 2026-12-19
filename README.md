# TokoLens by Meterline

I am building TokoLens as an independent LLM API cost audit for technical founders and engineering leads. It compares manually entered workloads against sourced pricing and task tiers, then saves a report with a verdict, an incremental savings chart and expandable evidence.

## Current status

This is a working assignment in progress. Nineteen models cover six providers; DeepSeek has only two distinct current models, an explicit exception to the requested three per provider. Replacement, caching, batch, routing and an illustrative Meterline offer are calculated deterministically. Task tiers and token volumes are planning assumptions, not proof of replacement quality. The original Gemini intake-to-report flow and hosted report persistence are verified. Token-volume clarification, private lead capture/protection, dynamic sharing previews and a bounded Resend adapter are implemented. The extended intake schema, hosted contact capture and report-email delivery to the permitted test inbox are verified. The token-helper interaction, Vercel production deployment and report-email delivery with a public link are verified. Mobile Lighthouse passed the required thresholds on the homepage (91/100/96) and saved report (87/100/96); final submission checks remain in progress. Arbitrary-recipient email still requires a verified sender domain.

## Quick start

Use Node.js 24 and npm. Run `npm ci`, `npm run dev`, then open http://localhost:3000. The committed lockfile pins the dependency installation.

Validation: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

No service credentials are required for manual local reports. Reports are stored in `.data/reports` and draft inputs in browser localStorage. AI intake requires server credentials and protection storage; manual reports remain usable without them. Local report URLs are not internet-shareable.

For durable deployment, create a Postgres database, execute `db/schema.sql` and `db/lead-schema.sql`, and set server-only `DATABASE_URL` using `.env.example`. Import the repository into Vercel using the Next.js preset and set DATABASE_URL there. Local file persistence deliberately refuses writes on Vercel. Supabase report persistence and lead-schema checks are verified; public email delivery requires a verified sender.

## Decisions

1. I chose Next.js with TypeScript because it keeps UI, server validation and reports in one application.
2. I implemented deterministic calculations before AI intake so the app can work independently of an LLM.
3. I use sourced prices and explicit task-tier judgments instead of brand-wide rankings; unverified discounts receive zero savings. Input scope is capped at 100,000 input and 16,000 output tokens/request until long-context pricing is supported.
4. I preserve inputs and pricing evidence in saved snapshots so catalogue updates do not silently change shared reports.
5. I use local files for development without accounts and a Postgres adapter for production storage. This is explicitly a development fallback.

## Submission assets — pending

- Live URL: [tokolens.vercel.app](https://tokolens.vercel.app/).
- Demo video: not recorded.
- Screenshots: capture at least three after browser validation.
- Validation: lint, type-check, 27 unit/regression tests, production build and production HTTP report creation/reload checks passed on 2026-12-15 via direct Node entrypoints. I manually confirmed draft persistence in the baseline milestone. See TESTS.md for current validation; production visual/performance checks and remote CI still need verification.

See BUILD_LOG.md for actual progress and TESTS.md for the current test inventory.

## Day 2 implementation

I use Gemini 3.5 Flash-Lite only to extract fields. I require review before calculation and keep manual input available on failure. Live intake requires server-only DATABASE_URL, GEMINI_API_KEY and RATE_LIMIT_SECRET. SETUP.md records service status and configuration requirements. DAY_2_IMPLEMENTATION.md explains each new function and its trade-offs. PROMPTS.md is exported from the actual prompt/schema definitions.

Free-only constraint: I created the Supabase project at its quoted $0/month, applied the schema and verified serial SQL limit/report assertions with test writes rolled back. I keep GEMINI_FREE_TIER_CONFIRMED=false until I verify that the key's Google project has billing disabled and free quota. No paid fallback is used. The Day 2 suite finished at 49 tests and the original live intake/report path passed. Day 3 validation is recorded in TESTS.md.

## Sharing and contact configuration

Set APP_URL to the deployed HTTPS origin. Contact capture requires the private lead schema and RATE_LIMIT_SECRET. Optional email uses RESEND_API_KEY, RESEND_FROM, RESEND_TEST_RECIPIENT for a shared test sender, and EMAIL_FREE_TIER_CONFIRMED; see .env.example. The shared sender can only email the account owner. General recipient delivery requires a verified domain. No paid plan is enabled or required by the code. Email failures preserve the report and explicitly offer its link.

## Colour palettes

The header switches between the approved Can Can/Pigeon Post palette and the original beige/green palette. The choice persists in browser storage and is restored before content appears. Pastel is the first-visit default. See PALETTE_SWITCHER.md for implementation decisions and validation. The older Lighthouse exports predate this control and must be rechecked after deployment.
