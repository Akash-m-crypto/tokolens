import { intakeJsonSchema,intakePrompt } from './intake-prompt';
import { IntakeUnavailable } from './intake-budget';
export const intakeModel = 'gemini-3.5-flash-lite';
export async function generateIntake(description: string, fetcher: typeof fetch = fetch) {
  if (process.env.GEMINI_FREE_TIER_CONFIRMED!=='true') throw new IntakeUnavailable(503,'AI intake is unavailable. Please enter your workload manually.');
  const key=process.env.GEMINI_API_KEY;
  if (!key) throw new IntakeUnavailable(503,'AI intake is unavailable. Please enter your workload manually.');
  const response=await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${intakeModel}:generateContent`,{
    method:'POST', headers:{'Content-Type':'application/json','x-goog-api-key':key},
    signal:AbortSignal.timeout(20_000),
    body:JSON.stringify({systemInstruction:{parts:[{text:intakePrompt}]},contents:[{role:'user',parts:[{text:description}]}],generationConfig:{temperature:0,maxOutputTokens:4096,responseMimeType:'application/json',responseJsonSchema:intakeJsonSchema}}),
  });
  if (!response.ok) throw new IntakeUnavailable(502,'AI intake could not complete. Please use the manual form.');
  const body=await response.text();
  if (body.length>100_000) throw new Error('Provider response too large');
  const data=JSON.parse(body);
  const candidate=data.candidates?.[0];
  if (candidate?.finishReason!=='STOP') throw new Error('Incomplete intake result');
  const text=candidate?.content?.parts?.filter((part:{thought?:boolean;text?:string})=>!part.thought && typeof part.text==='string').map((part:{text:string})=>part.text).join('');
  if (typeof text!=='string' || !text) throw new Error('Missing intake result');
  return text;
}
