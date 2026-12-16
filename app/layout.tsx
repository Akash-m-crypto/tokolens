import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import './optimiser.css';
import './intake.css';
export const metadata: Metadata = { title: 'TokoLens by Meterline', description: 'Understand your LLM bill. Know what to change.' };
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><header><Link href="/" className="brand"><span className="brand-icon">◉</span> TokoLens <small>by Meterline</small></Link><span className="badge">COST OPTIMISER</span></header>{children}<footer>Clarity before commitment.<span>Estimates, with the assumptions attached.</span></footer></body></html>;
}
