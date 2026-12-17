'use client';
import { useState } from 'react';
import type { IntakeResult } from '../lib/intake-schema';
import { estimateMonthlyRequests,type TokenBasis,type UsagePeriod } from '../lib/token-volume';
type Props={usage?:IntakeResult['workloads'][number]['tokenUsage'];inputTokens:number;outputTokens:number;onApply:(requests:number)=>void};
export default function TokenVolumeReview({usage,inputTokens,outputTokens,onApply}:Props) {
  const [total,setTotal]=useState(usage?.totalTokens??NaN);
  const [basis,setBasis]=useState<TokenBasis|''>(usage?.basis??'');
  const [period,setPeriod]=useState<UsagePeriod|''>(usage?.period??'');
  const estimate=estimateMonthlyRequests({totalTokens:total,basis,period,inputTokens,outputTokens});
  return <details className="token-clarification" open><summary>Have a total token count instead of monthly requests?</summary>
    <p>Total tokens and requests are different units. Confirm the total, what it includes and its time period before estimating requests. 15M means 15,000,000 tokens.</p>
    <div className="grid">
      <label>Total tokens<input type="number" min="1" max={Number.MAX_SAFE_INTEGER} step="1" value={Number.isNaN(total)?'':total} onChange={event=>setTotal(event.target.valueAsNumber)} placeholder="15000000"/></label>
      <label>This total includes<select value={basis} onChange={event=>setBasis(event.target.value as TokenBasis|'')}><option value="">Confirm token type</option><option value="combined">Input and output combined</option><option value="input">Input tokens only</option><option value="output">Output tokens only</option></select></label>
      <label>Usage period<select value={period} onChange={event=>setPeriod(event.target.value as UsagePeriod|'')}><option value="">Confirm time period</option><option value="month">One month</option><option value="week">One week</option><option value="day">One day</option></select></label>
    </div>
    {'error' in estimate?<p className="quiet" role="status">{estimate.error}</p>:<div role="status"><p>{total.toLocaleString('en-US')} ÷ {estimate.tokensPerRequest.toLocaleString('en-US')} tokens/request{period!=='month'?` × ${estimate.monthlyFactor.toFixed(4)} monthly factor`:''} ≈ {estimate.exact.toLocaleString('en-US',{maximumFractionDigits:2})} requests/month. Rounded estimate: <strong>{estimate.requests.toLocaleString('en-US')}</strong>.</p><p className="quiet">This uses supplied averages. Daily and weekly totals use a 30-day planning month. Review the resulting estimate before calculating costs.</p><button type="button" className="secondary" onClick={()=>onApply(estimate.requests)}>Use {estimate.requests.toLocaleString('en-US')} estimated requests/month</button></div>}
  </details>;
}
