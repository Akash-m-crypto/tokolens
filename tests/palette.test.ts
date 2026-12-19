import { afterEach,beforeEach,expect,it,vi } from 'vitest';
import { runInNewContext } from 'node:vm';
import { DEFAULT_PALETTE,PALETTE_STORAGE_KEY,paletteBootstrap,paletteServerSnapshot,paletteSnapshot,resolvePalette,setPalette,subscribePalette } from '../lib/palette';
let target:EventTarget;
let values:Map<string,string>;
beforeEach(()=>{
  values=new Map();target=new EventTarget();
  Object.assign(target,{localStorage:{setItem:(key:string,value:string)=>values.set(key,value)}});
  vi.stubGlobal('window',target);
  vi.stubGlobal('document',{documentElement:{dataset:{palette:DEFAULT_PALETTE}}});
});
afterEach(()=>vi.unstubAllGlobals());
it('accepts only supported saved palettes and uses a stable server default',()=>{
  expect(resolvePalette('classic')).toBe('classic');
  for(const value of ['pastel','green','<script>',null,undefined])expect(resolvePalette(value)).toBe('pastel');
  expect(paletteServerSnapshot()).toBe('pastel');
});
it('restores the saved classic palette in the early startup script',()=>{
  const root={dataset:{palette:'pastel'}};
  runInNewContext(paletteBootstrap,{document:{documentElement:root},localStorage:{getItem:()=> 'classic'}});
  expect(root.dataset.palette).toBe('classic');
});
it('keeps startup usable when storage is blocked or contains untrusted text',()=>{
  for(const getItem of [()=>{throw new Error('Blocked');},()=>'</script><script>throw 1</script>']) {
    const root={dataset:{palette:'classic'}};
    runInNewContext(paletteBootstrap,{document:{documentElement:root},localStorage:{getItem}});
    expect(root.dataset.palette).toBe('pastel');
  }
});
it('applies a palette, persists only its key and notifies active subscribers',()=>{
  values.set('workload-draft','preserve');
  const changed=vi.fn(),unsubscribe=subscribePalette(changed);
  expect(setPalette('classic')).toBe(true);expect(paletteSnapshot()).toBe('classic');
  expect(values.get(PALETTE_STORAGE_KEY)).toBe('classic');expect(values.get('workload-draft')).toBe('preserve');
  expect(changed).toHaveBeenCalledTimes(1);unsubscribe();
});
it('switches in the current tab even when preference persistence fails',()=>{
  Object.assign(target,{localStorage:{setItem:()=>{throw new Error('Blocked');}}});
  expect(setPalette('classic')).toBe(false);expect(paletteSnapshot()).toBe('classic');
});
function storage(key:string|null,newValue:string|null) {
  const event=new Event('storage');Object.assign(event,{key,newValue});target.dispatchEvent(event);
}
it('syncs matching cross-tab events and ignores unrelated draft storage events',()=>{
  const changed=vi.fn(),unsubscribe=subscribePalette(changed);
  storage('workload-draft','classic');expect(paletteSnapshot()).toBe('pastel');expect(changed).not.toHaveBeenCalled();
  storage(PALETTE_STORAGE_KEY,'classic');expect(paletteSnapshot()).toBe('classic');
  storage(PALETTE_STORAGE_KEY,'unsupported');expect(paletteSnapshot()).toBe('pastel');
  storage(PALETTE_STORAGE_KEY,'classic');storage(null,null);expect(paletteSnapshot()).toBe('pastel');
  unsubscribe();
});
it('cleans up subscriptions after unmount',()=>{
  const changed=vi.fn(),unsubscribe=subscribePalette(changed);unsubscribe();
  setPalette('classic');storage(PALETTE_STORAGE_KEY,'pastel');expect(changed).not.toHaveBeenCalled();
});
