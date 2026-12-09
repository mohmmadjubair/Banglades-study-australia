import { ArrowUpRight } from 'lucide-react'
import { T } from '@/lib/i18n'
import { Section } from '@/components/ui'
import type { OfficialSource } from '@/lib/sources'

export function InlineRef({ index, label }: { index: number; label?: string }) {
  return (
    <a
      href={`#ref-${index}`}
      className="ml-0.5 inline-flex align-super text-[0.7rem] font-medium tabular-nums text-accent underline-offset-2 hover:underline"
      aria-label={label ? `Reference ${index}: ${label}` : `Jump to official reference ${index}`}
    >
      [{index}]
    </a>
  )
}

export function InlineRefs({ indices }: { indices: number[] }) {
  return (
    <span className="inline-flex items-baseline gap-0.5">
      {indices.map((idx) => (
        <InlineRef key={idx} index={idx} />
      ))}
    </span>
  )
}

export function SourceList({
  sources,
  id = 'official-references',
  compact = false,
}: {
  sources: readonly OfficialSource[]
  id?: string
  compact?: boolean
}) {
  if (!sources.length) return null

  const list = (
    <ol className="flex flex-col text-sm">
      {sources.map((src, i) => {
        const num = i + 1
        return (
          <li
            key={`${src.url}-${num}`}
            id={`ref-${num}`}
            className="grid scroll-mt-24 grid-cols-[2rem_1fr] gap-3 border-b py-3.5 first:border-t"
          >
            <span className="font-mono text-xs tabular-nums text-muted-foreground">[{num}]</span>
            <div className="flex min-w-0 flex-col gap-1">
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-wrap items-center gap-1 font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
              >
                <span className="break-words">{src.title}</span>
                <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <p className="text-xs text-muted-foreground">
                {src.publisher} ·{' '}
                <T en={`Accessed ${src.dateAccessed}`} bn={`যাচাই করা হয়েছে ${src.dateAccessed}`} />
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )

  if (compact) {
    return (
      <div id={id} className="mt-8 flex flex-col gap-4 border-t pt-8">
        <h3 className="eyebrow">
          <T en="Official references" bn="অফিশিয়াল রেফারেন্স" />
        </h3>
        {list}
      </div>
    )
  }

  return (
    <Section
      id={id}
      eyebrow={<T en="Sources" bn="সূত্র" />}
      title={<T en="Official references" bn="অফিশিয়াল রেফারেন্স" />}
      intro={
        <T
          en="Every fact on this page is linked to an official Australian Government, statutory register, assessing authority, or university source."
          bn="এই পেজের প্রতিটি তথ্য অস্ট্রেলিয়ান সরকার, সরকারি রেজিস্টার, অ্যাসেসিং অথরিটি বা বিশ্ববিদ্যালয়ের অফিশিয়াল সূত্রের সাথে যুক্ত।"
        />
      }
    >
      {list}
    </Section>
  )
}
