import { NextResponse } from 'next/server';
import { calculateBaseline } from '../../../lib/engine';
import { inputSchema } from '../../../lib/schema';
import { saveReport } from '../../../lib/storage';
export const runtime = 'nodejs';
export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > 32_000) return NextResponse.json({ error: 'Workload input is too large.' }, { status: 413 });
  let input: unknown;
  try { input = JSON.parse(raw); }
  catch { return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 }); }
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join('; ') }, { status: 400 });
  try {
    const report = await saveReport(calculateBaseline(parsed.data));
    return NextResponse.json({ id: report.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Report could not be saved. Your form is preserved; please try again.' }, { status: 503 });
  }
}
