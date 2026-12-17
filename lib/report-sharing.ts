import type { SavedReport } from './storage';
export function appUrl() {
  const configured=process.env.APP_URL || (process.env.VERCEL_URL?`https://${process.env.VERCEL_URL}`:'http://localhost:3000');
  const url=new URL(configured);
  if (url.username||url.password||url.search||url.hash||url.pathname!=='/'||!['http:','https:'].includes(url.protocol)) throw new Error('Invalid APP_URL');
  if (url.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(url.hostname)) throw new Error('APP_URL must use HTTPS');
  return url.origin;
}
export function reportLink(id:string) { return `${appUrl()}/reports/${id}`; }
export function reportShareSummary(report:SavedReport) {
  const savings=report.optimisation?.monthlySavings;
  const usd=(value:number)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(value);
  return savings===undefined?{headline:'Your API cost baseline',figure:usd(report.monthlyCost),caption:'Estimated monthly spend · savings not assessed',description:'A saved API cost baseline with supplied assumptions.'}
    :{headline:savings<.01?'Cost-efficient under these assumptions':savings<50?'Modest potential savings':'Potential API cost savings',figure:usd(savings),caption:'Potential monthly savings · estimate, not a guarantee',description:`${usd(savings)} potential monthly savings under supplied usage and quality assumptions. Validate quality before changing models.`};
}
