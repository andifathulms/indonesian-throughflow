import type { Metadata } from 'next';
import { Bitter, Karla, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

// Self-hosted via next/font — downloaded at build time, served from this
// origin, zero runtime network. DESIGN.md §5.
const bitter = Bitter({ subsets: ['latin'], variable: '--font-bitter', display: 'swap' });
const karla = Karla({ subsets: ['latin'], variable: '--font-karla', display: 'swap' });
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Arus Lintas — Indonesian Throughflow',
  description:
    'A visualisation of the Indonesian Throughflow: particle advection over NASA OSCAR surface currents, bathymetry as the mechanism, mooring-derived transports at the gates.',
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${bitter.variable} ${karla.variable} ${plexMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
