import { expect, it } from 'vitest';
import { models, getModel, tierFor } from '../lib/catalog';
import { calculateReport, optimiseLine, priceScenario } from '../lib/optimise';
import type { Workload } from '../lib/schema';
import { inputSchema } from '../lib/schema';
const w: Workload = {modelId:'gemini-4-carbon',requests:40000,inputTokens:1500,outputTokens:300,task:'chat',quality:'good enough is fine',repeatedPrefixPercent:0,delayTolerantPercent:0,existingDiscountPercent:0};
it('covers six providers with unique real model IDs', () => {
  expect(new Set(models.map(m=>m.provider)).size).toBe(6);
  expect(new Set(models.map(m=>m.id)).size).toBe(models.length);
  expect(models.filter(m=>m.provider==='DeepSeek')).toHaveLength(2);
});
it('computes an independent known replacement example', () => {
  const result = calculateReport({workloads:[w]}).optimisation;
  // Qwen3.8 Flash: 60M * $0.15 + 12M * $0.47 = $14.64.
  expect(result.optimisedMonthly).toBeCloseTo(14.64);
  expect(result.monthlySavings).toBeCloseTo(465.36);
  expect(result.annualSavings).toBeCloseTo(5584.32);
});
it('enforces frontier eligibility and disables speculative routing', () => {
  const result = optimiseLine({...w,quality:'must stay frontier'});
  expect(result.routingScenario).toBeNull();
  expect(result.alternatives.every(c=>c.model.id===w.modelId||tierFor(c.model,w.task)>=3)).toBe(true);
});
it('charges cache writes as well as reads and partitions batch traffic', () => {
  const stages = priceScenario(getModel('gpt-6.2-sol'),{...w,requests:100,inputTokens:10000,outputTokens:0,repeatedPrefixPercent:100,cacheHitPercent:40,delayTolerantPercent:50});
  // 1M input: 40% * $0.10 read + 60% * $2.50 write = $1.54.
  // Half synchronous cached ($0.77), half uncached batch ($0.50).
  expect(stages.raw).toBe(2); expect(stages.cached).toBeCloseTo(1.54); expect(stages.batched).toBeCloseTo(1.27);
});
it('retains synchronous caching when it is cheaper than batch', () => {
  const stages = priceScenario(getModel('gpt-6.2-sol'),{...w,requests:100,inputTokens:10000,outputTokens:0,repeatedPrefixPercent:100,cacheHitPercent:80,delayTolerantPercent:100});
  expect(stages.cached).toBeCloseTo(.58); expect(stages.batched).toBeCloseTo(.58);
});
it('accounts for a cold cache separately after splitting traffic', () => {
  const stages = priceScenario(getModel('gpt-6.2-sol'),{...w,requests:2,inputTokens:10000,outputTokens:0,repeatedPrefixPercent:100,cacheHitPercent:100,delayTolerantPercent:50});
  // Two synchronous requests: one $0.025 write + one $0.001 read.
  // Splitting into one sync plus one batch costs $0.02 + $0.01, so keep sync.
  expect(stages.cached).toBeCloseTo(.026); expect(stages.batched).toBeCloseTo(.026);
});
it('does not claim cache savings on subthreshold prefixes or one request', () => {
  const model = getModel('gpt-6.2-sol');
  expect(priceScenario(model,{...w,inputTokens:100,repeatedPrefixPercent:100}).cached).toBe(priceScenario(model,{...w,inputTokens:100}).raw);
  const stages = priceScenario(model,{...w,requests:1,inputTokens:10000,repeatedPrefixPercent:100});
  expect(stages.cached).toBe(stages.raw);
});
it('preserves a free current contract without inventing savings or stacking Meterline', () => {
  const result = calculateReport({workloads:[{...w,existingDiscountPercent:100}]}).optimisation;
  expect(result.optimisedMonthly).toBe(0); expect(result.monthlySavings).toBe(0);
  expect(result.meterline.additionalMonthlySavings).toBe(0);
});
it('keeps disabled/unverified levers at zero', () => {
  const stages = priceScenario(getModel('deepseek-flash'),{...w,repeatedPrefixPercent:100,delayTolerantPercent:100});
  expect(stages.cached).toBe(stages.raw); expect(stages.batched).toBe(stages.raw);
});
it('keeps cash savings equal to the sum of chart contributions across mixed scenarios', () => {
  for (const model of models) for (const quality of ['must stay frontier','good enough is fine','cheapest that works'] as const) {
    const result = calculateReport({workloads:[{...w,modelId:model.id,quality,inputTokens:10000,repeatedPrefixPercent:70,delayTolerantPercent:60,existingDiscountPercent:15},w]});
    const opt = result.optimisation;
    expect(Object.values(opt.contributions).reduce((a,b)=>a+b,0)).toBeCloseTo(opt.monthlySavings,8);
    expect(opt.optimisedMonthly).toBeLessThanOrEqual(result.monthlyCost+.0000001);
    expect(Object.values(opt.contributions).every(Number.isFinite)).toBe(true);
  }
});
it('reports a separately evaluated routing scenario and honours zero routing', () => {
  expect(optimiseLine({...w,routingEasyPercent:30}).routingScenario?.easyPercent).toBe(30);
  expect(optimiseLine({...w,routingEasyPercent:0}).routingScenario).toBeNull();
});
it('rejects unsupported long-context requests instead of silently mispricing', () => {
  expect(inputSchema.safeParse({workloads:[{...w,inputTokens:100001}]}).success).toBe(false);
});
it('uses task-specific tiers instead of provider-wide quality rankings', () => {
  expect(tierFor(getModel('gpt-6-luna'),'classification/extraction')).toBe(2);
  expect(tierFor(getModel('gpt-6-luna'),'chat')).toBe(1);
});
