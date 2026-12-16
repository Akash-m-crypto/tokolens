import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { database } from './database';
// Full-model upper bound: 1,048,576 input tokens at $0.30/M plus
// 65,536 output tokens at $2.50/M = $0.4784128, rounded to $0.48.
// Reserve this even though our actual input and output settings are much smaller.
export const intakePolicy = { dailyMicroUsd:5_000_000, reservationMicroUsd:480_000, perMinute:3, perDay:10 } as const;
export class IntakeUnavailable extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export function intakeIdentity(request: Request) {
  const secret=process.env.RATE_LIMIT_SECRET;
  if (!secret || secret.length<32) throw new IntakeUnavailable(503,'AI intake is unavailable. Please enter your workload manually.');
  // Vercel overwrites this header at its edge. Other deployments share one
  // conservative bucket until a trusted proxy adapter is explicitly configured.
  const supplied=process.env.VERCEL ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() : null;
  const identity=supplied && isIP(supplied) ? supplied : 'shared-development';
  return createHmac('sha256',secret).update(identity).digest('hex');
}
export async function reserveIntakeAllowance(subject: string) {
  if (!database) throw new IntakeUnavailable(503,'AI intake is unavailable. Please enter your workload manually.');
  await database.begin(async sql=>{
    for (const [window,limit] of [['minute',intakePolicy.perMinute],['day',intakePolicy.perDay]] as const) {
      const rows=await sql`
        insert into intake_rate_limits(subject, window_name, window_start, requests)
        values(${subject}, ${window}, date_trunc(${window}, now() at time zone 'UTC'), 1)
        on conflict(subject,window_name,window_start) do update
          set requests=intake_rate_limits.requests+1
          where intake_rate_limits.requests < ${limit}
        returning requests`;
      if (!rows.length) throw new IntakeUnavailable(429,'AI intake limit reached. Please use the manual form or try later.');
    }
    const budget=await sql`
      insert into intake_daily_budget(day, reserved_micro_usd)
      values((now() at time zone 'UTC')::date, ${intakePolicy.reservationMicroUsd})
      on conflict(day) do update set reserved_micro_usd=intake_daily_budget.reserved_micro_usd+${intakePolicy.reservationMicroUsd}
        where intake_daily_budget.reserved_micro_usd+${intakePolicy.reservationMicroUsd} <= ${intakePolicy.dailyMicroUsd}
      returning reserved_micro_usd`;
    if (!budget.length) throw new IntakeUnavailable(429,'Today’s AI allowance is exhausted. The manual form still works.');
  });
}
