import { describe, it, expect } from 'vitest';
import { calculateBaseline } from '../lib/engine';
import { inputSchema, type Workload } from '../lib/schema';
const line: Workload = { modelId: 'gemini-4-carbon', requests: 100000, inputTokens: 1000, outputTokens: 200, task: 'chat', quality: 'good enough is fine', repeatedPrefixPercent: 0, delayTolerantPercent: 0, existingDiscountPercent: 0 };
describe('baseline engine', () => {
  it('calculates input and output separately from published per-million rates', () => { const result = calculateBaseline({ workloads: [line] }); expect(result.lines[0].inputCost).toBe(400); expect(result.lines[0].outputCost).toBe(400); expect(result.monthlyCost).toBe(800); });
  it('aggregates multiple independent workloads', () => expect(calculateBaseline({ workloads: [line, line] }).monthlyCost).toBe(1600));
  it('applies an existing discount once, not to each savings lever', () => { const result = calculateBaseline({ workloads: [{ ...line, existingDiscountPercent: 20, repeatedPrefixPercent: 100, delayTolerantPercent: 100 }] }); expect(result.monthlyCost).toBe(640); });
  it('projects annual baseline without rounding intermediate values', () => { const result = calculateBaseline({ workloads: [{ ...line, requests: 1, inputTokens: 1, outputTokens: 0 }] }); expect(result.monthlyCost).toBe(0.000004); expect(result.annualBaseline).toBeCloseTo(0.000048, 12); });
  it('does not invent savings or efficiency conclusions', () => { const result = calculateBaseline({ workloads: [line] }); expect(result.status).toBe('baseline-only'); expect(result.verdict).toContain('not been assessed'); expect(result).not.toHaveProperty('savings'); });
  it('handles a zero-volume workload', () => expect(calculateBaseline({ workloads: [{ ...line, requests: 0 }] }).monthlyCost).toBe(0));
  it('rejects invalid numbers and unknown models at the engine boundary', () => { for (const patch of [{ requests: -1 }, { inputTokens: Infinity }, { outputTokens: NaN }, { modelId: 'invented' }, { existingDiscountPercent: 101 }]) expect(() => calculateBaseline({ workloads: [{ ...line, ...patch }] })).toThrow(); });
});
describe('structured workload validation', () => {
  it('rejects numeric strings rather than guessing their meaning', () => expect(inputSchema.safeParse({ workloads: [{ ...line, requests: '100k' }] }).success).toBe(false));
  it('rejects missing fields, unknown fields and unsupported categories', () => { expect(inputSchema.safeParse({ workloads: [{ modelId: line.modelId }] }).success).toBe(false); expect(inputSchema.safeParse({ workloads: [{ ...line, invented: true }] }).success).toBe(false); expect(inputSchema.safeParse({ workloads: [{ ...line, task: 'magic' }] }).success).toBe(false); });
  it('bounds workload count and requires nonzero per-request usage', () => { expect(inputSchema.safeParse({ workloads: [] }).success).toBe(false); expect(inputSchema.safeParse({ workloads: Array(11).fill(line) }).success).toBe(false); expect(inputSchema.safeParse({ workloads: [{ ...line, inputTokens: 0, outputTokens: 0 }] }).success).toBe(false); });
});
