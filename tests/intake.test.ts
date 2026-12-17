import { afterEach, expect,it,vi } from 'vitest';
import { validateIntakeOutput,toReviewWorkloads } from '../lib/intake-schema';
import { inputSchema } from '../lib/schema';
import { IntakeOutputInvalid,runIntake } from '../lib/intake-service';
import { intakeJsonSchema } from '../lib/intake-prompt';
import { intakeIdentity,intakePolicy } from '../lib/intake-budget';
import { generateIntake,rejectedGeminiRequest } from '../lib/gemini-intake';
const line={modelId:'gemini-4-carbon',requests:40000,inputTokens:1500,outputTokens:300,task:'chat',quality:'good enough is fine',repeatedPrefixPercent:0,delayTolerantPercent:0,existingDiscountPercent:0,inferred:['quality','repeatedPrefixPercent','delayTolerantPercent','existingDiscountPercent']};
const output=JSON.stringify({workloads:[line]});
afterEach(()=>{vi.unstubAllEnvs();vi.restoreAllMocks();});
it('validates structured intake while retaining inferred field labels',()=>{
  const result=validateIntakeOutput(output);expect(result.workloads[0].requests).toBe(40000);expect(result.workloads[0].inferred).toContain('quality');
});
it('retains token-volume clarification context without treating it as cost-engine input',()=>{
  const result=validateIntakeOutput(JSON.stringify({workloads:[{...line,requests:null,tokenUsage:{totalTokens:15000000,basis:null,period:null}}]}));
  expect(result.workloads[0].tokenUsage).toEqual({totalTokens:15000000,basis:null,period:null});
  expect(toReviewWorkloads(result)[0]).not.toHaveProperty('tokenUsage');
  expect(()=>validateIntakeOutput(JSON.stringify({workloads:[{...line,tokenUsage:{totalTokens:-1,basis:null,period:null}}]}))).toThrow();
});
it('keeps unknown counts blank instead of creating a zero-cost workload',()=>{
  const result=validateIntakeOutput(JSON.stringify({workloads:[{...line,modelId:null,requests:null,inputTokens:null}]}));
  const review=toReviewWorkloads(result);expect(review[0].modelId).toBe('');expect(Number.isNaN(review[0].requests)).toBe(true);expect(inputSchema.safeParse({workloads:review}).success).toBe(false);
});
it('rejects invalid JSON, unsupported models, unknown fields and numeric strings',()=>{
  expect(()=>validateIntakeOutput('{')).toThrow();
  for(const patch of [{modelId:'made-up-model'},{requests:'40k'},{hallucinationAudit:'bad'},{inputTokens:-1}])expect(()=>validateIntakeOutput(JSON.stringify({workloads:[{...line,...patch}]}))).toThrow();
});
it('rejects unknown values falsely marked inferred and excessive workload counts',()=>{
  expect(()=>validateIntakeOutput(JSON.stringify({workloads:[{...line,requests:null,inferred:['requests']}]}))).toThrow();
  expect(()=>validateIntakeOutput(JSON.stringify({workloads:Array(4).fill(line)}))).toThrow();
});
it('repairs only contradictory unknown-field labels before returning review data',async()=>{
  const reserve=vi.fn().mockResolvedValue(undefined);
  const generate=vi.fn().mockResolvedValue(JSON.stringify({workloads:[{...line,requests:null,inputTokens:15000,outputTokens:3000,inferred:['requests','inputTokens','outputTokens'],tokenUsage:{totalTokens:15000000,basis:null,period:null}}]}));
  const result=await runIntake({description:'15M tokens, 15k input and 3k output per request'},{reserve,generate});
  expect(result.workloads[0]).toMatchObject({requests:null,inputTokens:15000,outputTokens:3000,inferred:['inputTokens','outputTokens'],tokenUsage:{totalTokens:15000000,basis:null,period:null}});
  expect(Number.isNaN(toReviewWorkloads(result)[0].requests)).toBe(true);
  expect(reserve).toHaveBeenCalledTimes(1);expect(generate).toHaveBeenCalledTimes(1);
});
it('does not use provenance repair to accept bad values or unsupported labels',async()=>{
  for(const patch of [{requests:'833'},{modelId:'unsupported-model'},{inputTokens:-1},{inferred:['tokenUsage']},{unexpected:'extra'},{tokenUsage:{totalTokens:15000000,basis:'guessed',period:null}}]) {
    await expect(runIntake({description:'A workload description'},{reserve:async()=>{},generate:async()=>JSON.stringify({workloads:[{...line,...patch}]})})).rejects.toBeInstanceOf(IntakeOutputInvalid);
  }
});
it('does not call the provider before a reservation succeeds',async()=>{
  const reserve=vi.fn().mockRejectedValue(new Error('Budget full'));const generate=vi.fn();
  await expect(runIntake({description:'40k monthly support requests'}, {reserve,generate})).rejects.toThrow('Budget full');expect(generate).not.toHaveBeenCalled();
});
it('validates input before budget or provider work',async()=>{
  const reserve=vi.fn();const generate=vi.fn();await expect(runIntake({description:'x'.repeat(3001)},{reserve,generate})).rejects.toThrow();expect(reserve).not.toHaveBeenCalled();expect(generate).not.toHaveBeenCalled();
});
it('makes a single reservation and generation without retries on malformed output',async()=>{
  const reserve=vi.fn().mockResolvedValue(undefined);const generate=vi.fn().mockResolvedValue('not JSON');
  await expect(runIntake({description:'40k monthly support requests'},{reserve,generate})).rejects.toBeInstanceOf(IntakeOutputInvalid);expect(reserve).toHaveBeenCalledTimes(1);expect(generate).toHaveBeenCalledTimes(1);
});
it('sends catalogue model IDs as an enum in the provider schema',()=>{
  const schema=JSON.stringify(intakeJsonSchema);
  expect(schema).toContain('"enum":["gemini-4-carbon"');
  expect(schema).not.toContain('"Unsupported model"');
});
it('allows known Claude model with ambiguous monthly volume to reach editable review',async()=>{
  const result=await runIntake({description:'15M tokens of Claude Fable 5.2 for marketing, 15k input and 3k output per request'},{reserve:async()=>{},generate:async()=>JSON.stringify({workloads:[{...line,modelId:'claude-fable-5-2',requests:null,inputTokens:15000,outputTokens:3000}]})});
  const review=toReviewWorkloads(result)[0];
  expect(review.modelId).toBe('claude-fable-5-2');expect(Number.isNaN(review.requests)).toBe(true);expect(review.inputTokens).toBe(15000);
});
it('classifies fractional request output without leaking generated values',async()=>{
  const result=runIntake({description:'Marketing token usage'},{reserve:async()=>{},generate:async()=>JSON.stringify({workloads:[{...line,requests:833.333}]})});
  await expect(result).rejects.toMatchObject({issues:[{field:'workloads.0.requests',code:'invalid_type'}]});
});
it('returns review data rather than calculating costs',async()=>{
  const result=await runIntake({description:'40k monthly support requests'},{reserve:async()=>{},generate:async()=>output});expect(result).toHaveProperty('workloads');expect(result).not.toHaveProperty('monthlyCost');
});
it('uses a conservative full-context budget bound below five dollars',()=>{
  const worst=(1048576*.3+65536*2.5)/1e6;
  expect(intakePolicy.reservationMicroUsd/1e6).toBeGreaterThan(worst);
  const calls=Math.floor(intakePolicy.dailyMicroUsd/intakePolicy.reservationMicroUsd);
  expect(calls).toBe(10);expect(calls*worst).toBeLessThan(5);
});
it('hashes identities and ignores spoofed proxy headers outside Vercel',()=>{
  vi.stubEnv('RATE_LIMIT_SECRET','test-secret-only-32-characters-long');vi.stubEnv('VERCEL','');
  const a=intakeIdentity(new Request('http://localhost',{headers:{'x-vercel-forwarded-for':'1.1.1.1'}}));
  const b=intakeIdentity(new Request('http://localhost',{headers:{'x-vercel-forwarded-for':'8.8.8.8'}}));expect(a).toBe(b);expect(a).toMatch(/^[0-9a-f]{64}$/);
});
it('requires a configured identity secret',()=>{
  vi.stubEnv('RATE_LIMIT_SECRET','');expect(()=>intakeIdentity(new Request('http://localhost'))).toThrow('unavailable');
});
it('sends bounded structured Gemini requests and returns only visible text',async()=>{
  vi.stubEnv('GEMINI_FREE_TIER_CONFIRMED','true');
  vi.stubEnv('GEMINI_API_KEY','unit-test-not-a-real-key');
  const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify({candidates:[{finishReason:'STOP',content:{parts:[{thought:true,text:'ignore'},{text:output}]}}]})));
  expect(await generateIntake('40k support chats',fetcher)).toBe(output);
  const init=fetcher.mock.calls[0][1];const body=JSON.parse(init.body);
  expect(body.generationConfig.maxOutputTokens).toBe(4096);expect(body.generationConfig.responseMimeType).toBe('application/json');expect(body.tools).toBeUndefined();expect(init.signal).toBeInstanceOf(AbortSignal);
});
it('rejects provider errors and truncated output without returning partial fields',async()=>{
  vi.stubEnv('GEMINI_FREE_TIER_CONFIRMED','true');
  vi.stubEnv('GEMINI_API_KEY','unit-test-not-a-real-key');
  vi.spyOn(console,'error').mockImplementation(()=>{});
  await expect(generateIntake('support chats',vi.fn().mockResolvedValue(new Response('{}',{status:429})))).rejects.toThrow('free quota');
  await expect(generateIntake('support chats',vi.fn().mockResolvedValue(new Response(JSON.stringify({candidates:[{finishReason:'MAX_TOKENS',content:{parts:[{text:'{'}]}}]}))))).rejects.toThrow('Incomplete');
});
it('reports safe provider status and reason without leaking messages or unknown details',async()=>{
  const log=vi.spyOn(console,'error').mockImplementation(()=>{});
  await expect(rejectedGeminiRequest(new Response(JSON.stringify({error:{status:'INVALID_ARGUMENT',message:'secret-key-and-description',details:[{reason:'secret-reason'},{reason:'API_KEY_INVALID'}]}}),{status:400}))).rejects.toThrow('rejected the extraction request');
  expect(log).toHaveBeenCalledWith('[intake] Gemini request rejected:',{httpStatus:400,status:'INVALID_ARGUMENT',reason:'API_KEY_INVALID'});
  expect(JSON.stringify(log.mock.calls)).not.toContain('secret');
});
it('keeps non-JSON provider errors safe and distinguishes missing models from access failures',async()=>{
  const log=vi.spyOn(console,'error').mockImplementation(()=>{});
  await expect(rejectedGeminiRequest(new Response('private HTML',{status:403}))).rejects.toThrow('denied API access');
  await expect(rejectedGeminiRequest(new Response('{}',{status:404}))).rejects.toThrow('model or endpoint');
  expect(JSON.stringify(log.mock.calls)).not.toContain('private HTML');
});
it('does not invoke Gemini without the explicit free-tier setup acknowledgement',async()=>{
  vi.stubEnv('GEMINI_API_KEY','unit-test-not-a-real-key');vi.stubEnv('GEMINI_FREE_TIER_CONFIRMED','false');
  const fetcher=vi.fn();await expect(generateIntake('support workload',fetcher)).rejects.toThrow('unavailable');expect(fetcher).not.toHaveBeenCalled();
});
