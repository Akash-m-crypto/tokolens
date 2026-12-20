# Build log

**Total hours worked:** Approximately 18 hours across December 15–20, 2026. I reconstructed the daily allocation as approximately 3 hours per day; these are estimates rather than timer records. This revises my earlier Day 1 estimate.

## Day 1 — 2026-12-15
**Hours worked:** Approximately 3 hours.
**Shipped today:** I chose the TokoLens name, a minimal report flow, Next.js/TypeScript and an independent cost-audit positioning. With ChatGPT/Codex assistance, I developed the manual workload form, validation, baseline engine, report snapshots, tests and CI configuration. Repository setup was completed. I checked the baseline calculations and confirmed that edited values survive a page refresh. The project now includes 19 models across six providers, optimisation scenarios, a verdict, a waterfall chart and expandable evidence.
**Learned:** Recommendations need task-specific evidence rather than provider-wide rankings. I also learned why cache writes, cold requests and batch traffic must be accounted for separately: synchronous caching can sometimes cost less than batch processing. The original effect-based draft restoration triggered a lint error; the revised implementation uses hydration-aware mounting, lazy initialisation and event-driven persistence.
**Stuck on:** Production database integration, AI intake, email/lead capture, abuse controls and customer interviews remain unfinished. I still need to review the new dashboard visually. DeepSeek currently lists only two distinct API models, so I documented that exception instead of adding a fictional third model.
**Tomorrow:** I plan to review the dashboard, implement bounded AI intake, arrange the three customer conversations and connect durable storage before deployment.

Validation recorded today: lint, type-check, 27 unit/regression tests, production build and HTTP report-creation/reload checks passed through direct Node entrypoints in the development environment. Those checks do not establish that production database integration or remote CI works. My manual baseline checks confirmed $480/month at 40,000 requests and $148.14/month at 12,345 requests with the supplied token counts.

I will record later days as the work happens and fill in my actual hours before submission.

## Day 2 — 2026-12-16
**Hours worked:** Approximately 3 hours.
**Shipped today:** I added Gemini intake orchestration, nullable output validation, inferred-field labels, editable form prefill and explicit review before costing. I added shared Postgres rate/budget accounting and a safe manual fallback. Supabase setup was completed on the free plan, and hosted report persistence was verified. I also added a full prompt/schema exporter.
**Learned:** Missing token counts must remain unknown rather than becoming zero. Provider JSON output still needs server validation. A reservation must precede generation, and uncertain failures must retain the reservation. The installed Postgres.js runtime and Supabase documentation exposed a transaction-pooler/pipelining caveat, so I selected the Session pooler for this implementation.
**Stuck on:** The original live Gemini extraction, editable review and saved-report path passed by the end of the day. Missing monthly usage context exposed a review UX gap. Simultaneous SQL admission, email and deployment remain unverified.
**Tomorrow:** After service setup, I plan to verify the complete description-to-report flow, production persistence and abuse behaviour, then proceed toward email, sharing previews and Vercel deployment. I will revise this plan as today's work continues.

Final Day 2 checkpoint: lint, type-check, 44 tests and production build passed. Review-state edits passed lint/type-check/build again. HTTP checks confirmed manual report creation/reload and a safe 503 from intake without credentials. The local settings file is ignored by Git. I have not marked live integrations or the full day's goals complete.

Free-only continuation: I added an explicit free-tier setup acknowledgement that defaults to false. It prevents provider calls until I confirm the Google project's billing is off and free quota is available. The ledger is a conservative safety ceiling, not permission to spend. Supabase's security advisor found the expected INFO-only no-policy notices for the private server-accessed tables.

## Day 3 — 2026-12-17
**Hours worked:** Approximately 3 hours.
**Shipped today:** I added token-total clarification with explicit period/basis confirmation, a deterministic rounded request estimate, report link copying, dynamic OG/Twitter previews, private lead storage, contact-form protections and a bounded Resend adapter. Supabase lead setup is complete. Production HTTP and rolled-back SQL checks passed; the implementation walkthrough records each function and its purpose.
**Learned:** A valid blank field still needs a useful explanation. Token totals and requests are different units, so conversion needs an explicit period and denominator. Provider email acceptance is different from inbox delivery, and a free shared sender is restricted to the account owner.
**Stuck on:** Extended Gemini extraction and hosted contact capture are now verified live. The token-helper interaction still needs review because the latest report used a manually entered request volume. Email configuration is prepared, but inbox delivery remains unverified. The shared test-sender recipient restriction worked as intended. Customer conversations and submission assets remain outstanding.
**Tomorrow:** I plan to verify delivery to the permitted test inbox, validate the token-helper flow with realistic inputs, prepare Vercel deployment and check mobile accessibility/performance.

End-of-day checkpoint: 65 unit tests, lint, TypeScript and the production build passed. Sharing/fallback HTTP checks and hosted contact persistence passed. Email delivery, browser confirmation of the request estimate and deployed verification remain pending; I have not marked the full assignment complete.

