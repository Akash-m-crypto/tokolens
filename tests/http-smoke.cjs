const base = 'http://127.0.0.1:3100';
(async () => {
  const assert = (await import('node:assert/strict')).default;
  let home;
  for(let attempt=0;attempt<30;attempt++) {
    try {home=await fetch(base);if(home.ok)break;} catch {}
    await new Promise(resolve=>setTimeout(resolve,300));
  }
  assert(home?.ok,'Production homepage must load');
  const homepage=await home.text();
  assert(homepage.includes('TokoLens'));
  const workloads=[{modelId:'gemini-4-carbon',requests:40000,inputTokens:1500,outputTokens:300,task:'chat',quality:'good enough is fine',repeatedPrefixPercent:0,delayTolerantPercent:0,existingDiscountPercent:0}];
  const invalid=await fetch(base+'/api/reports',{method:'POST',body:JSON.stringify({workloads:[{...workloads[0],modelId:'invented'}]})});
  assert.equal(invalid.status,400);
  const response=await fetch(base+'/api/reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({workloads})});
  assert.equal(response.status,201);
  const {id}=await response.json();
  assert.match(id,/^[a-f0-9-]{36}$/);
  for(let read=0;read<2;read++) {
    const report=await fetch(base+'/reports/'+id); assert.equal(report.status,200);
    const html=await report.text();
    assert(html.includes('Your setup has potential savings.'));
    assert(html.includes('$480.00'));assert(html.includes('$14.64'));assert(html.includes('$5,584.32'));
    assert(html.includes('Qwen3.8 Flash'));assert(html.includes('waterfall'));
  }
  const absent=await fetch(base+'/reports/not-a-report');assert.equal(absent.status,404);
  console.log('PASS: production home, invalid-input 400, report creation 201, saved report and reload with expected figures, missing-report 404.');
  console.log('Saved local smoke-test report: '+id);
})().catch(error=>{console.error(error.message);process.exitCode=1;});
