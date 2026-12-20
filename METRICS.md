# Metrics

## North Star

My proposed North Star is the number of distinct qualified organisations completing a sales consultation within a rolling 30-day window after generating a report. This fits an occasional lead-generation product better than daily activity or repeat calculator visits. A completed consultation represents an actual discussion of whether Meterline can fulfil a workload, while a form submission only signals interest. I would pair this with signed-customer conversion and gross profit as downstream checks so the team cannot optimise for unproductive calls.

Qualification requires explicit confirmation that the person pays for or manages organisational LLM API usage, permission to discuss the workload, a supported use case and a credible estimate of spend. My initial target segment is at least $10,000 monthly API expenditure; this is a GTM hypothesis, not the application's eligibility rule. The app's $1,000 potential-monthly-saving callout is an invitation threshold, not proof of qualification or realised savings.

## Three input metrics

1. **Qualified report volume:** distinct qualifying organisations producing a report in 30 days. Deduplicate using voluntarily supplied company information with human review; do not infer employer identity from an IP address.
2. **Qualified-report-to-booked-call conversion:** organisations booking an actual call within 14 days of their first qualifying report, divided by organisations with a full 14-day observation window. Proposed starting target: 20%.
3. **Booked-call attendance:** booked consultations actually completed within 30 days, divided by bookings whose scheduled date has passed. Proposed starting target: 80%; report reschedules separately.

These inputs connect through qualified reports × booking rate × attendance. The unit-economics base case assumes five bookings per 100 reports and models paying conversion per booking; attendance is a separate diagnostic, not another discount silently added to that forecast.

## Instrumentation and decision thresholds

I would first instrument form starts, intake success/fallback, review confirmation, report creation success/failure, share-button clicks and consented follow-up requests. A copied link does not establish a referred visit. New report visits would need separate, privacy-conscious source attribution. Sales booking, attendance and contract outcomes require a future calendar/CRM integration or a manually maintained consented ledger; they are not implemented product analytics today.

I would store event names, timestamps and coarse source categories, without raw prompts, email addresses or public-report URLs in analytics payloads. Budget blocks, validation failures and report-save errors are reliability guardrails. After 100 completed reports, fewer than ten qualified organisations would make me revisit targeting. After 30 mature qualified reports, fewer than three bookings would trigger interviews about trust and the follow-up proposition before increasing acquisition effort. These are decision rules, not measured traction.
