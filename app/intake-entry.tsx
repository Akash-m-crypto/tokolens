'use client';
import { useState } from 'react';
import WorkloadForm from './workload-form';
import { intakeResultSchema,toReviewWorkloads,type IntakeResult } from '../lib/intake-schema';
export default function IntakeEntry({storage}:{storage:string}) {
  const [description,setDescription]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [manual,setManual]=useState(false);
  const [result,setResult]=useState<IntakeResult|null>(null);
  async function extract(event:React.FormEvent) {
    event.preventDefault();setBusy(true);setError('');
    try {
      const response=await fetch('/api/intake',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({description}),signal:AbortSignal.timeout(25_000)});
      const payload=await response.json();
      if (!response.ok) throw new Error(payload.error || 'AI intake could not complete.');
      setResult(intakeResultSchema.parse(payload));
    } catch(error) {setError(error instanceof Error && error.name!=='TimeoutError' ? error.message : 'AI intake timed out. Continue with manual entry.');setManual(true);}
    finally {setBusy(false);}
  }
  if(result) return <section><p className="note">Review every detected field. Estimates are marked; missing values must be completed. Nothing has been calculated yet.</p><WorkloadForm storage={storage} prefill={toReviewWorkloads(result)} provenance={result}/><button className="text-button" onClick={()=>{setResult(null);setManual(false);}}>Start another description</button></section>;
  return <section><form className="form-panel" onSubmit={extract} aria-busy={busy}><p className="eyebrow">DESCRIBE YOUR WORKLOAD</p><label>What do you use LLM APIs for?<textarea rows={5} required minLength={10} maxLength={3000} value={description} onChange={event=>setDescription(event.target.value)} placeholder="We use Gemini for 40k support chats each month, averaging 1,500 input and 300 output tokens per request. Some requests can wait overnight."/></label><p className="quiet">Your description is sent to Gemini for extraction. Leave out personal data, secrets and confidential prompts. Up to three workloads per description; use manual entry for more.</p><div className="intake-actions"><button className="primary" disabled={busy}>{busy?'Reading your workload…':'Review my workload'}</button><button type="button" className="secondary" onClick={()=>setManual(true)}>Enter details manually</button></div>{error&&<p role="alert" className="error">{error}</p>}</form>{manual&&<div className="manual-entry"><WorkloadForm storage={storage}/></div>}</section>;
}
