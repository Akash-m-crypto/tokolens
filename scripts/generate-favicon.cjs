// Reproducible 32px T mark. No fonts, network calls or image dependencies.
(async()=>{
  const fs=await import('node:fs/promises');
  const path=await import('node:path');
  const size=32,pixels=Buffer.alloc(size*size*4),mask=Buffer.alloc(size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++) {
    const alpha=Math.round(Math.max(0,Math.min(1,15.5-Math.hypot(x+.5-16,y+.5-16)))*255);
    const letter=(x>=8&&x<24&&y>=7&&y<12)||(x>=13&&x<19&&y>=7&&y<26);
    const [r,g,b]=letter?[40,38,60]:[213,145,164];
    const index=((size-1-y)*size+x)*4;
    pixels.set([b,g,r,alpha],index);
    if(!alpha)mask[(size-1-y)*4+Math.floor(x/8)]|=1<<(7-x%8);
  }
  const dib=Buffer.alloc(40);
  dib.writeUInt32LE(40,0);dib.writeInt32LE(size,4);dib.writeInt32LE(size*2,8);
  dib.writeUInt16LE(1,12);dib.writeUInt16LE(32,14);dib.writeUInt32LE(pixels.length,20);
  const header=Buffer.alloc(22);
  header.writeUInt16LE(1,2);header.writeUInt16LE(1,4);
  header[6]=size;header[7]=size;header.writeUInt16LE(1,10);header.writeUInt16LE(32,12);
  header.writeUInt32LE(dib.length+pixels.length+mask.length,14);header.writeUInt32LE(22,18);
  await fs.writeFile(path.resolve(__dirname,'../app/favicon.ico'),Buffer.concat([header,dib,pixels,mask]));
  console.log('Generated app/favicon.ico.');
})().catch(error=>{console.error(error.code||'Favicon generation failed');process.exitCode=1;});