## Day 4 — 2026-12-18
**Hours worked:** Approximately 3 hours.
**Shipped today:** I verified the manual report-to-email path with a realistic 833-request workload. The saved baseline is $199.92/month, the hosted contact record reports provider acceptance, and the report email arrived in my permitted test inbox. No application code changed for this verification checkpoint.
**Learned:** Provider acceptance and actual inbox arrival are separate checks; both are now confirmed for this test. Local report links still need a public deployment origin before other people can open them.
**Stuck on:** The token-helper interaction now passed live: I accepted 833 estimated requests and generated the expected report. Vercel production deployment, public saved-report rendering and report-email delivery with the production URL are now verified. Mobile Lighthouse and final submission checks remain pending. Arbitrary-recipient email needs a verified sender domain; customer conversations and submission assets remain outstanding.
**Tomorrow:** I plan to finish deployment validation and submission evidence. I will update this entry as today's remaining checks progress.

Token-helper verification: accepting the rounded 833-request estimate produced a $199.92 monthly baseline, about $3.05 optimised spend and $196.87 potential monthly savings. Annual savings use unrounded engine values. Deployment remains the next step.

Production checkpoint: deployed to https://tokolens.vercel.app/ on the Hobby plan. I verified the public saved report and receipt/opening of a production report-email link. The report shows a $199.92 baseline and $3.04878 unrounded optimised monthly estimate. This confirms the permitted test recipient only; unrestricted email is not claimed.

Mobile Lighthouse checkpoint: the homepage scored 91/100/96 and the saved report 87/100/96 for Performance/Accessibility/Best Practices. Both meet the brief's thresholds; raw JSON audits are saved. I added a reproducible favicon to address the 404 found in both audits. The fix still needs deployment, and manual accessibility/submission evidence remains incomplete.

Palette experiment: I prepared a Can Can/Pigeon Post theme with supporting Blossom, Mandy's Pink and Bermuda Grey accents on design/pastel-theme. The baseline main branch retains the green palette. Lint, build and isolated HTTP checks passed; visual acceptance and new deployed Lighthouse scores remain pending.

## Day 5 — 2026-12-19
**Hours worked:** Approximately 3 hours.
**Shipped today:** I refined the isolated palette experiment so Can Can and Pigeon Post form the full-page canvas, with light content panels and the other colours as supporting accents. I updated the share-image background and darkened text/focus colours for readability on the stronger canvas.
**Learned:** A palette's primary colours need to occupy the main visual surfaces, rather than appearing only on controls. Stronger background colour also requires recalculating contrast for secondary text and focus indicators.
**Stuck on:** The revised theme needs visual acceptance and a fresh deployed audit before merging. Arbitrary-recipient email, customer conversations, screenshots/video and final written deliverables still need completion or verification.
**Tomorrow:** I plan to finish the accepted design, remaining submission evidence and final checks. I will update this entry as today's work progresses.

Accepted palette checkpoint: I integrated the design branch into main and added a persistent header palette toggle. The preference is restored before page content paints, supports current-tab fallback when storage is blocked, and synchronises between tabs. Seven new regression cases bring the suite to 72 passing tests; lint and build passed. Function-by-function decisions are recorded in PALETTE_SWITCHER.md. Deployed browser/Lighthouse confirmation remains pending.

Submission evidence checkpoint: I confirmed both deployed palettes switch and persist after refresh. I added five production screenshots covering editable review, token-total conversion, the saved verdict, savings breakdown and model comparison. I cropped browser chrome and personal inbox information, preserved the webpage pixels and embedded the images in the README. I documented three real conversations, retained one consented identity and anonymised the other two. Subsequent clarification established that the developer friend uses ChatGPT Go without API access, so I marked that conversation as supplementary research. At least one replacement API-customer conversation, the remaining interview metadata, the demo video and a fresh final-theme Lighthouse audit remain outstanding. This checkpoint changes documentation and image assets only; it does not change application functions or cost calculations.

## Day 6 — 2026-12-20
**Hours worked:** Approximately 3 hours.
**Shipped today:** I recorded an approximately nine-minute demo and added its Drive link to the README. With ChatGPT/Codex assistance, I completed the GTM, unit-economics and metrics write-ups and expanded the retrospective into five answers. The commercial figures are explicitly hypothetical and the self-ratings are provisional. No application functions changed in this documentation checkpoint.
**Learned:** Zero advertising spend is not zero acquisition cost: my forecast includes labour. Gross capacity billings also differ from Meterline's retained margin, so I show both interpretations of the revenue goal. Subscription access alone does not establish that an interviewee pays for LLM APIs.
**Stuck on:** I verified demo playback using another Google account; signed-out playback remains unconfirmed. A qualifying replacement interview and remaining participant metadata, actual hours, final-theme Lighthouse checks and latest-commit CI verification remain outstanding. Arbitrary-recipient email still needs a verified sender domain.
**Tomorrow:** I plan to resolve the remaining evidence gaps, check video access and submission links, verify final checks and submit before the deadline. I will record actual outcomes rather than mark these steps complete in advance.
