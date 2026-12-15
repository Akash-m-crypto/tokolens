# Prompts — intake not implemented

No LLM prompts are executed in this milestone. Required future behaviour: return structured workloads, mark inferred fields, retain missing information for review, never calculate costs or generate model recommendations, and fall back to manual input on failure.

The current `lib/schema.ts` validates completed manual workloads. The intake schema will need a separate representation for unknown fields and provenance before user confirmation. Add the exact executed prompts, schema, broken real test inputs and prompt evolution here as they are implemented.
