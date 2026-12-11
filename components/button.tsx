import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-foreground hover:bg-accent-hover shadow-sm',
  secondary:
    'border border-accent text-accent hover:bg-accent hover:text-accent-foreground',
  ghost:
    'bg-surface text-foreground hover:bg-border-subtle',
}

export function PillButton({
  href,
  children,
  variant = 'primary',
  className = '',
}: {
  href: string
  children: ReactNode
  variant?: ButtonVariant
  className?: string
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-[15px] font-medium transition-all duration-200 ${variantClasses[variant]} ${className}`}
    >
      {children}
    </Link>
  )
}

export function ChevronLink({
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
      className={`group inline-flex min-h-10 items-center gap-0.5 text-[17px] font-normal text-accent transition-opacity hover:underline hover:underline-offset-4 ${className}`}
    >
      <span>{children}</span>
      <ChevronRight
        className="size-4.5 transition-transform duration-200 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  )
}
