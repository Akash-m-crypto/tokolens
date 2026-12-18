# Service configuration

## Status — 2026-12-16

Supabase setup is complete on the free plan. Hosted report creation and retrieval are verified. Gemini key creation is complete; live intake verification is pending. Vercel deployment is pending.

## Server configuration

I keep local secrets in ignored `.env.local` and use server-only environment variables when deployed.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Encrypted Supabase Session pooler connection |
| `GEMINI_API_KEY` | Dedicated Gemini intake credentials |
| `RATE_LIMIT_SECRET` | HMAC secret for anonymous rate-limit identities |
| `GEMINI_FREE_TIER_CONFIRMED` | Explicit confirmation of a free-tier Google project; defaults to false |

I selected the Session pooler because Supabase documents a Postgres.js transaction-pooler pipelining caveat. The shared client uses SSL, one connection per warm instance, disabled prepared statements and bounded timeouts. `db/schema.sql` is the schema reference. The three tables have RLS with no anonymous policies and are accessed through server code.

## Free-only operation

I use free resources only and do not enable billing, paid add-ons or paid fallbacks. The Gemini acknowledgement records my configuration review; it cannot change Google's billing status. Missing configuration or exhausted allowance preserves manual entry.

The application's $5 UTC daily ledger is a defensive assignment ceiling, not an authorised spending budget. Each attempted intake reserves $0.48, admitting at most ten calls globally per day. Reservations remain consumed after uncertain failures. Full assumptions are recorded in `DAY_2_IMPLEMENTATION.md` and the budget implementation.

Before deployment, I still need to verify live free-tier intake and the complete review-to-report flow. Deployment must also verify hosted persistence and safe fallback behaviour.

## References

- [Supabase connections](https://supabase.com/docs/guides/database/connecting-to-postgres)
- [Supabase Postgres.js guidance](https://supabase.com/docs/guides/database/postgres-js)
- [Gemini billing and free-tier status](https://aistudio.google.com/docs/billing)
## Day 3 configuration status

Private lead storage setup is complete. A fresh database also needs `db/lead-schema.sql`. Sharing uses `APP_URL` (the exact deployed HTTPS origin). Optional server email uses `RESEND_API_KEY`, `RESEND_FROM`, `RESEND_TEST_RECIPIENT` for a shared test sender, and `EMAIL_FREE_TIER_CONFIRMED=false` until free-only configuration is confirmed. The shared Resend sender is account-owner-only; general delivery requires a verified domain. No paid plan is enabled. Live email and Vercel deployment remain pending.

## Day 4 verification status

Service setup is complete for the local account-owner email test. Inbox delivery and hosted report/contact persistence are verified. Vercel deployment remains pending; new production emails must use the deployed APP_URL. The shared test sender remains restricted to its permitted recipient.

Production deployment is complete at https://tokolens.vercel.app/. The production APP_URL is configured and a redeployment applied it. Public saved-report rendering and email-link delivery to the permitted test inbox are verified.
