'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { SERVICE_NAV, isActive } from '@/lib/nav'
import { T } from '@/lib/i18n'

export function ServicesNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Guide sections" className="border-b">
      <div className="mx-auto max-w-5xl overflow-x-auto px-5 md:px-8">
        <ul className="flex gap-6 text-sm whitespace-nowrap">
          {SERVICE_NAV.map((item) => {
            const active = isActive(pathname, item.href, item.href === '/services')
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative block py-3.5 transition-colors ${
                    active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <T en={item.en} bn={item.bn} />
                  {active && <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-px bg-accent" />}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
