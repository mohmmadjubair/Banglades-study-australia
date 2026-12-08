import type { Metadata } from 'next'
import { T } from '@/lib/i18n'
import { SNAPSHOT_DATE, UPDATES } from '@/lib/data'
import { Container, PageHeader, SourceLink } from '@/components/ui'

export const metadata: Metadata = {
  title: 'Rule changes',
  description:
    'A dated log of Australian student visa and cost changes that affect Bangladeshi applicants, each linked to its source.',
}

export default function UpdatesPage() {
  return (
    <>
      <PageHeader
        eyebrow={<T en="Services · Stay current" bn="সেবা · হালনাগাদ" />}
        title={<T en="Latest updates — what changed & when" bn="সর্বশেষ আপডেট — কী বদলেছে ও কবে" />}
        intro={`Snapshot checked ${SNAPSHOT_DATE} (Adelaide). This public page is a fixed snapshot — use the source links for the live word.`}
      />
      <Container>
        <ol className="flex flex-col">
          {UPDATES.map((update) => (
            <li
              key={update.title}
              className="grid gap-3 border-b py-8 first:border-t md:grid-cols-[10rem_1fr] md:gap-8"
            >
              <div className="flex flex-col">
                <time className="text-sm font-medium tabular-nums">{update.date}</time>
                <span className="eyebrow">{update.tag}</span>
              </div>
              <article className="flex flex-col gap-2">
                <h2 className="text-lg font-medium tracking-tight">{update.title}</h2>
                <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">{update.body}</p>
                <p className="text-sm">
                  <SourceLink href={update.href}>Read source</SourceLink>
                </p>
              </article>
            </li>
          ))}
        </ol>
      </Container>
    </>
  )
}
