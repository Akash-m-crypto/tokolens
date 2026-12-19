(async()=>{
  const assert=(await import('node:assert/strict')).default;
  const base='http://localhost:3100';
  for(let attempt=0;attempt<100;attempt++) {
    try {if((await fetch(base)).ok)break;} catch {}
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  const workload={modelId:'gemini-4-carbon',requests:40000,inputTokens:1500,outputTokens:300,task:'chat',quality:'good enough is fine',repeatedPrefixPercent:0,delayTolerantPercent:0,existingDiscountPercent:0};
  const home=await fetch(base);assert.equal(home.status,200);
  const homepage=await home.text();
  assert.ok(homepage.includes('data-palette="pastel"'));
  assert.ok(homepage.includes('aria-label="Can Can and Pigeon Post colour palette"'));
  assert.ok(homepage.indexOf('id="tokolens-palette-init"')>=0&&homepage.indexOf('id="tokolens-palette-init"')<homepage.indexOf('<body'));
  const favicon=await fetch(`${base}/favicon.ico`);assert.equal(favicon.status,200);
  assert.equal(Buffer.from(await favicon.arrayBuffer()).subarray(0,6).toString('hex'),'000001000100');
  const saved=await fetch(`${base}/api/reports`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({workloads:[workload]})});
  assert.equal(saved.status,201);const {id}=await saved.json();
  const report=await fetch(`${base}/reports/${id}`);const html=await report.text();assert.equal(report.status,200);
  for(const expected of ['Copy report link','Save &amp; request report email','og:image','twitter:card','summary_large_image']) assert.ok(html.includes(expected),`Missing ${expected}`);
  const image=await fetch(`${base}/reports/${id}/opengraph-image`);assert.equal(image.status,200);assert.match(image.headers.get('content-type'),/image\/png/);const bytes=Buffer.from(await image.arrayBuffer());assert.equal(bytes.subarray(1,4).toString(),'PNG');
  const noImage=await fetch(`${base}/reports/00000000-0000-4000-8000-000000000000/opengraph-image`);assert.equal(noImage.status,404);
  const missingIntake=await fetch(`${base}/api/intake`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({description:'40k support chats each month'})});assert.equal(missingIntake.status,503);
  const lead=JSON.stringify({reportId:id,email:'test@example.invalid',consent:true});
  const denied=await fetch(`${base}/api/leads`,{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://untrusted.example'},body:lead});assert.equal(denied.status,403);
  const noDb=await fetch(`${base}/api/leads`,{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body:lead});assert.equal(noDb.status,503);
  console.log('PASS: production report, copy-link/lead UI, OG/Twitter metadata, PNG generation, unknown-image 404, disabled intake and safe lead failures.');
})().catch(error=>{console.error(error.message);process.exitCode=1;});
