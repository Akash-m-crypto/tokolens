import { expect,it } from 'vitest';
import { estimateMonthlyRequests } from '../lib/token-volume';
const usage={totalTokens:15_000_000,basis:'combined' as const,period:'month' as const,inputTokens:15000,outputTokens:3000};
it('requires explicit token basis and time period',()=>{
  expect(estimateMonthlyRequests({...usage,basis:''})).toHaveProperty('error');
  expect(estimateMonthlyRequests({...usage,period:''})).toHaveProperty('error');
});
it('converts 15M combined tokens to a labelled rounded request estimate',()=>{
  const result=estimateMonthlyRequests(usage);
  expect(result).toMatchObject({requests:833,tokensPerRequest:18000,monthlyFactor:1});
  if ('exact' in result) expect(result.exact).toBeCloseTo(833.333333);
});
it('uses only the selected token basis',()=>{
  expect(estimateMonthlyRequests({...usage,basis:'input'})).toMatchObject({requests:1000});
  expect(estimateMonthlyRequests({...usage,basis:'output'})).toMatchObject({requests:5000});
});
it('normalises daily and weekly totals to a disclosed 30-day planning month',()=>{
  expect(estimateMonthlyRequests({...usage,totalTokens:18000,period:'day'})).toMatchObject({requests:30});
  expect(estimateMonthlyRequests({...usage,totalTokens:126000,period:'week'})).toMatchObject({requests:30});
});
it('rejects missing averages, invalid totals and unsupported request volumes',()=>{
  for(const patch of [{inputTokens:NaN},{totalTokens:Infinity},{totalTokens:-1},{totalTokens:1.5},{inputTokens:0,outputTokens:0},{totalTokens:1},{totalTokens:Number.MAX_SAFE_INTEGER}]) expect(estimateMonthlyRequests({...usage,...patch})).toHaveProperty('error');
});
