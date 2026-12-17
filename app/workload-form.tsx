'use client';
import { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { models } from '../lib/catalog';
import { inputSchema, type Workload } from '../lib/schema';
import { restoreDraft, persistDraft } from '../lib/draft-storage';
import type { IntakeResult } from '../lib/intake-schema';
import TokenVolumeReview from './token-volume-review';
const initial = (): Workload => ({ modelId: models[0].id, requests: 40000, inputTokens: 1500, outputTokens: 300, task: 'chat', quality: 'good enough is fine', repeatedPrefixPercent: 0, delayTolerantPercent: 0, existingDiscountPercent: 0 });
type FormProps = {storage:string;prefill?:Workload[];provenance?:IntakeResult};
export default function WorkloadForm({ storage,prefill,provenance }: FormProps) {
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  // Server HTML and the first hydration render agree. Only mount the form once
  // browser storage is available, so its lazy initializer cannot overwrite a draft.
  if (!ready) return <section className="form-panel" aria-busy="true"><p role="status">Preparing your workload form…</p></section>;
  return <BrowserWorkloadForm storage={storage} prefill={prefill} provenance={provenance}/>;
}
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
function BrowserWorkloadForm({ storage,prefill,provenance }: FormProps) {
  const [draft, setDraft] = useState(() => prefill ? {workloads:prefill,notice:''} : restoreDraft(() => window.localStorage, [initial()]));
  const { workloads, notice } = draft;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [reviewed,setReviewed]=useState(false);
  const [annotations,setAnnotations]=useState(provenance?.workloads??[]);
  const router = useRouter();
  function setWorkloads(change: (lines: Workload[]) => Workload[]) {
    const next = change(workloads);
    const notice = persistDraft(() => window.localStorage, next);
    setDraft({ workloads: next, notice });
    setReviewed(false);
  }
  function removeWorkload(index:number) {
    setWorkloads(lines=>lines.filter((_,i)=>i!==index));
    setAnnotations(lines=>lines.filter((_,i)=>i!==index));
  }
  function update(index: number, patch: Partial<Workload>) { setWorkloads(lines => lines.map((line, i) => i === index ? { ...line, ...patch } : line)); }
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError('');
    if(provenance&&!reviewed){setError('Confirm that you reviewed the detected values before calculating.');return;}
    const parsed = inputSchema.safeParse({ workloads });
    if (!parsed.success) { setError(parsed.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join('; ')); return; }
    const persistenceNotice=persistDraft(()=>window.localStorage,parsed.data.workloads);
    if(persistenceNotice)setDraft({workloads:parsed.data.workloads,notice:persistenceNotice});
    setBusy(true);
    try {
      const response = await fetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(parsed.data) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to save report.');
      router.push(`/reports/${result.id}`);
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to connect. Please retry.'); setBusy(false); }
  }
  return <form onSubmit={submit} className="form-panel" aria-busy={busy}>
    <div className="section-head"><div><p className="eyebrow">01 / YOUR WORKLOAD</p><h2>Let’s start with the numbers.</h2></div><span className="quiet">USD · monthly usage</span></div>
    <p className="note">Compare 19 models across six providers. Paid text API usage only; enter standard traffic before caching or batch discounts. Existing flat contract discounts are supported.</p>
    {notice && <p role="status" className="note">{notice}</p>}
    {provenance&&<div className="note"><strong>Detected values need your review.</strong>{annotations.map((line,index)=><p key={index}>Workload {index+1}: initially estimated/defaulted fields: {line.inferred.length?line.inferred.join(', '):'none'}. Initially missing fields: {Object.entries(line).filter(([key,value])=>key!=='inferred'&&value===null).map(([key])=>key).join(', ')||'none'}. Other fields were detected from the description; verify them too.</p>)}</div>}
    <fieldset disabled={busy} className="workloads">
    {workloads.map((line, index) => <section className="workload" key={index}>
      <div className="section-head"><h3>Workload {String(index + 1).padStart(2, '0')}</h3>{workloads.length > 1 && <button type="button" className="text-button" onClick={() => removeWorkload(index)}>Remove workload {index + 1}</button>}</div>
      <div className="grid">
      <label className="wide">Current model<select required value={line.modelId} onChange={e => update(index, { modelId: e.target.value })}><option value="">Choose the exact model</option>{[...new Set(models.map(model => model.provider))].map(provider => <optgroup key={provider} label={provider}>{models.filter(model => model.provider === provider).map(model => <option key={model.id} value={model.id}>{model.name}</option>)}</optgroup>)}</select></label>
      {([['requests', 'Requests / month', 100_000_000], ['inputTokens', 'Input tokens / request', 100_000], ['outputTokens', 'Output tokens / request', 16_000]] as const).map(([field, label, max]) => <label key={field}>{label}<input required type="number" min="0" max={max} step="1" value={Number.isNaN(line[field]) ? '' : line[field]} onChange={e => update(index, { [field]: e.target.valueAsNumber })}/></label>)}
      <label>Task<select required value={line.task} onChange={e => update(index, { task: e.target.value as Workload['task'] })}><option value="">Choose the task</option>{['chat','classification/extraction','summarisation','code generation','RAG/Q&A','agentic/multi-step'].map(task => <option key={task}>{task}</option>)}</select></label>
      <label className="wide">Quality requirement<select required value={line.quality} onChange={e => update(index, { quality: e.target.value as Workload['quality'] })}><option value="">Choose a quality requirement</option>{['must stay frontier','good enough is fine','cheapest that works'].map(quality => <option key={quality}>{quality}</option>)}</select></label>
      </div>
      {(Number.isNaN(line.requests)||annotations[index]?.tokenUsage?.totalTokens!=null)&&<TokenVolumeReview usage={annotations[index]?.tokenUsage} inputTokens={line.inputTokens} outputTokens={line.outputTokens} onApply={requests=>update(index,{requests})}/>}
      <details open={Boolean(provenance)}><summary>Refine assumptions · existing discounts</summary><p className="quiet">A repeated prefix does not guarantee cache hits. Adjust expected hit rate and easy-request share; both are planning assumptions. Set routing to 0 to disable it. Contract discounts apply only to the current model. Long-context prices above 100,000 input tokens are outside this snapshot.</p><div className="grid">{([['repeatedPrefixPercent','Repeated input prefix (%)'],['delayTolerantPercent','Requests that can wait 24h (%)'],['existingDiscountPercent','Existing flat discount (%)'],['cacheHitPercent','Expected cache hit rate (%)'],['routingEasyPercent','Assumed easy routing share (%)']] as const).map(([field,label]) => <label key={field}>{label}<input type="number" required min="0" max="100" step="0.1" value={Number.isNaN(line[field]) ? '' : line[field] ?? (field === 'cacheHitPercent' ? 80 : 20)} onChange={e => update(index, { [field]: e.target.valueAsNumber })}/></label>)}</div></details>
    </section>)}
    <button className="secondary" type="button" disabled={workloads.length >= 10} onClick={() => setWorkloads(lines => [...lines, initial()])}>+ Add workload</button>
    </fieldset>
    {provenance&&<label className="review-confirmation"><input type="checkbox" checked={reviewed} onChange={event=>setReviewed(event.target.checked)}/>I reviewed the detected values, estimates and missing fields.</label>}
    <div className="submit-area"><p className="quiet">Generating saves a report accessible to anyone with its link. {storage === 'local' && 'Local preview: reports are saved on this computer and links work only while this app is running.'}</p>{error && <p role="alert" className="error">{error}</p>}<button className="primary" type="submit" disabled={busy}>{busy ? 'Saving your estimate…' : 'Find potential savings →'}</button></div>
  </form>;
}
