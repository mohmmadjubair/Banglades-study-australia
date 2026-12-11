'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import Image from 'next/image'
import { ChevronLink, PillButton } from '@/components/button'

export function Hero({
  eyebrow,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  footnote,
  imageSrc,
  imageAlt,
  imageWidth = 1920,
  imageHeight = 1280,
}: {
  eyebrow: ReactNode
  title: ReactNode
  subtitle: ReactNode
  primaryCta: { href: string; label: ReactNode }
  secondaryCta: { href: string; label: ReactNode }
  footnote?: ReactNode
  imageSrc: string
  imageAlt: string
  imageWidth?: number
  imageHeight?: number
}) {
  const mediaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = mediaRef.current
    if (!el || typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let rafId = 0
    const onScroll = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 600)
        el.style.transform = `translate3d(0, ${y * 0.06}px, 0)`
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <section className="overflow-hidden bg-background">
      <div className="mx-auto flex w-full max-w-[1100px] flex-col items-center px-5 pt-16 pb-20 text-center sm:px-8 md:pt-24 md:pb-28">
        <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-3.5 py-1 text-xs font-medium text-muted-foreground">
          <span className="size-1.5 rounded-full bg-highlight" aria-hidden="true" />
          <span>{eyebrow}</span>
        </p>

        <h1 className="max-w-4xl text-balance text-[2.375rem] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-6xl lg:text-[4.5rem]">
          {title}
        </h1>

        <p className="mt-6 max-w-2xl text-pretty text-[17px] leading-[1.55] text-muted-foreground sm:text-[19px]">
          {subtitle}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          <PillButton href={primaryCta.href}>{primaryCta.label}</PillButton>
          <ChevronLink href={secondaryCta.href}>{secondaryCta.label}</ChevronLink>
        </div>

        {footnote && (
          <p className="mt-6 max-w-xl text-xs leading-relaxed text-muted-foreground">
            {footnote}
          </p>
        )}

        <div
          ref={mediaRef}
          className="mt-12 w-full overflow-hidden rounded-[24px] border border-border-subtle shadow-[var(--shadow-card)] will-change-transform md:mt-16"
        >
          <Image
            src={imageSrc}
            alt={imageAlt}
            width={imageWidth}
            height={imageHeight}
            preload={true}
            sizes="(min-width: 1100px) 1036px, 100vw"
            className="h-auto w-full object-cover"
          />
        </div>
      </div>
    </section>
  )
}
