import type { Metadata } from 'next';
import Link from 'next/link';
import { appUrl } from '../lib/report-sharing';
import PaletteToggle from './palette-toggle';
import { DEFAULT_PALETTE,paletteBootstrap } from '../lib/palette';
import './globals.css';
import './optimiser.css';
import './intake.css';
import './pastel-theme.css';
import './palette-toggle.css';
export const metadata: Metadata = { metadataBase:new URL(appUrl()),title: 'TokoLens by Meterline', description: 'Understand your LLM bill. Know what to change.' };
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-palette={DEFAULT_PALETTE} suppressHydrationWarning><head><script id="tokolens-palette-init" dangerouslySetInnerHTML={{__html:paletteBootstrap}}/></head><body><header><Link href="/" className="brand"><span className="brand-icon">◉</span> TokoLens <small>by Meterline</small></Link><div className="header-actions"><span className="badge">COST OPTIMISER</span><PaletteToggle/></div></header>{children}<footer>Clarity before commitment.<span>Estimates, with the assumptions attached.</span></footer></body></html>;
}
