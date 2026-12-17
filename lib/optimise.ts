import { models, getModel, tierFor, type Model } from './catalog';
import { calculateBaseline } from './engine';
import type { Workload } from './schema';
type Stages = { raw: number; cached: number; batched: number };
export type Candidate = { model: Model; tier: number; monthlyCost: number; strategy: 'single' | 'routing'; easyPercent: number; stages: Stages; reason: string };
const raw = (model: Model, w: Workload) => w.requests * (w.inputTokens * model.inputPerMillion + w.outputTokens * model.outputPerMillion) / 1e6;
export function priceScenario(model: Model, w: Workload): Stages {
  const standard = raw(model, w);
  const cache = model.cache;
  const prefix = Math.floor(w.inputTokens * w.repeatedPrefixPercent / 100);
  let cacheable = Math.min(prefix, Math.max(0, w.inputTokens - (cache?.recompute ?? 0)));
  if (model.provider === 'Mistral') cacheable = Math.floor(cacheable / 64) * 64;
  function cacheCost(requests: number) {
    const uncached = raw(model, {...w,requests});
    if (!cache || cacheable < cache.minimum || requests <= 1) return uncached;
    const hit = Math.min((w.cacheHitPercent ?? 80) / 100, (requests - 1) / requests);
    const cachedInput = (w.inputTokens - cacheable) * model.inputPerMillion + cacheable * (hit * cache.read + (1 - hit) * cache.write);
    return Math.min(uncached, requests * (cachedInput + w.outputTokens * model.outputPerMillion) / 1e6);
  }
  const cached = cacheCost(w.requests);
  // Partition batch and synchronous cached traffic; never stack their discounts.
  const share = model.batch ? w.delayTolerantPercent / 100 : 0;
  const mixed = cacheCost(w.requests * (1-share)) + standard * .5 * share;
  const batched = Math.min(cached, mixed);
  return { raw: standard, cached, batched };
}
function multiply(stages: Stages, factor: number): Stages {
  return { raw: stages.raw * factor, cached: stages.cached * factor, batched: stages.batched * factor };
}
export function optimiseLine(w: Workload) {
  const current = getModel(w.modelId);
  const factor = 1 - w.existingDiscountPercent / 100;
  const baseline = raw(current, w) * factor;
  const requiredTier = w.quality === 'must stay frontier' ? 3 : w.quality === 'good enough is fine' ? 2 : 1;
  const candidates: Candidate[] = models.filter(model => model.id === current.id || tierFor(model, w.task) >= requiredTier).map(model => {
    const stages = multiply(priceScenario(model, w), model.id === current.id ? factor : 1);
    return { model, tier: tierFor(model, w.task), monthlyCost: stages.batched, strategy: 'single', easyPercent: 0, stages,
      reason: model.id === current.id ? 'Retain your current model; only eligible pricing changes are considered.' : `Task tier ${tierFor(model, w.task)} meets the selected threshold ${requiredTier}; validate quality on your workload before switching.` };
  });
  const bestSingle = [...candidates].sort((a,b) => a.monthlyCost - b.monthlyCost || a.model.id.localeCompare(b.model.id))[0];
  const routingAllowed = w.quality !== 'must stay frontier' && !['code generation','agentic/multi-step'].includes(w.task);
  const easyPercent = routingAllowed ? (w.routingEasyPercent ?? 20) : 0;
  const currentStages = multiply(priceScenario(current,w),factor);
  const routes: Candidate[] = easyPercent > 0 ? models.filter(model => tierFor(model,w.task) === 1 && model.id !== current.id).map(model => {
    const fraction = easyPercent / 100;
    const easy = priceScenario(model,{...w,requests:w.requests*fraction});
    const retained = priceScenario(current,{...w,requests:w.requests*(1-fraction)});
    const cost = retained.batched * factor + easy.batched;
    return { model, tier: 1, monthlyCost: cost, strategy: 'routing', easyPercent,
      stages: { raw: baseline, cached: currentStages.cached, batched: currentStages.batched },
      reason: `Route an assumed ${easyPercent}% easy share to ${model.name}; keep the rest on ${current.name}. Requires routing rules and quality evaluation; router overhead is excluded.` };
  }) : [];
  const bestRoute = routes.sort((a,b) => a.monthlyCost-b.monthlyCost)[0];
  const selected = bestRoute && bestRoute.monthlyCost < bestSingle.monthlyCost ? bestRoute : bestSingle;
  const stages = selected.stages;
  const contributions = selected.strategy === 'single'
    ? { model: baseline - stages.raw, caching: stages.raw - stages.cached, batch: stages.cached - stages.batched, routing: 0 }
    : { model: 0, caching: baseline - stages.cached, batch: stages.cached - stages.batched, routing: stages.batched - selected.monthlyCost };
  return { baseline, selected, alternatives: candidates.sort((a,b) => a.monthlyCost-b.monthlyCost || a.model.id.localeCompare(b.model.id)).slice(0,3), routingScenario: bestRoute ?? null,
    requiredTier, contributions, monthlySavings: Math.max(0,baseline-selected.monthlyCost) };
}
export function calculateReport(input: unknown) {
  const baseline = calculateBaseline(input);
  const lines = baseline.lines.map(line => optimiseLine(line.workload));
  const optimisedMonthly = lines.reduce((sum,line) => sum+line.selected.monthlyCost,0);
  const monthlySavings = Math.max(0,baseline.monthlyCost-optimisedMonthly);
  const contributions = lines.reduce((sum,line) => ({ model: sum.model+line.contributions.model, caching: sum.caching+line.contributions.caching, batch: sum.batch+line.contributions.batch, routing: sum.routing+line.contributions.routing }), {model:0,caching:0,batch:0,routing:0});
  const optimisation = { lines, optimisedMonthly, monthlySavings, annualSavings: monthlySavings*12, contributions,
    meterline: { discountPercent: 20, estimatedMonthly: optimisedMonthly*.8, additionalMonthlySavings: optimisedMonthly*.2,
      basis: 'Illustrative 20% reduction of the selected public-price scenario, assuming compatibility with its pricing levers. Not a provider offer. Suppressed if an existing flat contractual discount is entered to avoid assuming discount stacking.' },
    verdict: baseline.monthlyCost === 0 ? 'No estimated API spend under these inputs.' : monthlySavings < .01 ? 'Your setup is already cost-efficient under the supplied assumptions.' : monthlySavings < 50 ? 'Your setup has modest potential savings.' : 'Your setup has potential savings.',
    assumptions: [
      'Paid Standard text pricing. Up to 100,000 input and 16,000 output tokens per request. No taxes, tool fees, cache storage or non-text charges.',
      'Alternative models use identical token volumes as a planning assumption; tokenisation, reasoning and retries can differ. Task tiers are documented judgments, not quality guarantees.',
      'Monthly request counts can be user-confirmed estimates derived from token averages. Confirm the usage period and whether totals include input, output or both.',
      'Current-model contractual discounts do not transfer to other models. Already-enabled caching or batch pricing is not reflected: enter uncached standard traffic only.',
      'Caching uses your hit-rate assumption (default 80%), at least one cold request and provider write charges. Gemini 4 leaves a conservative 2,050-token tail uncached. Cache and batch discounts never stack.',
      'Batch applies only to delay-tolerant traffic when cheaper than synchronous caching. Unsupported or unverified levers receive zero savings.',
      'Routing assumes a user-adjustable 20% easy share by default; disabled for frontier, code and agentic workloads. No routing calls are executed; overhead is excluded.',
      'DeepSeek uses peak prices conservatively; off-peak scheduling is not modelled. Only two distinct current models are listed; no third model is invented.',
    ],
  };
  if (baseline.lines.some(line => line.workload.existingDiscountPercent > 0)) {
    optimisation.meterline.estimatedMonthly = optimisedMonthly;
    optimisation.meterline.additionalMonthlySavings = 0;
  }
  return { ...baseline, optimisation };
}
export type Optimisation = ReturnType<typeof calculateReport>['optimisation'];
