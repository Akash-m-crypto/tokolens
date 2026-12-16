import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { generateIntake } from '../../../lib/gemini-intake';
import { intakeIdentity, IntakeUnavailable, reserveIntakeAllowance } from '../../../lib/intake-budget';
import { IntakeOutputInvalid, runIntake } from '../../../lib/intake-service';
export const runtime='nodejs';
export async function POST(request:Request) {
  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_FREE_TIER_CONFIRMED!=='true') throw new IntakeUnavailable(503,'AI intake is unavailable. Please enter your workload manually.');
    const text=await request.text();
    if (text.length>16000) return NextResponse.json({error:'Description is too long. Use up to 3,000 characters.'},{status:413});
    let input:unknown;
    try {input=JSON.parse(text);} catch {return NextResponse.json({error:'Invalid request.'},{status:400});}
    const result=await runIntake(input,{reserve:()=>reserveIntakeAllowance(intakeIdentity(request)),generate:generateIntake});
    return NextResponse.json(result,{headers:{'Cache-Control':'no-store'}});
  } catch(error) {
    if (error instanceof IntakeUnavailable) return NextResponse.json({error:error.message},{status:error.status,headers:{'Cache-Control':'no-store'}});
    if (error instanceof IntakeOutputInvalid) {
      console.error('[intake] output validation failed:',error.issues);
      return NextResponse.json({error:error.message},{status:502,headers:{'Cache-Control':'no-store'}});
    }
    if (error instanceof ZodError) return NextResponse.json({error:'Enter a description between 10 and 3,000 characters.'},{status:422,headers:{'Cache-Control':'no-store'}});
    return NextResponse.json({error:'AI intake could not complete. Your manual form is still available.'},{status:502});
  }
}
