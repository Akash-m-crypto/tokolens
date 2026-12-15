import { getModel, pricingVersion } from './catalog';
import { inputSchema } from './schema';
export function calculateBaseline(input: unknown) {
  const { workloads } = inputSchema.parse(input);
  const lines = workloads.map(workload => {
    const model = getModel(workload.modelId);
    const inputCost = workload.requests * workload.inputTokens * model.inputPerMillion / 1_000_000;
    const outputCost = workload.requests * workload.outputTokens * model.outputPerMillion / 1_000_000;
    const listCost = inputCost + outputCost;
    const monthlyCost = listCost * (1 - workload.existingDiscountPercent / 100);
    return { workload, model: { ...model }, inputCost, outputCost, listCost, monthlyCost };
  });
  const monthlyCost = lines.reduce((total, line) => total + line.monthlyCost, 0);
  return {
    schemaVersion: 1 as const, pricingVersion, currency: 'USD' as const, lines, monthlyCost,
    annualBaseline: monthlyCost * 12,
    verdict: monthlyCost === 0 ? 'No estimated API spend under these inputs.' : 'Your baseline is ready. Savings have not been assessed yet.',
    status: 'baseline-only' as const,
    assumptions: [
      'Paid standard-tier text token pricing; supplied volumes are monthly averages.',
      'Output counts must include billable reasoning tokens where applicable.',
      'Existing discounts are user-declared flat contractual percentages, applied once.',
      'Caching, batch, routing, quality eligibility and Meterline savings are not evaluated in this milestone.',
      'Tool charges, taxes, cache storage, free allowances and non-text pricing are excluded.',
    ],
  };
}
export type Baseline = ReturnType<typeof calculateBaseline>;
