# Customer conversations

I interviewed three people about LLM API costs and reviewed their feedback against TokoLens by Meterline. Krishna agreed to be identified; Participants B and C requested anonymity. I have omitted their names and the anonymous professional's employer. Quotations below are excerpts from my conversation notes, retaining the supplied wording.

The notes do not record exact interview dates, actual durations, approximate monthly API spend or whether each participant directly controls an API budget. I have marked those details as unrecorded rather than inferred them. These conversations provide qualitative feedback, not verified expenditure data or evidence of willingness to pay. Some questions described the proposed benefits before asking for an opinion, which may have encouraged positive responses.

## Conversation 1 — Krishna Pratap Singh, COO at Provio

**Context:** Startup operations and business economics. Uses Claude Code through an enterprise arrangement reported to include API usage in a bundled purchase. Company stage: not recorded beyond startup context. Date, actual duration and attributable monthly API spend: not recorded. Direct API budget responsibility: not explicitly established.

I asked Krishna about AI adoption, recurring expenditure and the evidence needed to trust cost recommendations. He described possible uses including resume processing, content generation, skill assessment and automation, while distinguishing useful AI adoption from using models merely because they are available. I did not treat these examples as a verified inventory of Provio's deployed systems.

Three statements captured his priorities:

> “knowing how much you're spending isn't the same as knowing whether you're spending efficiently.”

> “Initially, reviewing recommendations would be preferable.”

> “It needs to demonstrate measurable value without creating additional complexity.”

He wanted a straightforward monthly breakdown, visible pricing and assumptions, and a comparison of the current and proposed configurations. He considered shareable reports useful for discussions between engineering and business teams.

**Most surprising finding:** The gap between observing a bill and understanding its efficiency mattered more than simply adding another expenditure dashboard. Adoption also depended on how quickly the tool could communicate credible value.

**Product implication:** This supports my existing verdict-first dashboard, transparent calculations and shareable report. It did not originate those features. My next refinement is to keep the financial comparison prominent while clearly distinguishing potential savings from savings demonstrated after a real migration. Krishna's interest alone does not establish adoption or willingness to pay.

## Conversation 2 — Participant B, independent developer (supplementary feedback)

**Context:** Individual developer and AI enthusiast; identity withheld by request. Uses ChatGPT Go without API access. Organisation/company stage: independent development. Date and actual duration: not recorded. API expenditure: not applicable to the reported usage. Does not meet the assignment criterion of paying for or managing LLM APIs.

I clarified after the interview that Participant B uses ChatGPT Go and does not have API access. I therefore treat this conversation as supplementary developer feedback. The original notes described API experiments, which conflicts with that clarification; I do not use that account as evidence of actual API usage. Their views on model selection and interface usability remain useful feedback.

Three comments stood out:

> “I'd want to know whether it can actually handle my particular use case.”

> “A lot of developers probably don't know their average input and output tokens per request.”

> “If I need to spend twenty minutes filling out a form just to get a basic estimate, I might leave.”

They wanted immediate cost comparisons, pricing sources and an explanation of each optimisation's contribution. They also suggested price-change notifications as a reason to return.

**Most surprising finding:** Not knowing token averages can block an otherwise interested developer before they see any value. However, a plain-English description does not make missing measurements known; the tool still needs to expose uncertainty.

**Product implication:** This supports my existing plain-English intake, editable review and expandable evidence. I will retain explicit clarification for unknown usage rather than invent token counts. Price-change notifications remain a future idea: saved reports currently preserve a pricing snapshot and do not automatically update. No notification feature or new implementation is claimed from this conversation.

## Conversation 3 — Participant C, software engineering professional

**Context:** Software development and technical problem-solving; name and employer withheld to respect anonymity. Uses organisational GPT access reported to include API usage in an integrated purchase package; exact product and billing terms are unverified. Company stage, date, actual duration and attributable monthly API spend: not recorded. Direct API budget responsibility: not explicitly established.

Participant C distinguished using an AI assistant from integrating an LLM into a production system. They prioritised task accuracy alongside latency, availability, context limits, pricing and integration complexity. They noted that validation and retries can erode an apparent price advantage, and that changing an established provider requires testing.

Three statements summarised their position:

> “I'd want a proper evaluation process before changing production workloads.”

> “The platform should clearly distinguish theoretical savings from achievable savings.”

> “Don't present savings as guaranteed outcomes.”

They saw potential in caching, asynchronous batch processing and routing, but wanted provider conditions and routing assumptions made visible. They preferred recommendations before automation, with controlled evaluation before any production change.

**Most surprising finding:** A cheaper valid response may still have different formatting, consistency or instruction-following behaviour. A pricing comparison therefore cannot establish that a model migration will work economically in production.

**Product implication:** This reinforces my existing distinction between a cost estimate and a performance audit. My next refinement is to make the quality-validation requirement and excluded retry, routing and integration costs easier to notice near the recommendation. Those exclusions already limit the estimate; I have not measured them or implemented automatic switching. This conversation supports workload-specific evaluation, not a claim that TokoLens proves model equivalence.

## Follow-up needed before submission

Participant B does not meet the API-customer criterion, so I need at least one additional qualifying conversation. Krishna and Participant C report bundled organisational access, but I still need to establish that they personally pay for or manage the relevant API usage; access alone does not establish budget responsibility. I also need the missing dates, durations and approximate API expenditure, or an explicit statement that the API component cannot be separated from the bundle. I will confirm quote accuracy with the participants, especially the discrepancy in Participant B's original usage description, and preserve anonymity when sharing these notes.

## Requirement status

The brief asks for three real conversations with people who pay for LLM APIs, each lasting 10–15 minutes. I have three real conversations documented, but cannot yet claim three verified qualifying interviews.

| Participant | Evidence available | Remaining qualification |
| --- | --- | --- |
| Krishna | Identified with consent; enterprise Claude Code access reported | Confirm paid API usage and responsibility, attributable spend or inseparable bundle, date and actual duration |
| Participant B | Anonymous developer using ChatGPT Go; no API access | Supplementary research only; replace for the required three |
| Participant C | Anonymous professional; organisational GPT package reported | Confirm paid API usage and responsibility, attributable spend or inseparable bundle, date and actual duration |

My follow-up will ask whether the arrangement includes application API requests rather than only chat or coding-assistant access, who pays or controls that usage, its approximate monthly cost, and the interview date and duration. I will retain the answer as supplied, including uncertainty or refusal to disclose, and will not estimate private expenditure from a public subscription price. A replacement interview must supply its own genuine notes and at least three direct quotes; an invented example cannot close this requirement.
