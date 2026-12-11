import type { Metadata, Viewport } from 'next'
import { Hind_Siliguri, Inter } from 'next/font/google'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { HtmlLangSync } from '@/lib/i18n'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const bangla = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-bangla',
})

export const metadata: Metadata = {
  title: {
    default: 'Bangladesh → Australia — Public Study Guide',
    template: '%s · Bangladesh → Australia',
  },
  description:
    'A free, bilingual guide for Bangladeshi students choosing where and what to study in Australia — all 42 TEQSA universities, 48 cities, courses, scholarships, and verified visa pathways.',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${bangla.variable} bg-background`}>
      <body className="flex min-h-dvh flex-col bg-background font-sans text-[17px] leading-[1.5] text-foreground">
        <HtmlLangSync />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-foreground"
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
