import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { T } from '@/lib/i18n'
import { ALL_CITIES } from '@/lib/cities'
import {
  ALL_COURSES,
  COURSE_DIRECTORY_SOURCES,
  getCourseLinkedOccupations,
} from '@/lib/courses'
import { ALL_STUDY_FIELDS } from '@/lib/fields'
import { ALL_OCCUPATIONS } from '@/lib/occupations'
import { getLatestDateAccessed } from '@/lib/sources'
import { ALL_UNIVERSITIES } from '@/lib/universities'
import { Container, PageHeader } from '@/components/ui'
import { BandSection } from '@/components/section'
import { InlineRef, SourceList } from '@/components/source-list'
import { CourseOccupationDisclaimer } from '@/components/visa-notice'
import {
  CourseDirectory,
  type CourseCardItem,
  type CourseFilterState,
} from '@/components/course-directory'

export const metadata: Metadata = {
  title: 'CRICOS University Courses & Skilled Migration Pathways',
  description:
    'Search thousands of active CRICOS-registered Australian university courses across all 42 universities, linked to ANZSCO skilled occupations, official accreditation lists, and visa pathways.',
}

const PAGE_SIZE = 24

function singleParam(val: string | string[] | undefined): string {
  return typeof val === 'string' ? val : Array.isArray(val) ? (val[0] ?? '') : ''
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const filters: CourseFilterState = {
    q: singleParam(sp.q),
    field: singleParam(sp.field),
    level: singleParam(sp.level),
    university: singleParam(sp.university),
    city: singleParam(sp.city),
    priority: singleParam(sp.priority),
    accreditation: singleParam(sp.accreditation),
    page: Math.max(1, Number.parseInt(singleParam(sp.page) || '1', 10) || 1),
  }

  const qLower = filters.q.trim().toLowerCase()

  const filtered = ALL_COURSES.filter((c) => {
    if (filters.field && c.field !== filters.field) return false
    if (filters.level && c.level !== filters.level) return false
    if (filters.university && c.universitySlug !== filters.university) return false
    if (filters.city && !c.campuses.some((camp) => camp.citySlug === filters.city)) return false
    if (filters.priority && c.priority !== filters.priority) return false
    if (filters.accreditation === 'accredited' && !c.accreditation) return false
    if (qLower) {
      const occs = getCourseLinkedOccupations(c)
      const occText = occs.map((o) => `${o.occupation.code} ${o.occupation.title}`).join(' ')
      const hay = `${c.name} ${c.cricosCode} ${c.universityName} ${c.level} ${occText}`.toLowerCase()
      if (!hay.includes(qLower)) return false
    }
    return true
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(filters.page, totalPages)
  const pageSlice = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const cardItems: CourseCardItem[] = pageSlice.map((c) => {
    const linked = getCourseLinkedOccupations(c)
    return {
      slug: c.slug,
      cricosCode: c.cricosCode,
      name: c.name,
      level: c.level,
      universitySlug: c.universitySlug,
      universityName: c.universityName,
      campuses: c.campuses,
      hasRegionalCampus: c.hasRegionalCampus,
      durationWeeks: c.durationWeeks,
      field: c.field,
      priority: c.priority,
      accreditation: c.accreditation,
      occupations: linked.map(({ occupation, linkType }) => ({
        code: occupation.code,
        slug: occupation.slug,
        title: occupation.title,
        priority: occupation.priority,
        linkType,
      })),
    }
  })

  const universities = ALL_UNIVERSITIES.map((u) => ({ slug: u.slug, name: u.name })).sort((a, b) =>
    a.name.localeCompare(b.name),
  )
  const cities = ALL_CITIES.map((c) => ({ slug: c.slug, label: `${c.name}, ${c.state}` })).sort((a, b) =>
    a.label.localeCompare(b.label),
  )

  const lastChecked = getLatestDateAccessed(COURSE_DIRECTORY_SOURCES)
  const accreditedCount = ALL_COURSES.filter((c) => Boolean(c.accreditation)).length

  return (
    <>
      <div className="bg-background">
        <PageHeader
          align="center"
          eyebrow={<T en="CRICOS courses · All 42 universities" bn="CRICOS কোর্স · সব ৪২টি বিশ্ববিদ্যালয়" />}
          title={<T en="Real university courses. Official pathways." bn="অফিশিয়াল বিশ্ববিদ্যালয় কোর্স ও ভিসা পথ।" />}
          intro={
            <T
              en={
                <>
                  {ALL_COURSES.length.toLocaleString()} active CRICOS-registered university courses
                  <InlineRef index={1} label="data.gov.au CRICOS Dataset" /> ({accreditedCount} confirmed on official
                  ACS/AASW accredited lists
                  <InlineRef index={4} />) mapped to Australia’s {ALL_OCCUPATIONS.length} skilled occupations
                  <InlineRef index={3} label="Home Affairs Skilled Occupation List" />.
                </>
              }
              bn={
                <>
                  অস্ট্রেলিয়ার ৪২টি বিশ্ববিদ্যালয়ে {ALL_COURSES.length}টি সক্রিয় CRICOS-নিবন্ধিত কোর্স
                  <InlineRef index={1} label="data.gov.au CRICOS Dataset" /> ({accreditedCount}টি অফিশিয়াল ACS/AASW
                  স্বীকৃত তালিকায় নিশ্চিতকৃত
                  <InlineRef index={4} />), {ALL_OCCUPATIONS.length}টি দক্ষ পেশার সাথে সংযুক্ত।
                </>
              }
            />
          }
        />

        <Container className="flex flex-col gap-6 pb-12">
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
            <Link
              href="/occupations"
              className="inline-flex items-center gap-1 rounded-full bg-accent px-4 py-1.5 font-medium text-accent-foreground transition-opacity hover:opacity-90"
            >
              <T
                en={`Browse all ${ALL_OCCUPATIONS.length} skilled occupations`}
                bn={`সব ${ALL_OCCUPATIONS.length}টি দক্ষ পেশা দেখুন`}
              />
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/fields"
              className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface px-4 py-1.5 font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              <T
                en={`Browse by ${ALL_STUDY_FIELDS.length} study fields`}
                bn={`${ALL_STUDY_FIELDS.length}টি ক্ষেত্র অনুযায়ী দেখুন`}
              />
              <ChevronRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          <CourseOccupationDisclaimer lastChecked={lastChecked} />
        </Container>
      </div>

      <BandSection tone="tinted" animate={false}>
        <CourseDirectory
          courses={cardItems}
          totalMatches={filtered.length}
          totalCourses={ALL_COURSES.length}
          totalPages={totalPages}
          filters={{ ...filters, page: safePage }}
          universities={universities}
          cities={cities}
        />
      </BandSection>

      <SourceList sources={COURSE_DIRECTORY_SOURCES} />
    </>
  )
}
