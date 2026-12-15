import { expect, it } from 'vitest';
import { persistDraft, restoreDraft } from '../lib/draft-storage';
import type { Workload } from '../lib/schema';
const lines: Workload[] = [{ modelId: 'gemini-4-carbon', requests: 12, inputTokens: 10, outputTokens: 3, task: 'chat', quality: 'good enough is fine', repeatedPrefixPercent: 0, delayTolerantPercent: 0, existingDiscountPercent: 0 }];
function memoryStorage() {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); } };
}
it('restores a saved draft instead of replacing it with defaults', () => {
  const storage = memoryStorage();
  expect(persistDraft(() => storage, lines)).toBe('');
  expect(restoreDraft(() => storage, []).workloads).toEqual(lines);
});
it('retains the previous valid draft during an incomplete numeric edit', () => {
  const storage = memoryStorage();
  persistDraft(() => storage, lines);
  expect(persistDraft(() => storage, [{ ...lines[0], requests: NaN }])).toContain('Complete');
  expect(restoreDraft(() => storage, []).workloads).toEqual(lines);
});
it('recovers from corrupt or incompatible saved data', () => {
  for (const raw of ['{', '{"workloads":[]}']) {
    const storage = memoryStorage(); storage.setItem('tokolens:draft:v1', raw);
    const result = restoreDraft(() => storage, lines);
    expect(result.workloads).toEqual(lines); expect(result.notice).not.toBe('');
  }
});
it('handles blocked storage without losing in-memory edits', () => {
  const blocked = () => { throw new Error('Storage blocked'); };
  expect(restoreDraft(blocked, lines).workloads).toEqual(lines);
  expect(persistDraft(blocked, lines)).toContain('unavailable');
});
