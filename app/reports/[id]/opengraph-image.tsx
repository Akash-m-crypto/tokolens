import { ImageResponse } from 'next/og';
import { loadReport } from '../../../lib/storage';
import { reportShareSummary } from '../../../lib/report-sharing';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const alt='TokoLens saved cost estimate';
export const size={width:1200,height:630};
export const contentType='image/png';
export default async function Image({params}:{params:Promise<{id:string}>}) {
  const report=await loadReport((await params).id);
  if(!report) return new Response('Report not found',{status:404});
  const summary=reportShareSummary(report);
  return new ImageResponse(<div style={{display:'flex',width:'100%',height:'100%',background:'#f7f5fa',backgroundImage:'linear-gradient(125deg, #afbdd9 0%, #f7f5fa 55%, #dcb4bc 100%)',color:'#28263c',padding:64,flexDirection:'column',justifyContent:'space-between',fontFamily:'sans-serif'}}><div style={{display:'flex',fontSize:32}}>TokoLens by Meterline</div><div style={{display:'flex',flexDirection:'column'}}><div style={{display:'flex',fontSize:38}}>{summary.headline}</div><div style={{display:'flex',fontSize:100,fontWeight:700,marginTop:16}}>{summary.figure}</div><div style={{display:'flex',fontSize:26,marginTop:12}}>{summary.caption}</div></div><div style={{display:'flex',fontSize:23}}>Clear costs. Explicit assumptions. Quality needs validation.</div></div>,size);
}
