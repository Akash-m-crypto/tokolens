import { inputSchema, type Workload } from './schema';
const key = 'tokolens:draft:v1';
type DraftStorage = Pick<Storage, 'getItem' | 'setItem'>;
export function restoreDraft(storage: () => DraftStorage, fallback: Workload[]) {
  try {
    const saved = storage().getItem(key);
    if (!saved) return { workloads: fallback, notice: '' };
    const parsed = inputSchema.safeParse(JSON.parse(saved));
    if (parsed.success) return { workloads: parsed.data.workloads, notice: '' };
    return { workloads: fallback, notice: 'The saved draft was incompatible. A new form is ready.' };
  } catch {
    return { workloads: fallback, notice: 'Your draft could not be restored. You can still use the form.' };
  }
}
export function persistDraft(storage: () => DraftStorage, workloads: Workload[]) {
  // Never replace a valid persisted draft with an incomplete numeric edit (NaN).
  if (!inputSchema.safeParse({ workloads }).success) return 'Complete the fields to save this draft.';
  try { storage().setItem(key, JSON.stringify({ workloads })); return ''; }
  catch { return 'Browser storage is unavailable. Keep this tab open to retain your draft.'; }
}
