import Link from 'next/link'
import { ArrowUpRight, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1100px] px-5 sm:px-8 ${className}`}>{children}</div>
}

export function PageHeader({
  eyebrow,
  title,
  intro,
  align = 'left',
}: {
  eyebrow: ReactNode
  title: ReactNode
  intro?: ReactNode
  align?: 'left' | 'center'
}) {
  const alignCls = align === 'center' ? 'mx-auto items-center text-center' : 'items-start text-left'
  return (
    <Container className="pt-16 pb-12 md:pt-24 md:pb-16">
      <div className={`flex max-w-3xl flex-col gap-5 ${alignCls}`}>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="text-balance text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.03em] sm:text-5xl md:text-[3.5rem]">
          {title}
        </h1>
        {intro && (
          <p className="max-w-2xl text-pretty text-[17px] leading-[1.55] text-muted-foreground md:text-[19px]">
            {intro}
          </p>
        )}
      </div>
    </Container>
  )
}

export function Section({
  id,
  eyebrow,
  title,
  intro,
  children,
}: {
  id?: string
  eyebrow?: ReactNode
  title: ReactNode
  intro?: ReactNode
  children: ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-16">
      <Container className="py-14 md:py-20">
        <div className="grid gap-8 border-t border-border-subtle pt-12 md:grid-cols-[15rem_1fr] md:gap-12">
          <div className="flex flex-col gap-3">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 className="text-balance text-2xl font-semibold tracking-[-0.02em]">{title}</h2>
          </div>
          <div className="flex min-w-0 flex-col gap-8">
            {intro && <p className="max-w-2xl text-pretty leading-[1.55] text-muted-foreground">{intro}</p>}
            {children}
          </div>
        </div>
      </Container>
    </section>
  )
}

export function SourceLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-0.5 text-accent underline decoration-accent/30 underline-offset-4 transition-colors hover:decoration-accent"
    >
      {children}
      <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}

export function PillLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 text-[15px] font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover"
    >
      {children}
    </Link>
  )
}

export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-10 items-center gap-0.5 text-[15px] font-medium text-accent hover:underline hover:underline-offset-4"
    >
      {children}
      <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  )
}

export function RowLink({
  href,
  title,
  description,
  meta,
}: {
  href: string
  title: ReactNode
  description: ReactNode
  meta?: ReactNode
}) {
  return (
    <li className="border-b border-border-subtle first:border-t">
      <Link
        href={href}
        className="group grid gap-1.5 py-5 transition-colors md:grid-cols-[13rem_1fr_auto] md:items-baseline md:gap-8"
      >
        <span className="font-semibold text-foreground group-hover:text-accent">{title}</span>
        <span className="text-pretty text-[15px] leading-relaxed text-muted-foreground">{description}</span>
        <span className="flex items-center gap-1 text-xs font-medium text-accent">
          {meta}
          <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </Link>
    </li>
  )
}
