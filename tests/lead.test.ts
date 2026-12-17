import { afterEach,expect,it,vi } from 'vitest';
import { leadSchema } from '../lib/lead-schema';
import { sendReportEmail } from '../lib/report-email';
const input={reportId:'56e6dff8-d256-4290-b57b-decf145fdcde',email:' person@example.com ',consent:true};
const mail={leadId:'example-lead',reportId:input.reportId,email:'person@example.com'};
afterEach(()=>vi.unstubAllEnvs());
function enable() {vi.stubEnv('EMAIL_FREE_TIER_CONFIRMED','true');vi.stubEnv('RESEND_API_KEY','fake-test-key');vi.stubEnv('RESEND_FROM','reports@example.com');vi.stubEnv('APP_URL','https://tokolens.example');}
it('normalises contact input and requires explicit consent',()=>{
  expect(leadSchema.parse(input)).toMatchObject({email:'person@example.com',company:'',priceAlerts:false,requestCall:false});
  for(const patch of [{consent:false},{email:'invalid'},{company:'x'.repeat(121)},{website:'spam'},{unexpected:'extra'}]) expect(leadSchema.safeParse({...input,...patch}).success).toBe(false);
});
it('does not send email without free-tier acknowledgement',async()=>{
  enable();vi.stubEnv('EMAIL_FREE_TIER_CONFIRMED','false');const fetcher=vi.fn();
  expect(await sendReportEmail(mail,fetcher)).toBe('unavailable');expect(fetcher).not.toHaveBeenCalled();
});
it('limits the shared test sender to the configured account owner',async()=>{
  enable();vi.stubEnv('RESEND_FROM','onboarding@resend.dev');vi.stubEnv('RESEND_TEST_RECIPIENT','owner@example.com');const fetcher=vi.fn();
  expect(await sendReportEmail(mail,fetcher)).toBe('unavailable');expect(fetcher).not.toHaveBeenCalled();
});
it('sends a bounded plain-text report email with an idempotency key',async()=>{
  enable();const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify({id:'provider-email-id'})));
  expect(await sendReportEmail(mail,fetcher)).toBe('accepted');
  const init=fetcher.mock.calls[0][1],body=JSON.parse(init.body);
  expect(init.headers['Idempotency-Key']).toBe('report-example-lead');expect(init.signal).toBeInstanceOf(AbortSignal);
  expect(body.text).toContain(`https://tokolens.example/reports/${input.reportId}`);expect(body.to).toEqual(['person@example.com']);expect(body.html).toBeUndefined();
});
it('does not claim delivery on provider refusal, malformed output or timeout',async()=>{
  enable();
  for(const response of [new Response('{}',{status:403}),new Response('{}'),new Response('not json')]) expect(await sendReportEmail(mail,vi.fn().mockResolvedValue(response))).toBe('failed');
  const fetcher=vi.fn().mockRejectedValue(new Error('timeout'));expect(await sendReportEmail(mail,fetcher)).toBe('failed');expect(fetcher).toHaveBeenCalledTimes(1);
});
