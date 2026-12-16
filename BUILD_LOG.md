# Build log

## Day 1 — 2026-12-15
**Hours worked:** 4 Hours.
**Shipped today:** I chose the TokoLens name, a minimal report flow, Next.js/TypeScript and an independent cost-audit positioning. With ChatGPT/Codex assistance, I developed the manual workload form, validation, baseline engine, report snapshots, tests and CI configuration. I installed dependencies, authenticated GitHub and pushed the initial project. I checked the baseline calculations and confirmed that edited values survive a page refresh. The project now includes 19 models across six providers, optimisation scenarios, a verdict, a waterfall chart and expandable evidence.
**Learned:** Recommendations need task-specific evidence rather than provider-wide rankings. I also learned why cache writes, cold requests and batch traffic must be accounted for separately: synchronous caching can sometimes cost less than batch processing. The original effect-based draft restoration triggered a lint error; the revised implementation uses hydration-aware mounting, lazy initialisation and event-driven persistence.
**Stuck on:** Production database integration, AI intake, email/lead capture, abuse controls and customer interviews remain unfinished. I still need to review the new dashboard visually. The managed execution environment cannot resolve GitHub or the npm registry, while installation and pushing worked from my own terminal. DeepSeek currently lists only two distinct API models, so I documented that exception instead of adding a fictional third model.
**Tomorrow:** I plan to review the dashboard, implement bounded AI intake, arrange the three customer conversations and connect durable storage before deployment.

Validation recorded today: lint, type-check, 27 unit/regression tests, production build and HTTP report-creation/reload checks passed through direct Node entrypoints in the development environment. Those checks do not establish that production database integration or remote CI works. My manual baseline checks confirmed $480/month at 40,000 requests and $148.14/month at 12,345 requests with the supplied token counts.

I will record later days as the work happens and fill in my actual hours before submission.

## Day 2 — 2026-12-16
**Hours worked:** To be filled in from my actual time spent.
**Shipped today:** I added Gemini intake orchestration, nullable output validation, inferred-field labels, editable form prefill and explicit review before costing. I added shared Postgres rate/budget accounting and a safe manual fallback. I prepared a Supabase schema, ignored local settings and a full prompt/schema exporter. I connected Supabase in ChatGPT; project creation and migration execution have not yet been verified.
**Learned:** Missing token counts must remain unknown rather than becoming zero. Provider JSON output still needs server validation. A reservation must precede generation, and uncertain failures must retain the reservation. The installed Postgres.js runtime and Supabase documentation exposed a transaction-pooler/pipelining caveat, so I selected the Session pooler for this implementation.
**Stuck on:** I still need to set local DATABASE_URL and a Gemini free-tier key. After choosing my organisation and specifying free resources only, I created the Mumbai Supabase project at the quoted $0/month and applied the schema. Serial SQL assertions passed for budget limits, rate limits and report round-trip with every test write rolled back. Live application-to-database connectivity, simultaneous SQL admission, live Gemini calls and the review UI remain unverified.
**Tomorrow:** After service setup, I plan to verify the complete description-to-report flow, production persistence and abuse behaviour, then proceed toward email, sharing previews and Vercel deployment. I will revise this plan as today's work continues.

Final Day 2 checkpoint: lint, type-check, 40 tests and production build passed. Review-state edits passed lint/type-check/build again. HTTP checks confirmed manual report creation/reload and a safe 503 from intake without credentials. The local settings file is ignored by Git. I have not marked live integrations or the full day's goals complete.

Free-only continuation: I added an explicit free-tier setup acknowledgement that defaults to false. It prevents provider calls until I confirm the Google project's billing is off and free quota is available. The ledger is a conservative safety ceiling, not permission to spend. Supabase's security advisor found the expected INFO-only no-policy notices for the private server-accessed tables.
