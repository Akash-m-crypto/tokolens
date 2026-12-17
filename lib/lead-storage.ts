import { createHmac,randomUUID } from 'node:crypto';
import { database } from './database';
import { IntakeUnavailable } from './intake-budget';
import type { LeadInput } from './lead-schema';
import { emailMode } from './report-email';
export async function captureLead(input:LeadInput,subject:string) {
  if(!database) throw new IntakeUnavailable(503,'Saving contact details is unavailable. You can still copy your report link.');
  const secret=process.env.RATE_LIMIT_SECRET;
  if(!secret||secret.length<32) throw new IntakeUnavailable(503,'Contact capture is unavailable. Your report remains available.');
  const recipient=createHmac('sha256',secret).update(`lead-email:${input.email}`).digest('hex');
  const enabled=emailMode()==='enabled';
  return database.begin(async sql=>{
    // Global lock order is stable. Atomic counters bound both storage and mail attempts.
    const buckets=[['global','day',40],['global','month',1000],[`ip:${subject}`,'hour',5],[`ip:${subject}`,'day',10],[`email:${recipient}`,'day',3]] as const;
    for(const [bucket,window,limit] of buckets) {
      const rows=await sql`insert into lead_rate_limits(subject,window_name,window_start,requests) values(${bucket},${window},date_trunc(${window},now() at time zone 'UTC'),1)
        on conflict(subject,window_name,window_start) do update set requests=lead_rate_limits.requests+1 where lead_rate_limits.requests<${limit} returning requests`;
      if(!rows.length) throw new IntakeUnavailable(429,'Contact request limit reached. Your report link still works; try again later.');
    }
    const rows=await sql`insert into leads(id,report_id,email,company,role,spend_band,price_alerts,request_call,consent_at,email_status)
      values(${randomUUID()},${input.reportId}::uuid,${input.email},${input.company},${input.role},${input.spendBand},${input.priceAlerts},${input.requestCall},now(),${enabled?'pending':'unavailable'})
      on conflict(report_id,email) do nothing returning id`;
    return rows[0]?{id:String(rows[0].id),shouldSend:enabled}:null;
  });
}
export async function recordEmailStatus(id:string,status:'accepted'|'unavailable'|'failed') {
  if(database) await database`update leads set email_status=${status} where id=${id}::uuid`;
}
