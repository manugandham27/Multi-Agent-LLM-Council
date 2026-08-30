import './globals.css';
import type { Metadata } from 'next';
import { SidebarShell } from '@/components/SidebarShell';
import { DemoBanner } from '@/components/DemoBanner';

export const metadata: Metadata = {
  title: 'Multi-Agent LLM Council — Multi-LLM Consensus Platform',
  description: 'Ask multiple AI agents, compare answers, reach a consensus.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-slate-100 min-h-screen flex flex-col antialiased">
        <DemoBanner isDemo={true} />
        <SidebarShell>{children}</SidebarShell>
      </body>
    </html>
  );
}
