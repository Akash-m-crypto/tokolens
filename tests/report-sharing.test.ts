import { afterEach,expect,it,vi } from 'vitest';
import { appUrl,reportShareSummary } from '../lib/report-sharing';
import type { SavedReport } from '../lib/storage';
afterEach(()=>vi.unstubAllEnvs());
it('uses configured origins and rejects credentials, paths and insecure public URLs',()=>{
  vi.stubEnv('APP_URL','https://tokolens.example');expect(appUrl()).toBe('https://tokolens.example');
  for(const value of ['https://user:password@example.com','https://example.com/path','http://example.com']) {vi.stubEnv('APP_URL',value);expect(()=>appUrl()).toThrow();}
});
it('does not invent savings for baseline snapshots or efficient reports',()=>{
  expect(reportShareSummary({monthlyCost:100} as SavedReport)).toMatchObject({figure:'$100.00',caption:expect.stringContaining('not assessed')});
  expect(reportShareSummary({optimisation:{monthlySavings:0}} as SavedReport)).toMatchObject({figure:'$0.00',headline:expect.stringContaining('Cost-efficient')});
});
it('publishes estimate-only summary without private lead fields',()=>{
  const summary=reportShareSummary({optimisation:{monthlySavings:75},email:'private@example.com',company:'Private company'} as unknown as SavedReport);
  expect(summary.figure).toBe('$75.00');expect(JSON.stringify(summary)).not.toContain('private@example.com');expect(JSON.stringify(summary)).not.toContain('Private company');
});
