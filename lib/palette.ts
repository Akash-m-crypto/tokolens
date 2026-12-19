export const PALETTE_STORAGE_KEY='tokolens-palette-v1';
const PALETTE_EVENT='tokolens-palette-change';
export type Palette='classic'|'pastel';
export const DEFAULT_PALETTE:Palette='pastel';
export function resolvePalette(value:unknown):Palette {
  return value==='classic'?'classic':DEFAULT_PALETTE;
}
// Fixed, allowlisted values only. Runs in <head> before page content paints.
export const paletteBootstrap=`(()=>{let p='${DEFAULT_PALETTE}';try{const s=localStorage.getItem('${PALETTE_STORAGE_KEY}');if(s==='classic'||s==='pastel')p=s;}catch{}document.documentElement.dataset.palette=p;})();`;
export function paletteServerSnapshot():Palette {return DEFAULT_PALETTE;}
export function paletteSnapshot():Palette {
  return resolvePalette(document.documentElement.dataset.palette);
}
export function setPalette(palette:Palette):boolean {
  const selected=resolvePalette(palette);
  document.documentElement.dataset.palette=selected;
  let persisted=true;
  try {window.localStorage.setItem(PALETTE_STORAGE_KEY,selected);} catch {persisted=false;}
  window.dispatchEvent(new Event(PALETTE_EVENT));
  return persisted;
}
export function subscribePalette(onChange:()=>void) {
  const localChange=()=>onChange();
  const storageChange=(event:StorageEvent)=>{
    if(event.key!==PALETTE_STORAGE_KEY&&event.key!==null)return;
    document.documentElement.dataset.palette=resolvePalette(event.newValue);
    onChange();
  };
  window.addEventListener(PALETTE_EVENT,localChange);
  window.addEventListener('storage',storageChange);
  return ()=>{
    window.removeEventListener(PALETTE_EVENT,localChange);
    window.removeEventListener('storage',storageChange);
  };
}
