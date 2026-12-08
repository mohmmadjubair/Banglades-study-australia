import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Hind_Siliguri } from 'next/font/google'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { HtmlLangSync } from '@/lib/i18n'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const bangla = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600'],
  variable: '--font-bangla',
})

export const metadata: Metadata = {
  title: {
    default: 'Bangladesh → Australia — Public Study Guide',
    template: '%s · Bangladesh → Australia',
  },
  description:
    'A free, bilingual guide for Bangladeshi students choosing an Australian university: real South Asian scholarships, Subclass 500 visa evidence, and costs in AUD and Taka — with a source on every claim.',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fafafa' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0b0b' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${bangla.variable} bg-background`}>
      <body className="flex min-h-dvh flex-col bg-background font-sans text-foreground leading-relaxed">
        <HtmlLangSync />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:text-background"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}
