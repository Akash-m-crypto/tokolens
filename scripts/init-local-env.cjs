(async()=>{
  const fs=await import('node:fs/promises');
  const crypto=await import('node:crypto');
  const source=await fs.readFile('.env.example','utf8');
  const content=source.replace(/^RATE_LIMIT_SECRET=$/m,'RATE_LIMIT_SECRET='+crypto.randomBytes(32).toString('hex'));
  try { await fs.writeFile('.env.local',content,{flag:'wx',mode:0o600}); console.log('Created .env.local. Set DATABASE_URL and GEMINI_API_KEY privately; no secret values were printed.'); }
  catch(error) { if(error.code==='EEXIST') console.log('.env.local already exists; it was not overwritten.'); else throw error; }
})().catch(error=>{console.error(error.code||'Local settings creation failed');process.exitCode=1;});
