// Developer-only documentation exporter. Compiles only local lib source files;
// does not execute network calls or read secret values.
(async()=>{
  const fs=await import('node:fs');const path=await import('node:path');
  const {createRequire}=await import('node:module');const ts=(await import('typescript')).default;
  const nativeRequire=createRequire(__filename);const cache=new Map();
  const root=path.resolve(__dirname,'../lib');
  function loadTs(filename) {
    if(!filename.startsWith(root+path.sep)) throw new Error('Outside documentation source directory');
    if(cache.has(filename))return cache.get(filename).exports;
    const loaded={exports:{}};cache.set(filename,loaded);
    const code=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText;
    const localRequire=specifier=>specifier.startsWith('.')?loadTs(path.resolve(path.dirname(filename),specifier+'.ts')):nativeRequire(specifier);
    new Function('require','module','exports',code)(localRequire,loaded,loaded.exports);
    return loaded.exports;
  }
  const {intakePrompt,intakeJsonSchema}=loadTs(path.join(root,'intake-prompt.ts'));
  fs.writeFileSync(path.resolve(__dirname,'../PROMPTS.md'),[
    '# Intake prompts and output schema','',
    'I use Gemini only to extract workload fields. I keep calculations and recommendations deterministic. This file is generated from the actual prompt and schema with `node scripts/export-prompts.cjs`.',
    '', '## Model and configuration','',
    'Gemini 3.5 Flash-Lite; supported generateContent API, temperature 0, maximum output 4096 tokens, JSON MIME type and JSON Schema. No tools, retrieval, external URL calls or automatic retries. The original extraction-to-report flow was verified live on 2026-12-16. The extended tokenUsage clarification schema needs a new live extraction check.',
    '', '## Full system instruction','', '```text',intakePrompt,'```',
    '', '## User message','',
    'The exact trimmed description entered by the visitor is sent as one user text part. It is bounded to 3,000 characters and treated as untrusted input, not appended as system instructions.',
    '', '## Actual JSON output schema','', '```json',JSON.stringify(intakeJsonSchema,null,2),'```',
    '', '## Why I chose this structure','',
    'Nullable fields distinguish missing information from a genuine zero. Exact catalogue IDs prevent invented models. Inferred-field labels make conversions and defaults visible. The user reviews and completes fields before the cost endpoint is called. Server validation rejects extra fields, invalid types, unsupported models, oversized values and contradictory provenance.',
    '', '## Failure cases and evolution','',
    'My automated cases reject numeric strings such as "40k" in a numeric output field, unsupported model IDs, extra audit fields, inferred values that are also null, invalid JSON and incomplete provider responses. The prompt asks the model to normalise explicit abbreviations but to leave absent token counts unknown. These are constructed regression cases; I have not claimed they came from a live early prompt. A live description containing "15M tokens" and average input/output counts exposed confusion between total tokens and monthly requests. I now preserve tokenUsage context, require confirmation of its basis and period, and offer a deterministic rounded request estimate for explicit acceptance. I do not claim the original failing response was captured: the earlier generic validation error did not identify the exact field.',
  ].join('\n')+'\n');
  console.log('Generated PROMPTS.md from the executed prompt/schema definitions.');
})().catch(error=>{console.error(error.message);process.exitCode=1;});
