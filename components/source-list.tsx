import { ArrowUpRight } from 'lucide-react'
import { T } from '@/lib/i18n'
import { deduplicateSources, type OfficialSource } from '@/lib/sources'

export function InlineRef({ index, label }: { index: number; label?: string }) {
  return (
    <a
      href={`#ref-${index}`}
      className="ml-0.5 inline-flex align-super text-[0.7rem] font-semibold tabular-nums text-accent underline-offset-2 hover:underline"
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
  const uniqueSources = deduplicateSources(sources)
  if (!uniqueSources.length) return null

  const list = (
    <ol className="flex flex-col text-xs leading-relaxed text-muted-foreground">
      {uniqueSources.map((src, i) => {
        const num = i + 1
        return (
          <li
            key={`${src.url}-${num}`}
            id={`ref-${num}`}
            className="grid scroll-mt-20 grid-cols-[2rem_1fr] gap-2 border-b border-border-subtle py-3 first:border-t"
          >
            <span className="font-mono text-[0.7rem] tabular-nums text-muted-foreground">[{num}]</span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-wrap items-center gap-1 font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
              >
                <span className="break-words">{src.title}</span>
                <ArrowUpRight className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <p className="text-[0.72rem] text-muted-foreground">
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
      <div id={id} className="mt-8 flex flex-col gap-4 border-t border-border-subtle pt-8">
        <h3 className="eyebrow">
          <T en="Official references" bn="অফিশিয়াল রেফারেন্স" />
        </h3>
        {list}
      </div>
    )
  }

  return (
    <section id={id} className="scroll-mt-16 border-t border-border-subtle bg-background">
      <div className="mx-auto w-full max-w-[1100px] px-5 py-16 sm:px-8 md:py-20">
        <div className="grid gap-8 md:grid-cols-[15rem_1fr] md:gap-12">
          <div className="flex flex-col gap-2">
            <p className="eyebrow">
              <T en="Sources" bn="সূত্র" />
            </p>
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              <T en="Official references" bn="অফিশিয়াল রেফারেন্স" />
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              <T
                en="Every fact links to an official Australian Government, statutory register, assessing authority, or university source."
                bn="প্রতিটি তথ্য সরকারি রেজিস্টার, অ্যাসেসিং অথরিটি বা বিশ্ববিদ্যালয়ের অফিশিয়াল সূত্রের সাথে যুক্ত।"
              />
            </p>
          </div>
          <div className="min-w-0">{list}</div>
        </div>
      </div>
    </section>
  )
}
