'use client'

import { setLang, useLang, type Lang } from '@/lib/i18n'

const OPTIONS: { value: Lang; label: string }[] = [
  { value: 'en', label: 'EN' },
  { value: 'bn', label: 'বাংলা' },
]

export function LangToggle() {
  const lang = useLang()
  return (
    <div role="group" aria-label="Language" className="flex rounded-full border p-0.5 text-xs font-medium">
      {OPTIONS.map((option) => {
        const on = lang === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            lang={option.value}
            onClick={() => setLang(option.value)}
            className={`min-h-8 rounded-full px-3 transition-colors ${
              on ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
