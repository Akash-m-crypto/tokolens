export type TokenBasis = 'combined'|'input'|'output';
export type UsagePeriod = 'month'|'week'|'day';
export function estimateMonthlyRequests(input:{totalTokens:number;basis:TokenBasis|'';period:UsagePeriod|'';inputTokens:number;outputTokens:number}) {
  if (!input.basis || !input.period) return {error:'Confirm what the total includes and which period it covers.'} as const;
  if (!Number.isSafeInteger(input.totalTokens) || input.totalTokens<=0) return {error:'Enter a positive whole-number token total, for example 15000000 for 15M.'} as const;
  const tokensPerRequest=input.basis==='input'?input.inputTokens:input.basis==='output'?input.outputTokens:input.inputTokens+input.outputTokens;
  if (!Number.isFinite(tokensPerRequest) || tokensPerRequest<=0) return {error:'Complete the relevant average tokens per request first.'} as const;
  const monthlyFactor=input.period==='month'?1:input.period==='week'?30/7:30;
  const exact=input.totalTokens/tokensPerRequest*monthlyFactor;
  const requests=Math.round(exact);
  if (!Number.isFinite(exact)||requests<1||requests>100_000_000) return {error:'The estimate is outside the supported range of 1 to 100,000,000 monthly requests. Enter a supported workload manually.'} as const;
  return {requests,exact,tokensPerRequest,monthlyFactor} as const;
}
