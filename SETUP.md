# Local service setup

I keep secrets in ignored `.env.local` and use the same server-only variable names in Vercel. The ChatGPT Supabase connection manages projects if its action tools are available; it does not automatically configure my application's database connection.

## Free-only checkpoint — 2026-12-16

I created `tokolens` in Mumbai under my selected organisation after Supabase quoted $0/month. Project dashboard: https://supabase.com/dashboard/project/ghqazlecuhylrfqfaihb . The project is healthy, the three tables are created and transaction-wrapped SQL assertions for budget limits, rate limits and report round-trip passed; all test writes were rolled back. The security advisor reports only the expected INFO notice for three RLS-enabled tables without anonymous policies. I deliberately access them through server code. Linter explanation: https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy .

My local pooled connection is verified: the SSL diagnostic found all three tables, the app saved and retrieved two reports, and independent SQL confirmed both hosted snapshots. My remaining setup is a Gemini key from a project with billing OFF and available free quota. I keep `GEMINI_FREE_TIER_CONFIRMED=false` until I verify that setup, then explicitly set it to true. This acknowledgement does not change Google's billing configuration. There is no paid fallback; if free quota is unavailable I use manual entry. The $5 ledger below is a defensive maximum from the assignment, not an authorised spending budget.

## Supabase

1. The free project is already created at the dashboard link above. I do not create another project or enable paid add-ons.
2. The schema is already applied. `db/schema.sql` remains the bootstrap reference for a fresh setup.
3. Open Connect and select **Session pooler**, copying its URI exactly (normally port 5432). I chose this mode because Supabase documents a Postgres.js pipelining caveat with the shared transaction pooler. I use one encrypted connection per warm instance, prepared statements off, and short idle/connection timeouts. At higher scale I would evaluate a transaction-pooler-compatible driver.
4. Run `node scripts/init-local-env.cjs` once. It creates `.env.local` without overwriting an existing file and generates the rate-limit HMAC secret without printing it.
5. Put the real pooled URI in `DATABASE_URL`. Substitute the password locally and URL-encode reserved characters in the password component. Do not paste the URI, password or keys into chat, Git commits or screenshots.

## Database troubleshooting

For a database connection failure, I run `node scripts/check-database.cjs` from the project directory in my normal terminal. I share only its safe output, not the URI or password. The report endpoint also prints an allowlisted failure code to the development terminal.

## Gemini

Create a dedicated Gemini key through https://aistudio.google.com/api-keys and put it in `GEMINI_API_KEY` in `.env.local`. Check that this account can access `gemini-3.5-flash-lite`. Restart the dev server after editing environment variables.

I do not run a live request until the database schema, key and rate-limit secret are configured. A missing setting, unreachable database or exhausted allowance stops AI generation and preserves manual entry.

The configured paid model costs $0.30/M input and $2.50/M output tokens, including thinking, checked 2026-12-16 at https://aistudio.google.com/docs/models/gemini-3.5-flash-lite . I reserve $0.48 per attempted call: the full documented input/output model-limit bound is $0.4784128. This conservative ledger permits ten calls globally per UTC day, even though actual requests are smaller. Reservations are retained after timeouts and invalid output because those attempts may still be billed. The key must be dedicated to this application: independent use elsewhere is outside this ledger.

## Vercel

After local database and live intake checks pass, use a free hosting plan only and import the GitHub repository into Vercel with its Next.js preset. Set `DATABASE_URL`, `GEMINI_API_KEY`, `RATE_LIMIT_SECRET` and the explicit `GEMINI_FREE_TIER_CONFIRMED` acknowledgement as server variables. Deploy a preview, test report persistence and intake fallback, then prepare the submission deployment. Do not prefix secrets with `NEXT_PUBLIC_`. I do not enable paid plans or add-ons.

Supabase: https://supabase.com/docs/guides/database/connecting-to-postgres and https://supabase.com/docs/guides/database/postgres-js . Gemini: https://aistudio.google.com/docs/structured-output and https://aistudio.google.com/docs/interactions-overview . These were checked 2026-12-16; a live integration remains pending.
