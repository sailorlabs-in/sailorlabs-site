import '@fontsource-variable/atkinson-hyperlegible-mono';
import '@fontsource-variable/atkinson-hyperlegible-next';
import '@fontsource-variable/outfit';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Shell } from '../components/Shell';

const description =
  'SailorLabs makes BlogForge, EJS Viewer, Vibe Message, RelayFlow and Cyber City Light: blogging, email templates, web push, real-time chat and VS Code themes.';

export const metadata: Metadata = {
  metadataBase: new URL('https://sailorlabs.in'),
  title: { default: 'SailorLabs: software, launched and kept afloat', template: '%s | SailorLabs' },
  description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: '/', siteName: 'SailorLabs', title: 'SailorLabs: software, launched and kept afloat', description },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#0a66ff', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
