# Pricing sources

Snapshot: 2026-12-15-optimiser-1. Checked 2026-12-15. USD per million paid Standard text tokens. Application scope: at most 100,000 input and 16,000 output tokens/request; larger prompts are rejected to avoid silently applying short-context rates.

## Google

| Model ID | Input | Output | Cache read / write | Batch | Official price source |
| --- | ---: | ---: | --- | --- | --- |
| gemini-4-carbon | $4 | $20 | $0.2 / $4 | 50% of Standard | https://aistudio.google.com/docs/pricing — checked 2026-12-15 |
| gemini-4-neon | $3 | $15 | $0.15 / $3 | 50% of Standard | https://aistudio.google.com/docs/pricing — checked 2026-12-15 |
| gemini-4-hydrogen | $1.5 | $7.5 | $0.075 / $1.5 | 50% of Standard | https://aistudio.google.com/docs/pricing — checked 2026-12-15 |
| gemini-3.5-flash-lite | $0.3 | $2.5 | Not modelled | 50% of Standard | https://aistudio.google.com/docs/pricing — checked 2026-12-15 |

## OpenAI

| Model ID | Input | Output | Cache read / write | Batch | Official price source |
| --- | ---: | ---: | --- | --- | --- |
| gpt-6.3-astra | $8 | $40 | $0.4 / $10 | 50% of Standard | https://developers.openai.com/api/docs/pricing — checked 2026-12-15 |
| gpt-6.2-sol | $2 | $10 | $0.1 / $2.5 | 50% of Standard | https://developers.openai.com/api/docs/pricing — checked 2026-12-15 |
| gpt-6-luna | $0.1 | $0.5 | $0.01 / $0.125 | 50% of Standard | https://developers.openai.com/api/docs/pricing — checked 2026-12-15 |

## Anthropic

| Model ID | Input | Output | Cache read / write | Batch | Official price source |
| --- | ---: | ---: | --- | --- | --- |
| claude-fable-5-2 | $8 | $40 | $0.2 / $10 | 50% of Standard | https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15 |
| claude-opus-5-5 | $4 | $20 | $0.2 / $5 | 50% of Standard | https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15 |
| claude-sonnet-5-5 | $2 | $10 | $0.1 / $2.5 | 50% of Standard | https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15 |
| claude-haiku-5-5 | $0.1 | $0.5 | $0.01 / $0.125 | 50% of Standard | https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15 |

## Mistral

| Model ID | Input | Output | Cache read / write | Batch | Official price source |
| --- | ---: | ---: | --- | --- | --- |
| mistral-large-4-0 | $0.7 | $2.1 | $0.07 / $0.7 | 50% of Standard | https://docs.mistral.ai/inference/pricing — checked 2026-12-15 |
| mistral-small-2603 | $0.15 | $0.6 | Not modelled | 50% of Standard | https://docs.mistral.ai/inference/pricing — checked 2026-12-15 |
| ministral-3b-2512 | $0.1 | $0.1 | Not modelled | 50% of Standard | https://docs.mistral.ai/inference/pricing — checked 2026-12-15 |

## DeepSeek

| Model ID | Input | Output | Cache read / write | Batch | Official price source |
| --- | ---: | ---: | --- | --- | --- |
| deepseek-v4-pro | $1.32 | $3.96 | Not modelled | Not modelled | https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-15 |
| deepseek-flash | $0.3 | $1.2 | Not modelled | Not modelled | https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-15 |

## Together AI

| Model ID | Input | Output | Cache read / write | Batch | Official price source |
| --- | ---: | ---: | --- | --- | --- |
| Qwen/Qwen4-Max | $1.5 | $4.5 | Not modelled | Not modelled | https://www.together.ai/pricing — checked 2026-12-15 |
| Qwen/Qwen3.8-Flash | $0.15 | $0.47 | Not modelled | Not modelled | https://www.together.ai/pricing — checked 2026-12-15 |
| Qwen/Qwen3.5-9B | $0.17 | $0.25 | Not modelled | Not modelled | https://www.together.ai/pricing — checked 2026-12-15 |

## Cache and batch rules

- OpenAI: https://developers.openai.com/api/docs/guides/prompt-caching — checked 2026-12-15. Minimum 1,024 visible prefix tokens; default 30-minute write price is a total rate, not a surcharge. Batch rates come from the official pricing table.
- Anthropic: https://platform.claude.com/docs/en/build-with-claude/prompt-caching — checked 2026-12-15. Selected models have 512-token minimum; use 5-minute writes. Batch 50%: https://platform.claude.com/docs/en/about-claude/pricing .
- Google: https://aistudio.google.com/docs/caching — checked 2026-12-15. Gemini 4 implicit caching, no storage fee, current writes at ordinary input price. Minimum 4,096; conservatively keep a 2,050-token tail uncached. Rates change January 12, 2027: reverify before then. Batch 50%: https://aistudio.google.com/docs/pricing . Flash-Lite cache mechanics not modelled.
- Mistral: https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-15. Large 4 cached input $0.07, 64-token block eligibility. Batch 50% for all models: https://docs.mistral.ai/inference/batch-processing . Small/Ministral cache pricing not modelled.
- DeepSeek uses PEAK prices (not the cheaper off-peak schedule) conservatively. Cache and off-peak opportunities are excluded from this scenario engine pending complete mechanics verification. Official page lists two distinct current models; aliases are not additional models.
- Together cache/batch mechanics are not modelled in this snapshot. No claim of provider non-support is made. Qwen3.5 9B provides the hosted open-weight option; Max and Flash broaden that host catalogue.

## Non-provider assumptions

Cache hit rate defaults to 80%, bounded by at least one cold request. Easy routing share defaults to 20%, disabled for frontier/code/agentic and editable down to zero. Neither percentage is an empirical provider fact.
The Meterline 20% discount is specified by the assignment, not an official provider price. It is shown separately on the selected scenario, assumes compatible terms and is suppressed when any existing flat contract discount is supplied.
Batch and cache discounts are never stacked. They apply to disjoint traffic; if synchronous caching is cheaper than batch, use synchronous caching for that eligible share. This may understate combinations a provider actually supports.
Input/output counts are held fixed when comparing models. Actual tokenisation, reasoning output and retries require workload evaluation. Taxes, free allowances and tool charges are excluded.
