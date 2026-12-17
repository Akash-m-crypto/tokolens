'use client';
import { useState } from 'react';
export default function ShareReport() {
  const [notice,setNotice]=useState('');
  async function copy() {
    try {await navigator.clipboard.writeText(window.location.origin+window.location.pathname);setNotice('Report link copied. Anyone with the link can view this estimate.');}
    catch {setNotice('Copy this page address from your browser to share the report.');}
  }
  return <div className="share-actions"><button type="button" className="secondary" onClick={copy}>Copy report link</button>{notice&&<p role="status" className="quiet">{notice}</p>}</div>;
}
