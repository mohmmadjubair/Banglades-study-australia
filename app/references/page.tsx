import type { Metadata } from 'next'
import { ArrowUpRight } from 'lucide-react'
import { T } from '@/lib/i18n'
import { SOURCE_HA_VISA_500, groupSourcesByPublisher } from '@/lib/sources'
import { collectUniversitySources } from '@/lib/universities'
import { collectCitySources } from '@/lib/cities'
import { collectCourseSources } from '@/lib/courses'
import { collectOccupationSources } from '@/lib/occupations'
import { collectAssessingAuthoritySources } from '@/lib/assessing-authorities'
import { PageHeader, Section } from '@/components/ui'

export const metadata: Metadata = {
  title: 'Official References',
  description:
    'Every official Australian Government, TEQSA, CRICOS, Home Affairs, legislative, assessing authority, and university reference used across Bangladesh Study Australia.',
}

export default function ReferencesPage() {
  const allSources = [
    ...collectUniversitySources(),
    ...collectCitySources(),
    ...collectOccupationSources(),
    ...collectAssessingAuthoritySources(),
    ...collectCourseSources(),
    SOURCE_HA_VISA_500,
  ]
  const grouped = groupSourcesByPublisher(allSources)
  const totalCount = grouped.reduce((sum, [, items]) => sum + items.length, 0)

  return (
    <>
      <PageHeader
        eyebrow={<T en="Verification · Official sources only" bn="যাচাইকরণ · শুধুমাত্র অফিশিয়াল সূত্র" />}
        title={<T en="Official references" bn="অফিশিয়াল রেফারেন্স" />}
        intro={
          <T
            en={`All ${totalCount} official sources cited across this guide, grouped by publisher. No blogs, agents, forums, or third-party ranking sites are used as references.`}
            bn={`এই গাইডে ব্যবহৃত সব ${totalCount}টি অফিশিয়াল সূত্র প্রকাশক অনুযায়ী সাজানো। কোনো ব্লগ, এজেন্ট, ফোরাম বা থার্ড-পার্টি র‍্যাংকিং সাইট রেফারেন্স হিসেবে ব্যবহৃত হয়নি।`}
          />
        }
      />

      {grouped.map(([publisher, items]) => (
        <Section
          key={publisher}
          eyebrow={<T en={`${items.length} ${items.length === 1 ? 'source' : 'sources'}`} bn={`${items.length}টি সূত্র`} />}
          title={publisher}
        >
          <ul className="flex flex-col text-sm">
            {items.map((src) => (
              <li
                key={src.url}
                className="flex flex-col gap-1 border-b py-3.5 first:border-t sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-w-0 items-center gap-1 font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
                >
                  <span className="break-words">{src.title}</span>
                  <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                  {src.dateAccessed}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </>
  )
}
