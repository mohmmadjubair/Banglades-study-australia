import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-5xl px-5 md:px-8 ${className}`}>{children}</div>
}

export function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: ReactNode
  title: ReactNode
  intro?: ReactNode
}) {
  return (
    <Container className="pt-16 pb-12 md:pt-24 md:pb-16">
      <div className="flex max-w-3xl flex-col gap-5">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">{title}</h1>
        {intro && <p className="text-pretty text-lg leading-relaxed text-muted-foreground">{intro}</p>}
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
    <section id={id} className="scroll-mt-20">
      <Container className="py-14 md:py-20">
        <div className="grid gap-8 border-t pt-10 md:grid-cols-[14rem_1fr] md:gap-12">
          <div className="flex flex-col gap-3">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h2 className="text-balance text-xl font-semibold tracking-tight">{title}</h2>
          </div>
          <div className="flex min-w-0 flex-col gap-8">
            {intro && <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">{intro}</p>}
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
      className="inline-flex items-center gap-0.5 text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
    >
      {children}
      <ArrowUpRight className="size-3" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  )
}

export function PillLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85"
    >
      {children}
    </Link>
  )
}

export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground"
    >
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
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
    <li className="border-b first:border-t">
      <Link
        href={href}
        className="group grid gap-1 py-5 md:grid-cols-[12rem_1fr_auto] md:items-baseline md:gap-8"
      >
        <span className="font-medium">{title}</span>
        <span className="text-pretty text-sm leading-relaxed text-muted-foreground">{description}</span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors group-hover:text-foreground">
          {meta}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </Link>
    </li>
  )
}
