import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/layout/Providers'

export const metadata: Metadata = {
  title: 'Unfold.dev — Your idea. The right team. Built right.',
  description:
    'Post your startup idea, find the right developers, sign an NDA, and build together. The only platform combining NDA-protected idea disclosure with a full project workspace.',
  keywords: ['startup', 'developers', 'NDA', 'collaboration', 'ideas', 'build'],
  openGraph: {
    title: 'Unfold.dev',
    description: 'Your idea. The right team. Built right.',
    url: 'https://unfold.dev',
    siteName: 'Unfold.dev',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
