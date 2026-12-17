import ShareReport from '../../share-report';
import ReportLeadForm from '../../report-lead-form';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { loadReport, storageMode } from '../../../lib/storage';
import OptimisedReport from '../../optimised-report';
import type { Metadata } from 'next';
import { reportLink, reportShareSummary } from '../../../lib/report-sharing';
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata> {
  const {id}=await params;
  const report=await loadReport(id);
  if(!report) return {title:'Report not found | TokoLens',robots:{index:false,follow:false}};
  const summary=reportShareSummary(report);
  const url=reportLink(id);
  const title=`${summary.headline} | TokoLens`;
  return {title,description:summary.description,robots:{index:false,follow:false},openGraph:{type:'website',title,description:summary.description,url,images:[{url:`${url}/opengraph-image`,width:1200,height:630,alt:'TokoLens saved cost estimate'}]},twitter:{card:'summary_large_image',title,description:summary.description,images:[`${url}/opengraph-image`]}};
}
export const dynamic = 'force-dynamic';
const usd = (amount: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(amount);
export default async function Report({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) notFound();
  if (report.optimisation) return <OptimisedReport report={report} optimisation={report.optimisation} local={storageMode() === 'local'}/>;
  return <main className="report"><ShareReport/><Link href="/" className="back">← Create another estimate</Link><section className="verdict"><p className="eyebrow">YOUR REPORT / BASELINE ONLY</p><h1>{report.verdict}</h1><p className="lede">A transparent starting point. This report does not yet assess whether your setup is efficient.</p><p className="quiet">Saved {new Date(report.createdAt).toISOString().slice(0, 10)} · {report.pricingVersion}</p></section><section className="metrics" aria-label="Cost summary"><article><p>Estimated monthly baseline</p><strong>{usd(report.monthlyCost)}</strong></article><article><p>Annual baseline projection</p><strong>{usd(report.annualBaseline)}</strong></article><article><p>Potential savings</p><strong className="pending">Not assessed</strong></article></section><section className="form-panel"><p className="eyebrow">HOW WE GOT HERE</p><h2>Your workload breakdown</h2>{report.lines.map((line, index) => <details key={index} open={report.lines.length === 1}><summary>Workload {index + 1} · {line.model.name} · {usd(line.monthlyCost)}/month</summary><dl><dt>Task / quality</dt><dd>{line.workload.task} / {line.workload.quality}</dd><dt>Monthly requests</dt><dd>{line.workload.requests.toLocaleString('en-US')}</dd><dt>Input calculation</dt><dd>{line.workload.requests} × {line.workload.inputTokens} × ${line.model.inputPerMillion} / 1M = {usd(line.inputCost)}</dd><dt>Output calculation</dt><dd>{line.workload.requests} × {line.workload.outputTokens} × ${line.model.outputPerMillion} / 1M = {usd(line.outputCost)}</dd><dt>Existing discount</dt><dd>{line.workload.existingDiscountPercent}% applied once to {usd(line.listCost)}</dd><dt>Pricing evidence</dt><dd><a href={line.model.source} target="_blank" rel="noreferrer">Official pricing ↗</a> · checked {line.model.checked}</dd></dl></details>)}<details><summary>Assumptions and limitations</summary><ul>{report.assumptions.map(text => <li key={text}>{text}</li>)}</ul><p>Quality, prefix and delay-tolerance inputs are stored, not interpreted as savings yet.</p></details></section><ReportLeadForm reportId={report.id}/><p className="note">This URL opens the saved snapshot. Anyone with access to the app and this link can view models and usage. {storageMode() === 'local' && 'Local preview only: this is not an internet-shareable deployment.'}</p></main>;
}
