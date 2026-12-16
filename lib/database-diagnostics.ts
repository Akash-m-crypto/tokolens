const allowedCodes=new Set(['28P01','28000','42501','42P01','42703','23505','ENOTFOUND','EAI_AGAIN','ECONNREFUSED','ETIMEDOUT','CONNECT_TIMEOUT','ECONNRESET','SELF_SIGNED_CERT_IN_CHAIN','DEPTH_ZERO_SELF_SIGNED_CERT','UNABLE_TO_VERIFY_LEAF_SIGNATURE','CERT_HAS_EXPIRED','ERR_TLS_CERT_ALTNAME_INVALID']);
export function databaseDiagnostic(error:unknown):string {
  let current:unknown=error;
  for(let depth=0;depth<4;depth++) {
    if(!current||typeof current!=='object')break;
    const record=current as {code?:unknown;cause?:unknown};
    if(typeof record.code==='string'&&allowedCodes.has(record.code))return record.code;
    current=record.cause;
  }
  return 'DATABASE_OPERATION_FAILED';
}
