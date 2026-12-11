'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { LangToggle } from '@/components/lang-toggle'
import { MAIN_NAV, isActive } from '@/lib/nav'
import { T } from '@/lib/i18n'

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [lastPath, setLastPath] = useState(pathname)
  const closeRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const trigger = triggerRef.current
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
      trigger?.focus()
    }
  }, [open])

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-background/80 backdrop-blur-xl backdrop-saturate-150">
        <div className="mx-auto flex h-12 max-w-[1100px] items-center justify-between gap-3 px-4 sm:gap-6 sm:px-8">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[13px] font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80 sm:text-[14px]"
          >
            <span
              aria-hidden="true"
              className="flex size-5 items-center justify-center rounded-full bg-accent"
            >
              <span className="size-2 rounded-full bg-highlight" />
            </span>
            <span>
              Bangladesh <span aria-hidden="true">→</span>
              <span className="sr-only">to</span> Australia
            </span>
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-6 text-[13px] font-normal">
              {MAIN_NAV.map((item) => {
                const active = isActive(pathname, item.href)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`relative py-3.5 transition-colors ${
                        active
                          ? 'font-medium text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <T en={item.en} bn={item.bn} />
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-accent"
                        />
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <LangToggle />
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              className="flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
              <span className="sr-only">Open menu</span>
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-50 flex animate-page-in flex-col bg-background/95 backdrop-blur-2xl lg:hidden"
        >
          <div className="flex h-12 items-center justify-between border-b border-border-subtle px-5">
            <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <T en="Menu" bn="মেনু" />
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              className="flex size-9 items-center justify-center rounded-full text-foreground hover:bg-surface"
            >
              <X className="size-5" aria-hidden="true" />
              <span className="sr-only">Close menu</span>
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-7 pt-8 pb-12">
            <ul className="flex flex-col gap-1">
              {[{ href: '/', en: 'Home', bn: 'হোম' }, ...MAIN_NAV, { href: '/references', en: 'Official references', bn: 'অফিশিয়াল রেফারেন্স' }].map((item) => {
                const active = isActive(pathname, item.href)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center justify-between rounded-xl py-3.5 text-2xl font-semibold tracking-tight transition-colors ${
                        active ? 'text-accent' : 'text-foreground hover:text-accent'
                      }`}
                    >
                      <T en={item.en} bn={item.bn} />
                      {active && <span aria-hidden="true" className="size-2 rounded-full bg-accent" />}
                    </Link>
                  </li>
                )
              })}
            </ul>
            <div className="mt-10 border-t border-border-subtle pt-6">
              <LangToggle />
            </div>
          </nav>
        </div>
      )}
    </>
  )
}
