'use client'

import type { ReactNode } from 'react'

export type ChipOption<V extends string> = {
  value: V
  label: ReactNode
  title?: string
}

export function FilterChips<V extends string>({
  label,
  options,
  value,
  onChange,
  className = '',
}: {
  label: ReactNode
  options: readonly ChipOption<V>[]
  value: V
  onChange: (next: V) => void
  className?: string
}) {
  return (
    <div className={`flex flex-col gap-2.5 ${className}`}>
      <span className="eyebrow">{label}</span>
      <div role="group" className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = opt.value === value
          return (
            <button
              key={opt.value || '__all__'}
              type="button"
              aria-pressed={active}
              title={opt.title}
              onClick={() => onChange(opt.value)}
              className={`inline-flex min-h-9 items-center rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-200 ${
                active
                  ? 'bg-accent text-accent-foreground shadow-xs'
                  : 'border border-border-subtle bg-card text-foreground hover:border-border hover:bg-surface'
              }`}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
