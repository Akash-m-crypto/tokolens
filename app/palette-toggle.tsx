'use client';
import { useState,useSyncExternalStore } from 'react';
import { paletteServerSnapshot,paletteSnapshot,setPalette,subscribePalette } from '../lib/palette';
export default function PaletteToggle() {
  const palette=useSyncExternalStore(subscribePalette,paletteSnapshot,paletteServerSnapshot);
  const [notice,setNotice]=useState('');
  const pastel=palette==='pastel';
  function toggle() {
    const next=pastel?'classic':'pastel';
    const persisted=setPalette(next);
    const name=next==='pastel'?'Can Can and Pigeon Post':'Beige and green';
    setNotice(`${name} palette applied.${persisted?' Your choice is saved.':' Browser storage is unavailable; this choice lasts in this tab.'}`);
  }
  return <div className="palette-control"><button className="palette-toggle" type="button" onClick={toggle} aria-label="Can Can and Pigeon Post colour palette" aria-pressed={pastel} title={pastel?'Switch to beige and green':'Switch to Can Can and Pigeon Post'}><span className="palette-swatches" aria-hidden="true"><span/><span/></span><span>{pastel?'Can Can + Pigeon':'Beige + Green'}</span></button><span className="sr-only" role="status">{notice}</span></div>;
}
