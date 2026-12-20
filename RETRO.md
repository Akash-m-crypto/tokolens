# Retrospective

These reflections describe the build through 2026-12-20. The self-ratings are my provisional assessment against the evidence below, not independently measured scores. Outstanding submission checks and interview gaps remain documented rather than treated as complete.

## 1. Hardest bug and how I found it

The hardest bug was an intake response that looked usable but failed validation before the review screen. The terminal reported an output-validation failure at `workloads.0.inferred`, and the interface offered manual entry instead of silently accepting the response. I initially had to distinguish a provider failure from a schema problem: a successful generation did not mean the generated object satisfied the application's contract.

The important inconsistency was that an unknown value could remain null while its field name also appeared in the inferred list. That list is supposed to identify supplied estimates, not unknown values. Simply removing validation would have made the immediate error disappear while weakening the provenance shown to the user.

With assistance, I revised `prepareIntakeReview()` to validate every field's structure and value first, remove only inferred labels attached to null values, and then apply the strict final schema. Unsupported labels, malformed numbers and other invalid content still fail. Unknown values stay unknown and require review; the repair does not manufacture a request count.

Regression coverage checks metadata-only correction, preserved nulls, malformed values and unsupported labels. The later live intake returned HTTP 200, and I could review the extracted workload and save a report. I learned to separate a narrowly repairable metadata inconsistency from incorrect business data. I also kept one provider reservation and no automatic retries, because another generation could consume quota without fixing the underlying issue.

## 2. A decision I reversed during the week

I initially imagined a broader platform that would inspect conversation histories, decide whether a chosen model was appropriate, identify hallucinations and recommend a supposedly better provider. That sounded useful, but it mixed cost calculation with claims I could not substantiate from usage figures alone. I also started with overly broad beliefs about which model brands were best for particular kinds of work.

I reversed that direction and narrowed TokoLens to a cost optimiser. The app uses workload volumes, cited price records and documented task-tier judgments to compare scenarios. It does not execute alternative models, grade their answers or establish that a cheaper candidate will preserve quality. The verdict therefore describes potential savings under supplied assumptions and asks the user to evaluate quality before switching.

That decision affected the interface as well as the engine. I chose a clear verdict, headline numbers, one main chart and expandable evidence instead of a dense performance-audit dashboard. Shared reports preserve the inputs and pricing snapshot, making the recommendation reviewable later.

The trade-off is that the product cannot answer the strongest version of “Will this replacement work just as well?” It can identify a candidate worth evaluating and explain the financial scenario. The conversations reinforced that boundary: participants wanted transparency and review before automation. They supported an existing decision rather than causing features that were already implemented. In another iteration I would add an explicit evaluation checklist, not claim unmeasured equivalence.

## 3. How the intake prompt evolved

One real input exposed the difference between extracting a number and understanding its unit:

> we used 15M tokens of claude fable 5.2 for employees to learn new skills for marketing, SEO optimisations and social media marketing, averaging 15k input and 3k output tokens per request including the dumb simple questions too

Early attempts produced validation failures, and I subsequently entered request volumes manually while investigating the flow. Some test reports therefore used millions of requests; those were not evidence that the description represented that many API calls. The original sentence also did not explicitly say the total covered one month or included both input and output tokens.

I changed the prompt/schema contract to retain total-token context separately from monthly requests, with explicit basis and period fields. Missing values remain nullable. The review interface asks the user to confirm what the total includes and its period before accepting a deterministic request estimate.

For the clarified monthly, combined-token example, the calculation is 15,000,000 divided by 18,000 tokens per request, approximately 833.33, rounded to 833. I verified that accepting the estimate produced a $199.92 monthly baseline in the saved report. The approximation is visible rather than hidden in the extraction.

Prompt instructions alone were insufficient. Schema validation, provenance handling and an editable review step were necessary safeguards. The provider extracts fields; it does not choose arbitrary missing usage values or calculate the final savings.

## 4. How I used AI coding tools

I used ChatGPT/Codex for interpreting requirements, comparing architecture options, generating and revising code, developing tests, debugging failures and drafting documentation. The assistance also supported pricing research and the business-model drafts. This repository contains AI-generated code and text; I am responsible for reviewing it and being able to explain the choices. I would not describe the implementation as entirely unaided work.

One concrete error I caught was the initial draft-restoration implementation: running lint exposed synchronous React state updates inside effects. I shared the actual output, revised the approach with assistance and checked draft restoration and persistence in the browser. That experience showed why plausible generated code is not sufficient evidence that it works with the installed framework and lint rules.

I did not treat generated quality rankings, commercial forecasts or model savings claims as measured facts. The business numbers are labelled assumptions; the report exposes task-tier judgments and excludes unverified discounts. I also kept customer conversations separate from generated examples. A later clarification established that one interviewee had subscription access rather than API access, so that conversation remains supplementary and needs a qualifying replacement.

The latest recorded implementation checkpoint has 72 passing tests, lint and a production build, plus isolated HTTP checks. Those results do not prove unrestricted email delivery, production model quality or final-theme Lighthouse scores. My contribution includes choosing scope, running and reporting live checks, providing interview notes and taking responsibility for remaining limitations, rather than treating tool output as automatic approval.

## 5. Self-ratings

These are my self-assessments of the decisions and effort behind this assignment, rather than independently measured scores. I have rated consistency, architecture and product judgment separately from submission completeness; the remaining interview and verification gaps are still documented. I can explain the reasoning and trade-offs behind each score in a walkthrough.

- **Discipline — 10/10:** I committed on every day from December 15–20, consistently allocating time to think, research, ideate, implement and verify the product, while maintaining a dated build log that makes this sustained effort reviewable against the assignment's emphasis on daily progress and meaningful Git history.
- **Code quality — 9/10:** I researched and chose the architecture with explicit trade-offs, separating extraction, validation, deterministic calculations, persistence and presentation into connected modules with regression coverage, so a component can be revised behind its existing interface without redesigning the whole website, although that separation does not guarantee changes cannot introduce regressions.
- **Design sense — 8/10:** I drew inspiration from Tableau's analytical presentation while deliberately keeping the landing page and dashboard minimal, prioritising the verdict, important numbers, one main chart and expandable evidence, then adding persistent Can Can/Pigeon Post and beige/green palettes without changing the report's information hierarchy.
- **Problem-solving — 8/10:** I worked through lint failures, invalid extraction metadata, token-versus-request confusion and service integration problems using observed errors, targeted validation and live checks, while retaining manual fallbacks and visible assumptions instead of hiding uncertainty or accepting plausible-looking output without verification.
- **Product thinking — 9/10:** I initially explored both LLM API cost optimisation and analysing chats or prompts to understand how tokens might be used more effectively, then narrowed this assignment to a transparent API cost optimiser with clearer evidence requirements, reserving the broader combined product for future exploration and workload-specific evaluation rather than claiming those capabilities already exist.
