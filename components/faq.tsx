'use client'

import { useId, useState } from 'react'
import { Plus } from 'lucide-react'

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  const baseId = useId()

  return (
    <ul className="flex flex-col">
      {items.map((item, index) => {
        const open = openIndex === index
        const panelId = `${baseId}-panel-${index}`
        const buttonId = `${baseId}-button-${index}`
        return (
          <li key={item.q} className="border-b first:border-t">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex(open ? null : index)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left font-medium"
              >
                <span className="text-pretty">{item.q}</span>
                <Plus
                  aria-hidden="true"
                  className={`size-4 shrink-0 text-muted-foreground transition-transform duration-200 ${open ? 'rotate-45' : ''}`}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <div className="overflow-hidden" inert={!open}>
                <p className="max-w-2xl pb-6 text-pretty leading-relaxed text-muted-foreground">{item.a}</p>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
