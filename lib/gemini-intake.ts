import { intakeJsonSchema,intakePrompt } from './intake-prompt';
import { IntakeUnavailable } from './intake-budget';
export const intakeModel = 'gemini-3.5-flash-lite';
export async function rejectedGeminiRequest(response:Response):Promise<never> {
  let status='UNKNOWN';
  let reason='UNKNOWN';
  try {
    const text=await response.text();
    if (text.length<=100_000) {
      const error=JSON.parse(text)?.error;
      if (['INVALID_ARGUMENT','UNAUTHENTICATED','PERMISSION_DENIED','NOT_FOUND','RESOURCE_EXHAUSTED','FAILED_PRECONDITION','UNAVAILABLE','INTERNAL'].includes(error?.status)) status=error.status;
      const details=Array.isArray(error?.details)?error.details:[];
      for (const detail of details) if (['API_KEY_INVALID','API_KEY_EXPIRED','API_KEY_SERVICE_BLOCKED','API_KEY_HTTP_REFERRER_BLOCKED','API_KEY_IP_ADDRESS_BLOCKED','SERVICE_DISABLED','BILLING_DISABLED','RATE_LIMIT_EXCEEDED','QUOTA_EXCEEDED','CONSUMER_INVALID'].includes(detail?.reason)) {reason=detail.reason;break;}
    }
  } catch { /* Provider body may not be JSON. Never log raw messages or content. */ }
  console.error('[intake] Gemini request rejected:',{httpStatus:response.status,status,reason});
  const message=response.status===429
    ? 'Gemini free quota or rate limit is unavailable. Continue with manual entry; no paid fallback is used.'
    : response.status===400
      ? 'Gemini rejected the extraction request (400). Please use manual entry while the API configuration is checked.'
      : response.status===401 || response.status===403
        ? 'Gemini denied API access. Check the server key and project permissions; manual entry is available.'
        : response.status===404
          ? 'The configured Gemini model or endpoint is unavailable. Please use manual entry.'
          : 'AI intake could not complete. Please use the manual form.';
  throw new IntakeUnavailable(response.status===429?429:502,message);
}
export async function generateIntake(description: string, fetcher: typeof fetch = fetch) {
  if (process.env.GEMINI_FREE_TIER_CONFIRMED!=='true') throw new IntakeUnavailable(503,'AI intake is unavailable. Please enter your workload manually.');
  const key=process.env.GEMINI_API_KEY;
  if (!key) throw new IntakeUnavailable(503,'AI intake is unavailable. Please enter your workload manually.');
  const response=await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${intakeModel}:generateContent`,{
    method:'POST', headers:{'Content-Type':'application/json','x-goog-api-key':key},
    signal:AbortSignal.timeout(20_000),
    body:JSON.stringify({systemInstruction:{parts:[{text:intakePrompt}]},contents:[{role:'user',parts:[{text:description}]}],generationConfig:{temperature:0,maxOutputTokens:4096,responseMimeType:'application/json',responseJsonSchema:intakeJsonSchema}}),
  });
  if (!response.ok) return rejectedGeminiRequest(response);
  const body=await response.text();
  if (body.length>100_000) throw new Error('Provider response too large');
  const data=JSON.parse(body);
  const candidate=data.candidates?.[0];
  if (candidate?.finishReason!=='STOP') throw new Error('Incomplete intake result');
  const text=candidate?.content?.parts?.filter((part:{thought?:boolean;text?:string})=>!part.thought && typeof part.text==='string').map((part:{text:string})=>part.text).join('');
  if (typeof text!=='string' || !text) throw new Error('Missing intake result');
  return text;
}
