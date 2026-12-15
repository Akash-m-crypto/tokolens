# Task-specific model tiers

These are conservative product judgments supported by official capability descriptions, not measured customer quality or a universal model ranking. 0 = excluded, 1 = economy candidate, 2 = balanced candidate, 3 = frontier candidate. Quality requirements map to 3/2/1 respectively. An unchanged current model always remains a reference option; keeping it does not certify that it meets a newly requested quality tier.

| Model | Chat | Classification/extraction | Summary | Code | RAG/Q&A | Agentic | Placement evidence |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemini 4 Carbon | 3 | 3 | 3 | 3 | 3 | 3 | https://aistudio.google.com/docs/choosing-a-model |
| Gemini 4 Neon | 2 | 2 | 2 | 3 | 2 | 3 | https://aistudio.google.com/docs/choosing-a-model |
| Gemini 4 Hydrogen | 2 | 2 | 2 | 2 | 2 | 2 | https://aistudio.google.com/docs/choosing-a-model |
| Gemini 3.5 Flash-Lite | 1 | 2 | 2 | 1 | 1 | 1 | https://aistudio.google.com/docs/choosing-a-model |
| GPT-6.3 Astra | 3 | 3 | 3 | 3 | 3 | 3 | https://developers.openai.com/api/docs/models/gpt-6.3-astra |
| GPT-6.2 Sol | 2 | 2 | 2 | 2 | 2 | 2 | https://developers.openai.com/api/docs/models/gpt-6.2-sol |
| GPT-6 Luna | 1 | 2 | 1 | 1 | 1 | 1 | https://developers.openai.com/api/docs/models/gpt-6-luna |
| Claude Fable 5.2 | 3 | 3 | 3 | 3 | 3 | 3 | https://platform.claude.com/docs/en/about-claude/models/choosing-a-model |
| Claude Opus 5.5 | 3 | 3 | 3 | 3 | 3 | 3 | https://platform.claude.com/docs/en/about-claude/models/choosing-a-model |
| Claude Sonnet 5.5 | 2 | 2 | 2 | 2 | 2 | 2 | https://platform.claude.com/docs/en/about-claude/models/choosing-a-model |
| Claude Haiku 5.5 | 1 | 2 | 1 | 1 | 1 | 1 | https://platform.claude.com/docs/en/models/haiku-5-5/overview |
| Mistral Large 4 | 2 | 2 | 2 | 2 | 2 | 2 | https://docs.mistral.ai/models/mistral-large-4-0 |
| Mistral Small 4 | 2 | 2 | 2 | 2 | 2 | 1 | https://docs.mistral.ai/models/mistral-small-4-0-26-03 |
| Ministral 3 (3B) | 1 | 1 | 1 | 0 | 1 | 0 | https://docs.mistral.ai/models/ministral-3-3b-25-12 |
| DeepSeek V4 Pro (peak rates) | 2 | 2 | 2 | 2 | 2 | 2 | https://api-docs.deepseek.com/quick_start/pricing/ |
| DeepSeek V4.1 Flash (peak rates) | 2 | 2 | 2 | 2 | 2 | 2 | https://api-docs.deepseek.com/news/news261214/ |
| Qwen4 Max | 2 | 2 | 2 | 3 | 2 | 3 | https://www.together.ai/models/qwen4-max |
| Qwen3.8 Flash | 2 | 2 | 2 | 2 | 2 | 2 | https://www.together.ai/models/qwen3-8-flash |
| Qwen3.5 9B | 1 | 1 | 1 | 1 | 1 | 0 | https://www.together.ai/models/qwen3-5-9b |

## Where judgment enters

- Google: choosing-a-model separates long-horizon Carbon, complex engineering Neon, everyday Hydrogen and high-volume extraction/summarisation Flash-Lite. Mapping those descriptions to the six numeric task thresholds is our judgment; Neon frontier placement is restricted to code/agentic.
- OpenAI: Astra is documented for complex coding/research; Sol for everyday work and agents; Luna for focused high-volume tasks. Luna classification tier 2 is a hypothesis requiring task validation. These placements do not prove equivalence across providers.
- Anthropic: capability-first guidance supports Fable/Opus for complex work, balanced Sonnet and high-volume Haiku. Haiku classification tier 2 follows its stated extraction/routing focus; other Haiku tasks are conservatively tier 1.
- Mistral: Large 4 and Small 4 documentation supports general reasoning, structured output, tools and Q&A. We assign balanced tiers, not global frontier equivalence. Small agentic tier 1 and Ministral code/agentic exclusion are conservative judgments in the absence of stronger task evidence.
- DeepSeek: official capability and release documentation supports reasoning, tool calls and long-horizon work; both are balanced candidates here. V4 Pro is the provider flagship, but that alone does not establish global frontier eligibility. There is no fabricated third/small model.
- Together: hosted Qwen4 Max and Qwen3.8 Flash pages contain capability descriptions and provider-reported benchmarks. Max receives frontier consideration only for code/agentic; general tasks remain balanced. Qwen3.5 9B is an economy candidate and excluded from multi-step agentic replacement. Host tier coverage is scoped to these Qwen examples, not a claim to catalogue every Together model.

## Routing

Only task-tier-1 candidates are used for the hypothetical easy subset. Higher-quality requests retain the original model. Frontier/code/agentic routing is disabled. The split is user-adjustable, not measured; no model calls, classifiers or performance claims are made.

## Evidence limits

The brief permits benchmark, leaderboard or provider documentation evidence. This snapshot uses provider documentation and labels judgments. Before real switching, evaluate representative prompts, acceptance criteria, retries, token counts and latency. Geography, data residency and contractual constraints are not assessed; the tool is not a procurement approval.
