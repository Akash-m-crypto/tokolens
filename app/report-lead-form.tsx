'use client';
import { useState } from 'react';
import ShareReport from './share-report';
export default function ReportLeadForm({reportId,savings}:{reportId:string;savings?:number}) {
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[saved,setSaved]=useState(false);
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);setMessage('');
    const data=new FormData(event.currentTarget);
    const input={reportId,email:String(data.get('email')??''),company:String(data.get('company')??''),role:String(data.get('role')??''),spendBand:String(data.get('spendBand')??''),priceAlerts:data.get('priceAlerts')==='on',requestCall:data.get('requestCall')==='on',consent:data.get('consent')==='on',website:String(data.get('website')??'')};
    try {
      const response=await fetch('/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input),signal:AbortSignal.timeout(20_000)});
      const result=await response.json();setMessage(result.message||result.error||'Unable to save your request. Copy your report link.');setSaved(response.ok);
    } catch {setMessage('The request could not be confirmed. Your report is still available; copy its link.');}
    finally {setBusy(false);}
  }
  return <section className="form-panel"><p className="eyebrow">KEEP YOUR ESTIMATE</p><h2>{savings!==undefined&&savings<50?'Keep this report and register interest in price updates.':'Keep your report for later.'}</h2><p className="quiet">Optional. Email and company details stay private and are stored separately from the public report. Email delivery depends on sender configuration; copying the report link always remains available.</p>
    {saved?<div role="status"><strong>Request saved.</strong><p className="note">{message}</p><ShareReport/></div>:<form onSubmit={submit} aria-busy={busy}><fieldset disabled={busy} className="grid">
      <label>Email<input name="email" type="email" required maxLength={254} autoComplete="email"/></label>
      <details className="wide"><summary>Company details (optional)</summary><div className="grid"><label>Company<input name="company" maxLength={120} autoComplete="organization"/></label><label>Role<input name="role" maxLength={80} autoComplete="organization-title"/></label><label>Monthly LLM spend<select name="spendBand" defaultValue=""><option value="">Prefer not to say</option><option value="under-100">Under $100</option><option value="100-1000">$100–$1,000</option><option value="1000-10000">$1,000–$10,000</option><option value="over-10000">Over $10,000</option></select></label></div></details>
      <label className="lead-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
      <label className="review-confirmation wide"><input name="consent" type="checkbox" required/>I agree to store these contact details and request an email containing this report.</label>
      <label className="review-confirmation wide"><input name="priceAlerts" type="checkbox"/>Register my interest in price-drop updates. Automated alerts are not active yet.</label>
      {(savings??0)>1000&&<label className="review-confirmation wide"><input name="requestCall" type="checkbox"/>Request follow-up about these potential savings. Meterline is fictional for this assignment; this does not book a call.</label>}
      <button className="primary" type="submit">{busy?'Saving your request…':saved?'Request saved':'Save & request report email'}</button>
    </fieldset>{message&&<p role="status" className="note">{message}</p>}</form>}</section>;
}
