# Build log

## Day 1 — 2026-12-15
**Hours worked:** To be filled in from my actual time spent.
**Shipped today:** I chose the TokoLens name, a minimal report flow, Next.js/TypeScript and an independent cost-audit positioning. With ChatGPT/Codex assistance, I developed the manual workload form, validation, baseline engine, report snapshots, tests and CI configuration. I installed dependencies, authenticated GitHub and pushed the initial project. I checked the baseline calculations and confirmed that edited values survive a page refresh. The project now includes 19 models across six providers, optimisation scenarios, a verdict, a waterfall chart and expandable evidence.
**Learned:** Recommendations need task-specific evidence rather than provider-wide rankings. I also learned why cache writes, cold requests and batch traffic must be accounted for separately: synchronous caching can sometimes cost less than batch processing. The original effect-based draft restoration triggered a lint error; the revised implementation uses hydration-aware mounting, lazy initialisation and event-driven persistence.
**Stuck on:** Production database integration, AI intake, email/lead capture, abuse controls and customer interviews remain unfinished. I still need to review the new dashboard visually. The managed execution environment cannot resolve GitHub or the npm registry, while installation and pushing worked from my own terminal. DeepSeek currently lists only two distinct API models, so I documented that exception instead of adding a fictional third model.
**Tomorrow:** I plan to review the dashboard, implement bounded AI intake, arrange the three customer conversations and connect durable storage before deployment.

Validation recorded today: lint, type-check, 27 unit/regression tests, production build and HTTP report-creation/reload checks passed through direct Node entrypoints in the development environment. Those checks do not establish that production database integration or remote CI works. My manual baseline checks confirmed $480/month at 40,000 requests and $148.14/month at 12,345 requests with the supplied token counts.

I will record later days as the work happens and fill in my actual hours before submission.
