# Day 3 implementation — 2026-12-17

I focused on the token/request confusion found in my live test, then added sharing previews and private contact capture. I used ChatGPT/Codex assistance and reviewed the implementation and its limits. Supabase setup is complete; routine setup steps are not part of this engineering journal.

## Token-volume review

| Function/module | Change and reason |
| --- | --- |
| `extractedLineSchema` | I added optional `tokenUsage` context: total tokens, input/output basis and usage period. Unknown basis or period stays null. Optionality preserves compatibility with earlier intake responses. |
| `intakePrompt` | I explicitly distinguish 15M tokens from requests and ask for the stated basis and period without guessing. `PROMPTS.md` contains the generated full prompt/schema. |
| `estimateMonthlyRequests()` | I divide a confirmed total by the relevant average tokens per request, normalise daily/weekly volumes to a disclosed 30-day month, and show the exact estimate alongside the rounded whole count. Invalid or unsupported volumes are rejected. |
| `TokenVolumeReview` | I present the total, basis and period as editable fields. Nothing updates the request count until the user accepts the displayed estimate. This is deterministic arithmetic, not another model call. |
| `BrowserWorkloadForm` | I show the helper for missing requests or detected totals. Applying an estimate uses the existing update path, which resets review confirmation and preserves valid draft values. |
| `calculateReport()` assumptions | I disclose that monthly requests may be estimates from token averages. The cost engine still receives only the reviewed structured workload; raw clarification context is not added to public snapshots. |

For the original example, 15,000,000 combined monthly tokens divided by 18,000 tokens/request is about 833.33 requests. The helper offers 833 as an explicitly rounded estimate. Neither the combined basis nor the monthly period is assumed when absent.

## Sharing

| Function/module | Change and reason |
| --- | --- |
| `appUrl()` / `reportLink()` | I build links from a configured origin or Vercel's deployment URL rather than an incoming Host header. Credentials, paths and insecure public origins are rejected. |
| `reportShareSummary()` | I generate estimate-only text from saved figures, keep baseline-only reports distinct, and do not invent savings for efficient setups. Lead records are never read. |
| `generateMetadata()` / layout metadata | I added Open Graph/Twitter cards, an explicit metadata base, and noindex directives. Noindex discourages indexing; the UUID link remains public, not authenticated. |
| `opengraph-image` | I render a 1200×630 PNG with the saved savings figure, or baseline spend for old reports. Missing reports return 404. |
| `ShareReport` | I copy the current report URL and explain that anyone with it can view the estimate. Clipboard refusal gives a manual-copy instruction. |

## Private contact capture and email

| Function/module | Change and reason |
| --- | --- |
| `leadSchema` | I validate and normalise email, limit optional company/role/spend fields, require consent and reject filled bot-trap fields. Price-alert interest and consultation requests are separate optional choices. |
| `captureLead()` | I write contacts to a separate private table after atomic rate-limit admission. A unique report/email pair suppresses duplicate sends. The transaction's consistent bucket order reduces deadlock risk. |
| `recordEmailStatus()` | I track pending, provider-accepted, unavailable or failed email state without placing contacts in public snapshots. Provider acceptance does not establish inbox delivery. |
| Lead route `POST()` | I enforce the configured origin, request length, schema, report existence and high-savings consultation eligibility. Responses contain no lead records or provider bodies. |
| `emailMode()` / `sendReportEmail()` | I added a direct, server-only Resend adapter with a 10-second timeout, plain text, an idempotency key and no automatic retries. Missing configuration or free-tier acknowledgement disables sending. Shared test senders are restricted to the configured account-owner email. |
| `ReportLeadForm` | I request email only after results. Optional details remain collapsed. Consent explains storage and the report email; future alerts and fictional-company follow-up are labelled honestly. Failed email does not hide the existing report link. |
| `db/lead-schema.sql` | I added private `leads` and `lead_rate_limits` tables with RLS and explicit revocation of anonymous/authenticated privileges. Existing report snapshots are unchanged. |

Limits are five requests per hour and ten per UTC day per hashed IP identity, three per recipient per day, and 40 globally per day/1,000 per month. The counters also bound storage when email is disabled. Outside Vercel, the existing identity adapter conservatively shares one development bucket. The global limits must cover a dedicated email integration; unrelated use of the same provider account is outside these counters.

I retain counter reservations after uncertain failures. Duplicate submissions can consume a counter but cannot trigger another email for the same report/address. Automatic retries and price-change email jobs are not implemented. Consent records do not verify ownership of the entered inbox; the caps reduce unsolicited-email risk but are not proof of identity.

## Verification and remaining limits

The production HTTP checks passed for report rendering, contact/copy UI, OG/Twitter tags, PNG generation, missing-image 404, disabled intake and safe lead failures. The isolated checks disabled external AI/email calls. Real Supabase transaction checks exercised insertion, duplicate rejection and serial 40/41 cap behaviour, then rolled back all dummy writes. RLS is enabled and anonymous/authenticated reads are denied; warning-level security/performance/health checks returned no issues.

I have not yet verified the extended Gemini schema in a new live request, the browser interaction with its helper, contact capture through the app against hosted storage, inbox delivery, concurrent lead admission under load or a deployed Vercel URL. The original Day 2 extraction-to-report path was verified live. Resend's shared sender only supports the account owner; arbitrary-recipient delivery needs a verified domain. I will not enable a paid plan or claim that public delivery works before it is tested.

References: [Resend test-sender restriction](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain), [send-email API](https://resend.com/docs/api-reference/emails/send-email), [API authentication/headers](https://resend.com/docs/api-reference/introduction), [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security). Checked 2026-12-17.

## Live provenance correction

A live attempt returned a custom validation issue at `workloads.0.inferred`, establishing that at least one null field was also labelled inferred. The raw response was not retained, so I do not claim which specific field it was. I added `prepareIntakeReview()` to validate the full structural schema first, remove only inferred labels whose values are null, and then apply the original strict final schema. Unknown values remain blank; numeric strings, unsupported IDs/labels, bad bounds and extra fields still fail. `runIntake()` uses this preparation step without another provider call. Direct `validateIntakeOutput()` remains strict for external consumers. I also clarified the prompt with an explicit null-versus-conversion example.

The constructed regression reproduces this class of metadata contradiction with unknown monthly requests and 15M-token context. A second regression proves that label repair cannot admit invalid values. The existing review banner already identifies missing fields; accepting a request estimate still requires a separate user action and final review confirmation.

## Contact confirmation state

Live extraction, report persistence and contact capture succeeded. Email delivery remains pending. I replaced the disabled post-submit contact form with a saved confirmation and a copy-link action in `ReportLeadForm`, so a completed request no longer resembles an ongoing submission. Error responses keep the editable form available; provider-acceptance language remains separate from delivery. This presentation change is checked with lint and TypeScript; browser confirmation is pending.
