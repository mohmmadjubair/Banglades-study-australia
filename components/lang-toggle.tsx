'use client'

import { setLang, useLang, type Lang } from '@/lib/i18n'

const OPTIONS: { value: Lang; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'bn', label: 'বাংলা' },
]

export function LangToggle() {
  const lang = useLang()
  return (
    <div
      role="group"
      aria-label="Language"
      className="inline-flex items-center rounded-full border border-border-subtle bg-surface p-0.5 text-[12px] font-medium"
    >
      {OPTIONS.map((option) => {
        const on = lang === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            lang={option.value}
            onClick={() => setLang(option.value)}
            className={`min-h-7 rounded-full px-2.5 transition-colors ${
              on
                ? 'bg-accent text-accent-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
