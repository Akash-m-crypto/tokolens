'use client';
import { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { models } from '../lib/catalog';
import { inputSchema, type Workload } from '../lib/schema';
import { restoreDraft, persistDraft } from '../lib/draft-storage';
const initial = (): Workload => ({ modelId: models[0].id, requests: 40000, inputTokens: 1500, outputTokens: 300, task: 'chat', quality: 'good enough is fine', repeatedPrefixPercent: 0, delayTolerantPercent: 0, existingDiscountPercent: 0 });
export default function WorkloadForm({ storage }: { storage: string }) {
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  // Server HTML and the first hydration render agree. Only mount the form once
  // browser storage is available, so its lazy initializer cannot overwrite a draft.
  if (!ready) return <section className="form-panel" aria-busy="true"><p role="status">Preparing your workload form…</p></section>;
  return <BrowserWorkloadForm storage={storage}/>;
}
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
function BrowserWorkloadForm({ storage }: { storage: string }) {
  const [draft, setDraft] = useState(() => restoreDraft(() => window.localStorage, [initial()]));
  const { workloads, notice } = draft;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  function setWorkloads(change: (lines: Workload[]) => Workload[]) {
    const next = change(workloads);
    const notice = persistDraft(() => window.localStorage, next);
    setDraft({ workloads: next, notice });
  }
  function update(index: number, patch: Partial<Workload>) { setWorkloads(lines => lines.map((line, i) => i === index ? { ...line, ...patch } : line)); }
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError('');
    const parsed = inputSchema.safeParse({ workloads });
    if (!parsed.success) { setError(parsed.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`).join('; ')); return; }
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
    <fieldset disabled={busy} className="workloads">
    {workloads.map((line, index) => <section className="workload" key={index}>
      <div className="section-head"><h3>Workload {String(index + 1).padStart(2, '0')}</h3>{workloads.length > 1 && <button type="button" className="text-button" onClick={() => setWorkloads(lines => lines.filter((_, i) => i !== index))}>Remove workload {index + 1}</button>}</div>
      <div className="grid">
      <label className="wide">Current model<select value={line.modelId} onChange={e => update(index, { modelId: e.target.value })}>{[...new Set(models.map(model => model.provider))].map(provider => <optgroup key={provider} label={provider}>{models.filter(model => model.provider === provider).map(model => <option key={model.id} value={model.id}>{model.name}</option>)}</optgroup>)}</select></label>
      {([['requests', 'Requests / month', 100_000_000], ['inputTokens', 'Input tokens / request', 100_000], ['outputTokens', 'Output tokens / request', 16_000]] as const).map(([field, label, max]) => <label key={field}>{label}<input required type="number" min="0" max={max} step="1" value={Number.isNaN(line[field]) ? '' : line[field]} onChange={e => update(index, { [field]: e.target.valueAsNumber })}/></label>)}
      <label>Task<select value={line.task} onChange={e => update(index, { task: e.target.value as Workload['task'] })}>{['chat','classification/extraction','summarisation','code generation','RAG/Q&A','agentic/multi-step'].map(task => <option key={task}>{task}</option>)}</select></label>
      <label className="wide">Quality requirement<select value={line.quality} onChange={e => update(index, { quality: e.target.value as Workload['quality'] })}>{['must stay frontier','good enough is fine','cheapest that works'].map(quality => <option key={quality}>{quality}</option>)}</select></label>
      </div>
      <details><summary>Refine assumptions · existing discounts</summary><p className="quiet">A repeated prefix does not guarantee cache hits. Adjust expected hit rate and easy-request share; both are planning assumptions. Set routing to 0 to disable it. Contract discounts apply only to the current model. Long-context prices above 100,000 input tokens are outside this snapshot.</p><div className="grid">{([['repeatedPrefixPercent','Repeated input prefix (%)'],['delayTolerantPercent','Requests that can wait 24h (%)'],['existingDiscountPercent','Existing flat discount (%)'],['cacheHitPercent','Expected cache hit rate (%)'],['routingEasyPercent','Assumed easy routing share (%)']] as const).map(([field,label]) => <label key={field}>{label}<input type="number" required min="0" max="100" step="0.1" value={Number.isNaN(line[field]) ? '' : line[field] ?? (field === 'cacheHitPercent' ? 80 : 20)} onChange={e => update(index, { [field]: e.target.valueAsNumber })}/></label>)}</div></details>
    </section>)}
    <button className="secondary" type="button" disabled={workloads.length >= 10} onClick={() => setWorkloads(lines => [...lines, initial()])}>+ Add workload</button>
    </fieldset>
    <div className="submit-area"><p className="quiet">Generating saves a report accessible to anyone with its link. {storage === 'local' && 'Local preview: reports are saved on this computer and links work only while this app is running.'}</p>{error && <p role="alert" className="error">{error}</p>}<button className="primary" type="submit" disabled={busy}>{busy ? 'Saving your estimate…' : 'Find potential savings →'}</button></div>
  </form>;
}
