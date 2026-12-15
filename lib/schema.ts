import { z } from 'zod';
import { models } from './catalog';
const percentage = z.number().finite().min(0).max(100);
export const workloadSchema = z.object({
  modelId: z.string().refine(id => models.some(model => model.id === id), 'Choose a supported model'),
  requests: z.number().int().min(0).max(100_000_000),
  inputTokens: z.number().int().min(0).max(1_000_000),
  outputTokens: z.number().int().min(0).max(1_000_000),
  task: z.enum(['chat', 'classification/extraction', 'summarisation', 'code generation', 'RAG/Q&A', 'agentic/multi-step']),
  quality: z.enum(['must stay frontier', 'good enough is fine', 'cheapest that works']),
  repeatedPrefixPercent: percentage,
  delayTolerantPercent: percentage,
  existingDiscountPercent: percentage,
}).strict().refine(value => value.inputTokens + value.outputTokens > 0, 'Enter at least one input or output token');
export const inputSchema = z.object({ workloads: z.array(workloadSchema).min(1).max(10) }).strict();
export type Workload = z.infer<typeof workloadSchema>;
