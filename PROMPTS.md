# Prompts — intake pending

I have not implemented the LLM intake endpoint yet, so there are no executed prompts to document.

My planned intake will return structured workload data, mark inferred fields and keep missing values visible for review. Cost calculation and model recommendations will remain deterministic. If intake fails, the manual form will remain available.

The current `lib/schema.ts` validates completed manual workloads. I will add a separate intake representation for unknown fields and provenance, then record the exact prompts, schema, failed test inputs and prompt revisions here.
