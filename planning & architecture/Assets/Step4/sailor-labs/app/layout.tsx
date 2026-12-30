import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SailorLabs — Build Beyond the Surface',
  description: 'Open tools for developers who want their software to feel less like a machine and more like a living system.',
  generator: 'SailorLabs',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#03070c',
  userScalable: true,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="bg-background">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
