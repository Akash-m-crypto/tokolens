# Local service setup

I keep secrets in ignored `.env.local` and use the same server-only variable names in Vercel. The ChatGPT Supabase connection manages projects if its action tools are available; it does not automatically configure my application's database connection.

## Supabase

1. Create a project named `tokolens` at https://supabase.com/dashboard under the intended organisation. Use the free plan if available; choose a region near the audience. Save the database password privately.
2. Run the complete `db/schema.sql` in the project's SQL Editor. It adds reports, rate-limit buckets and daily budget accounting with RLS and no anonymous policies.
3. Open Connect and select **Session pooler**, copying its URI exactly (normally port 5432). I chose this mode because Supabase documents a Postgres.js pipelining caveat with the shared transaction pooler. I use one encrypted connection per warm instance, prepared statements off, and short idle/connection timeouts. At higher scale I would evaluate a transaction-pooler-compatible driver.
4. Run `node scripts/init-local-env.cjs` once. It creates `.env.local` without overwriting an existing file and generates the rate-limit HMAC secret without printing it.
5. Put the real pooled URI in `DATABASE_URL`. Substitute the password locally and URL-encode reserved characters in the password component. Do not paste the URI, password or keys into chat, Git commits or screenshots.

## Gemini

Create a dedicated Gemini key through https://aistudio.google.com/api-keys and put it in `GEMINI_API_KEY` in `.env.local`. Check that this account can access `gemini-3.5-flash-lite`. Restart the dev server after editing environment variables.

I do not run a live request until the database schema, key and rate-limit secret are configured. A missing setting, unreachable database or exhausted allowance stops AI generation and preserves manual entry.

The configured paid model costs $0.30/M input and $2.50/M output tokens, including thinking, checked 2026-12-16 at https://aistudio.google.com/docs/models/gemini-3.5-flash-lite . I reserve $0.48 per attempted call: the full documented input/output model-limit bound is $0.4784128. This conservative ledger permits ten calls globally per UTC day, even though actual requests are smaller. Reservations are retained after timeouts and invalid output because those attempts may still be billed. The key must be dedicated to this application: independent use elsewhere is outside this ledger.

## Vercel

After local database and live intake checks pass, import the GitHub repository into Vercel with its Next.js preset. Set `DATABASE_URL`, `GEMINI_API_KEY` and `RATE_LIMIT_SECRET` as server variables. Deploy a preview, test report persistence and intake fallback, then prepare the submission deployment. Do not prefix these variables with `NEXT_PUBLIC_`.

Supabase: https://supabase.com/docs/guides/database/connecting-to-postgres and https://supabase.com/docs/guides/database/postgres-js . Gemini: https://aistudio.google.com/docs/structured-output and https://aistudio.google.com/docs/interactions-overview . These were checked 2026-12-16; a live integration remains pending.
