import { NextResponse } from 'next/server';
import { leadSchema } from '../../../lib/lead-schema';
import { captureLead,recordEmailStatus } from '../../../lib/lead-storage';
import { sendReportEmail } from '../../../lib/report-email';
import { intakeIdentity,IntakeUnavailable } from '../../../lib/intake-budget';
import { loadReport } from '../../../lib/storage';
import { appUrl } from '../../../lib/report-sharing';
export const runtime='nodejs';
const reply=(value:object,status=200)=>NextResponse.json(value,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request:Request) {
  try {
    if(request.headers.get('origin')!==appUrl()) return reply({error:'Submit this form from the TokoLens report page.'},403);
    const text=await request.text();
    if(text.length>8000) return reply({error:'Contact details are too long.'},413);
    let input:unknown;
    try {input=JSON.parse(text);} catch {return reply({error:'Invalid contact details.'},400);}
    const parsed=leadSchema.safeParse(input);
    if(!parsed.success) return reply({error:'Enter a valid email, check the optional fields and confirm consent.'},422);
    const subject=intakeIdentity(request);
    const report=await loadReport(parsed.data.reportId);
    if(!report) return reply({error:'Report not found.'},404);
    if(parsed.data.requestCall && (!report.optimisation||report.optimisation.monthlySavings<=1000)) return reply({error:'A consultation request is available for estimated savings above $1,000/month.'},422);
    const lead=await captureLead(parsed.data,subject);
    if(!lead) return reply({message:'This report already has a saved request for that address. You can still copy the report link.'});
    const status=lead.shouldSend?await sendReportEmail({leadId:lead.id,reportId:parsed.data.reportId,email:parsed.data.email}):'unavailable';
    await recordEmailStatus(lead.id,status);
    return reply({message:status==='accepted'?'Your report email was accepted for sending. Check your inbox.':status==='failed'?'Your request was saved, but email sending could not be confirmed. Copy your report link to keep it.':'Your request was saved. Email delivery is not available for this address yet; copy your report link to keep it.'},201);
  } catch(error) {
    if(error instanceof IntakeUnavailable) return reply({error:error.message},error.status);
    return reply({error:'Contact capture could not complete. Your report remains available; copy its link.'},503);
  }
}
