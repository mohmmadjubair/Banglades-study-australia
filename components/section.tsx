import type { ReactNode } from 'react'
import { Reveal } from '@/components/reveal'

export function BandSection({
  id,
  tone = 'white',
  eyebrow,
  title,
  subtitle,
  align = 'center',
  animate = true,
  children,
  className = '',
}: {
  id?: string
  tone?: 'white' | 'tinted'
  eyebrow?: ReactNode
  title?: ReactNode
  subtitle?: ReactNode
  align?: 'center' | 'left'
  animate?: boolean
  children: ReactNode
  className?: string
}) {
  const bg = tone === 'tinted' ? 'bg-surface' : 'bg-background'
  const headerAlign = align === 'center' ? 'mx-auto items-center text-center' : 'items-start text-left'
  const inner = (
    <>
      {(eyebrow || title || subtitle) && (
        <div className={`mb-12 flex max-w-3xl flex-col gap-4 md:mb-16 ${headerAlign}`}>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          {title && (
            <h2 className="text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-5xl md:text-[3.25rem]">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="max-w-2xl text-pretty text-[17px] leading-[1.55] text-muted-foreground md:text-[19px]">
              {subtitle}
            </p>
          )}
        </div>
      )}
      {children}
    </>
  )

  return (
    <section id={id} className={`scroll-mt-14 ${bg} ${className}`}>
      <div className="mx-auto w-full max-w-[1100px] px-5 py-20 sm:px-8 md:py-28">
        {animate ? <Reveal>{inner}</Reveal> : inner}
      </div>
    </section>
  )
}
