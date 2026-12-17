import { reportLink } from './report-sharing';
export function emailMode() {
  return process.env.RESEND_API_KEY&&process.env.RESEND_FROM&&process.env.EMAIL_FREE_TIER_CONFIRMED==='true'?'enabled':'disabled';
}
export async function sendReportEmail(input:{leadId:string;reportId:string;email:string},fetcher:typeof fetch=fetch):Promise<'accepted'|'unavailable'|'failed'> {
  if(emailMode()==='disabled') return 'unavailable';
  // A shared test sender can only send to the configured account owner.
  // Enable general delivery only after configuring a verified custom sender.
  const from=process.env.RESEND_FROM!;
  if(/@resend\.dev>?$/i.test(from)&&input.email!==process.env.RESEND_TEST_RECIPIENT?.trim().toLowerCase()) return 'unavailable';
  const link=reportLink(input.reportId);
  try {
    const response=await fetcher('https://api.resend.com/emails',{
      method:'POST',headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json','User-Agent':'TokoLens/0.1','Idempotency-Key':`report-${input.leadId}`},
      signal:AbortSignal.timeout(10_000),body:JSON.stringify({from,to:[input.email],subject:'Your TokoLens cost report',text:`Your saved cost estimate is ready:\n\n${link}\n\nAnyone with this link can view the workload and estimated costs. Estimates depend on your supplied assumptions; validate quality before changing models.\n\nTokoLens by Meterline`}),
    });
    if(!response.ok) return 'failed';
    const body=await response.json();
    return typeof body?.id==='string'?'accepted':'failed';
  } catch {return 'failed';}
}
