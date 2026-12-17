import { z } from 'zod';
import { models, tasks } from './catalog';
import type { Workload } from './schema';
export const intakeFields = ['modelId','requests','inputTokens','outputTokens','task','quality','repeatedPrefixPercent','delayTolerantPercent','existingDiscountPercent'] as const;
export type IntakeField = typeof intakeFields[number];
const percentage = z.number().min(0).max(100).nullable();
const extractedLineShape = z.object({
  modelId: z.enum(models.map(model=>model.id) as [string,...string[]]).nullable(),
  requests: z.number().int().min(0).max(100_000_000).nullable(),
  inputTokens: z.number().int().min(0).max(100_000).nullable(),
  outputTokens: z.number().int().min(0).max(16_000).nullable(),
  task: z.enum(tasks).nullable(),
  quality: z.enum(['must stay frontier','good enough is fine','cheapest that works']).nullable(),
  repeatedPrefixPercent: percentage, delayTolerantPercent: percentage, existingDiscountPercent: percentage,
  inferred: z.array(z.enum(intakeFields)).max(9),
  tokenUsage: z.object({
    totalTokens:z.number().int().positive().max(Number.MAX_SAFE_INTEGER).nullable(),
    basis:z.enum(['combined','input','output']).nullable(),
    period:z.enum(['month','week','day']).nullable(),
  }).strict().optional(),
}).strict();
export const extractedLineSchema = extractedLineShape.superRefine((line,ctx) => {
  for (const field of line.inferred) if (line[field]===null) ctx.addIssue({code:'custom',path:['inferred'],message:'Unknown values cannot also be inferred'});
});
export const intakeResultSchema = z.object({ workloads: z.array(extractedLineSchema).min(1).max(3) }).strict();
export type IntakeResult = z.infer<typeof intakeResultSchema>;
export function validateIntakeOutput(text: string): IntakeResult {
  if (text.length>30_000) throw new Error('Intake output is too large');
  return intakeResultSchema.parse(JSON.parse(text));
}
export function prepareIntakeReview(text:string):IntakeResult {
  if(text.length>30_000) throw new Error('Intake output is too large');
  // Validate every value before repairing provenance. Only a label on an
  // unknown field may be removed; never coerce numbers or fill missing values.
  const parsed=z.object({workloads:z.array(extractedLineShape).min(1).max(3)}).strict().parse(JSON.parse(text));
  return intakeResultSchema.parse({workloads:parsed.workloads.map(line=>({...line,inferred:line.inferred.filter(field=>line[field]!==null)}))});
}
export function toReviewWorkloads(result: IntakeResult): Workload[] {
  return result.workloads.map(line=>({
    modelId:line.modelId??'', requests:line.requests??NaN, inputTokens:line.inputTokens??NaN, outputTokens:line.outputTokens??NaN,
    task:line.task??('' as Workload['task']), quality:line.quality??('' as Workload['quality']),
    repeatedPrefixPercent:line.repeatedPrefixPercent??NaN,delayTolerantPercent:line.delayTolerantPercent??NaN,existingDiscountPercent:line.existingDiscountPercent??NaN,
  }));
}
export const intakeRequestSchema = z.object({description:z.string().trim().min(10).max(3000)}).strict();
