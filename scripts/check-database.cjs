(async()=>{
  const path=await import('node:path');const {createRequire}=await import('node:module');
  const root=path.resolve(__dirname,'..');
  try {process.loadEnvFile(path.join(root,'.env.local'));}catch {console.log('FAIL: could not load .env.local');process.exitCode=1;return;}
  const uri=process.env.DATABASE_URL;
  if(!uri){console.log('FAIL: DATABASE_URL is empty');process.exitCode=1;return;}
  let address;try{address=new URL(uri);}catch{console.log('FAIL: DATABASE_URL is not a valid URI');process.exitCode=1;return;}
  console.log('Password present: '+Boolean(address.password));
  console.log('Session pooler port 5432: '+(address.port==='5432'));
  console.log('Supabase pooler hostname format: '+address.hostname.endsWith('.pooler.supabase.com'));
  console.log('TokoLens project username: '+(decodeURIComponent(address.username)==='postgres.ghqazlecuhylrfqfaihb'));
  const postgres=createRequire(__filename)('postgres');
  const sql=postgres(uri,{max:1,prepare:false,ssl:'require',connect_timeout:10,idle_timeout:2});
  try {
    await sql`select 1 as connected`;
    const tables=await sql`select tablename from pg_tables where schemaname='public' and tablename in ('reports','intake_daily_budget','intake_rate_limits')`;
    console.log('PASS: database connection established over SSL.');console.log('Required tables found: '+tables.length+'/3');
  }catch(error){
    const candidate=error.code||error.cause?.code;
    const allowed=new Set(['28P01','28000','42501','42P01','ENOTFOUND','EAI_AGAIN','ECONNREFUSED','ETIMEDOUT','CONNECT_TIMEOUT','ECONNRESET','SELF_SIGNED_CERT_IN_CHAIN','DEPTH_ZERO_SELF_SIGNED_CERT','UNABLE_TO_VERIFY_LEAF_SIGNATURE','CERT_HAS_EXPIRED','ERR_TLS_CERT_ALTNAME_INVALID']);
    const code=allowed.has(candidate)?candidate:'DATABASE_OPERATION_FAILED';
    console.log('FAIL: '+code);
    if(code==='28P01'||code==='28000')console.log('Check the database password and exact pooled username. URI passwords must be correctly encoded.');
    if(code==='SELF_SIGNED_CERT_IN_CHAIN'||code==='UNABLE_TO_VERIFY_LEAF_SIGNATURE')console.log('Certificate trust failed. Do not disable certificate checking; report this code for a CA configuration fix.');
    if(code==='ENOTFOUND'||code==='EAI_AGAIN')console.log('Check the copied pooler hostname and whether this terminal can resolve it.');
    process.exitCode=1;
  }finally{await sql.end({timeout:1});}
})().catch(()=>{console.error('FAIL: diagnostic could not complete; no credentials were printed.');process.exitCode=1;});
