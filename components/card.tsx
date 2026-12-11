import Link from 'next/link'
import type { ReactNode } from 'react'

export function Card({
  children,
  className = '',
  interactive = false,
}: {
  children: ReactNode
  className?: string
  interactive?: boolean
}) {
  return (
    <div
      className={`card-surface rounded-[22px] p-6 md:p-8 ${
        interactive ? 'card-surface-interactive' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}

export function CardLink({
  href,
  children,
  className = '',
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  return (
    <Link
      href={href}
      className={`card-surface card-surface-interactive group flex h-full flex-col rounded-[22px] p-6 md:p-7 ${className}`}
    >
      {children}
    </Link>
  )
}
