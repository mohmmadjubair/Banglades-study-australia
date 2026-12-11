import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { T } from '@/lib/i18n'
import { ALL_ASSESSING_AUTHORITIES } from '@/lib/assessing-authorities'
import { ALL_STUDY_FIELDS } from '@/lib/fields'
import {
  ALL_OCCUPATIONS,
  OCCUPATION_DIRECTORY_SOURCES,
} from '@/lib/occupations'
import { getLatestDateAccessed } from '@/lib/sources'
import { Container, PageHeader } from '@/components/ui'
import { BandSection } from '@/components/section'
import { InlineRef, SourceList } from '@/components/source-list'
import { CourseOccupationDisclaimer } from '@/components/visa-notice'
import {
  OccupationDirectory,
  type AuthorityFilterOption,
  type OccupationCardItem,
} from '@/components/occupation-directory'

export const metadata: Metadata = {
  title: 'All Skilled Occupations in Australia (MLTSSL, STSOL, ROL, CSOL)',
  description:
    'Search every occupation on Australia’s official Department of Home Affairs Skilled Occupation Lists (MLTSSL, STSOL, ROL, CSOL), assessing authorities, eligible visas, and linked CRICOS university courses.',
}

export default function OccupationsPage() {
  const lastChecked = getLatestDateAccessed(OCCUPATION_DIRECTORY_SOURCES)

  const mltsslCount = ALL_OCCUPATIONS.filter((o) => o.lists.includes('MLTSSL')).length
  const stsolCount = ALL_OCCUPATIONS.filter((o) => o.lists.includes('STSOL')).length
  const rolCount = ALL_OCCUPATIONS.filter((o) => o.lists.includes('ROL')).length
  const csolCount = ALL_OCCUPATIONS.filter((o) => o.lists.includes('CSOL')).length

  // Lightweight client projection (keeps page payload small & fast)
  const occupationItems: OccupationCardItem[] = ALL_OCCUPATIONS.map((o) => ({
    slug: o.slug,
    code: o.code,
    codes: o.codes,
    title: o.title,
    field: o.field,
    lists: o.lists,
    priority: o.priority,
    assessingAuthorityIds: o.assessingAuthorityIds,
    assessingAuthorityLabels: o.assessingAuthorityLabels,
    linkedCourseCount: o.linkedCourseCount,
    accreditedCourseCount: o.accreditedCourseCount,
  }))

  const authorityOptions: AuthorityFilterOption[] = ALL_ASSESSING_AUTHORITIES.map((a) => ({
    id: a.id,
    shortName: a.shortName,
    occupationCount: a.occupationCount,
  }))

  return (
    <>
      <div className="bg-background">
        <PageHeader
          align="center"
          eyebrow={<T en="Skilled migration · Complete official lists" bn="স্কিল্ড মাইগ্রেশন · সম্পূর্ণ অফিশিয়াল তালিকা" />}
          title={<T en="Every skilled occupation in Australia." bn="অস্ট্রেলিয়ার সব দক্ষ পেশার তালিকা।" />}
          intro={
            <T
              en={
                <>
                  All {ALL_OCCUPATIONS.length} occupations currently on the Department of Home Affairs Skilled
                  Occupation Lists
                  <InlineRef index={1} label="Home Affairs Skilled Occupation List" /> (MLTSSL: {mltsslCount}, STSOL:{' '}
                  {stsolCount}, ROL: {rolCount}, CSOL: {csolCount}), with their {ALL_ASSESSING_AUTHORITIES.length}{' '}
                  assessing authorities, legislative instruments
                  <InlineRef index={2} />, and linked Australian university courses.
                </>
              }
              bn={
                <>
                  Department of Home Affairs-এর স্কিল্ড অকুপেশন লিস্টে থাকা সব {ALL_OCCUPATIONS.length}টি পেশা
                  <InlineRef index={1} label="Home Affairs Skilled Occupation List" /> (MLTSSL: {mltsslCount}, STSOL:{' '}
                  {stsolCount}, ROL: {rolCount}, CSOL: {csolCount}), {ALL_ASSESSING_AUTHORITIES.length}টি অ্যাসেসিং
                  অথরিটি এবং সংশ্লিষ্ট অস্ট্রেলিয়ান বিশ্ববিদ্যালয় কোর্সসহ।
                </>
              }
            />
          }
        />

        <Container className="flex flex-col gap-6 pb-12">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-muted-foreground">
              <T en="Browse by study field:" bn="ক্ষেত্র অনুযায়ী দেখুন:" />
            </span>
            {ALL_STUDY_FIELDS.slice(0, 8).map((f) => (
              <Link
                key={f.slug}
                href={`/fields/${f.slug}`}
                className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface px-3 py-1 font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                <T en={f.en} bn={f.bn} />
              </Link>
            ))}
            <Link
              href="/fields"
              className="inline-flex items-center gap-0.5 rounded-full px-3 py-1 font-medium text-accent hover:underline"
            >
              <T en={`All ${ALL_STUDY_FIELDS.length} fields`} bn={`সব ${ALL_STUDY_FIELDS.length}টি ক্ষেত্র`} />
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <CourseOccupationDisclaimer lastChecked={lastChecked} />
        </Container>
      </div>

      <BandSection tone="tinted" animate={false}>
        <OccupationDirectory occupations={occupationItems} authorities={authorityOptions} />
      </BandSection>

      <SourceList sources={OCCUPATION_DIRECTORY_SOURCES} />
    </>
  )
}
