'use client'

import type { ReactNode } from 'react'

export function Segmented<V extends string | number>({
  options,
  value,
  onChange,
  labelledBy,
}: {
  options: { value: V; label: ReactNode }[]
  value: V
  onChange: (value: V) => void
  labelledBy?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      className="inline-flex w-fit flex-wrap rounded-full border p-0.5 text-sm"
    >
      {options.map((option) => {
        const on = option.value === value
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(option.value)}
            className={`min-h-9 rounded-full px-4 tabular-nums transition-colors ${
              on ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
