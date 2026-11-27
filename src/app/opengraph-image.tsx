import { ImageResponse } from 'next/og';
export const alt='NORTH — Advancing research. Improving human health.';
export const size={width:1200,height:630};
export const contentType='image/png';
export default function OpenGraphImage(){return new ImageResponse(<div style={{display:'flex',flexDirection:'column',width:'100%',height:'100%',background:'#ffffff',padding:'70px 85px',borderLeft:'16px solid #00ffff',color:'#030194'}}><div style={{fontSize:56,fontWeight:700,marginBottom:65}}>NORTH</div><div style={{fontSize:64,fontWeight:700,letterSpacing:-2}}>Advancing research.</div><div style={{fontSize:64,fontWeight:700,letterSpacing:-2,color:'#030194',marginTop:15}}>Improving human health.</div><div style={{fontSize:23,marginTop:70,color:'#5c5c76'}}>Northern Organisation for Research, Therapeutics &amp; Health</div></div>,size)}
