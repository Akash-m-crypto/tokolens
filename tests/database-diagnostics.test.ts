import {it,expect} from 'vitest';
import {databaseDiagnostic} from '../lib/database-diagnostics';
it('returns a known database code without logging details',()=>{
  expect(databaseDiagnostic({code:'28P01',message:'password=do-not-print',query:'private query'})).toBe('28P01');
});
it('handles nested network failures',()=>expect(databaseDiagnostic({cause:{code:'ENOTFOUND'}})).toBe('ENOTFOUND'));
it('discards arbitrary codes and messages that may contain secrets',()=>{
  expect(databaseDiagnostic({code:'postgresql://secret:password@host',message:'secret'})).toBe('DATABASE_OPERATION_FAILED');
  expect(databaseDiagnostic(null)).toBe('DATABASE_OPERATION_FAILED');
});
