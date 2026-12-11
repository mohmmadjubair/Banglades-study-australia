import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Award, ChevronRight, MapPin } from 'lucide-react'
import { T } from '@/lib/i18n'
import { ALL_ASSESSING_AUTHORITIES } from '@/lib/assessing-authorities'
import {
  COURSE_DIRECTORY_SOURCES,
  PRIORITY_INFO,
  formatDuration,
  getCoursesByField,
} from '@/lib/courses'
import { ALL_STUDY_FIELDS, getStudyFieldBySlug } from '@/lib/fields'
import {
  OCCUPATION_DIRECTORY_SOURCES,
  getOccupationsByField,
} from '@/lib/occupations'
import { getLatestDateAccessed } from '@/lib/sources'
import { Container } from '@/components/ui'
import { BandSection } from '@/components/section'
import { Card, CardLink } from '@/components/card'
import { SourceList } from '@/components/source-list'
import { CourseOccupationDisclaimer } from '@/components/visa-notice'
import {
  OccupationDirectory,
  type AuthorityFilterOption,
  type OccupationCardItem,
} from '@/components/occupation-directory'

export const dynamicParams = false

export function generateStaticParams() {
  return ALL_STUDY_FIELDS.map((f) => ({ slug: f.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const field = getStudyFieldBySlug(slug)
  if (!field) return { title: 'Study field not found' }
  return {
    title: `${field.en} — Australian Skilled Occupations & CRICOS Courses`,
    description: `${field.descriptionEn} Browse every skilled occupation and linked CRICOS university course in ${field.en}.`,
  }
}

export default async function FieldDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const field = getStudyFieldBySlug(slug)
  if (!field) notFound()

  const occupations = getOccupationsByField(field.slug)
  const courses = getCoursesByField(field.slug)
  const sources = [...OCCUPATION_DIRECTORY_SOURCES, ...COURSE_DIRECTORY_SOURCES]
  const lastChecked = getLatestDateAccessed(sources)

  const occupationItems: OccupationCardItem[] = occupations.map((o) => ({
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

  const authIdsInField = new Set(occupations.flatMap((o) => [...o.assessingAuthorityIds]))
  const authorityOptions: AuthorityFilterOption[] = ALL_ASSESSING_AUTHORITIES.filter((a) =>
    authIdsInField.has(a.id),
  ).map((a) => ({
    id: a.id,
    shortName: a.shortName,
    occupationCount: occupations.filter((o) => o.assessingAuthorityIds.includes(a.id)).length,
  }))

  return (
    <>
      <div className="bg-background pt-12 pb-16 sm:pt-16 sm:pb-20">
        <Container className="flex flex-col gap-6">
          <Link
            href="/fields"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-opacity hover:opacity-80"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <T en="All study fields" bn="সব অধ্যয়নের ক্ষেত্র" />
          </Link>

          <span className="eyebrow">
            <T
              en={`${occupations.length} skilled occupations · ${courses.length} CRICOS university courses`}
              bn={`${occupations.length}টি দক্ষ পেশা · ${courses.length}টি CRICOS বিশ্ববিদ্যালয় কোর্স`}
            />
          </span>

          <h1 className="headline-display text-balance text-foreground">
            <T en={field.en} bn={field.bn} />
          </h1>

          <p className="body-lead max-w-3xl text-pretty">
            <T en={field.descriptionEn} bn={field.descriptionBn} />
          </p>

          <CourseOccupationDisclaimer lastChecked={lastChecked} />
        </Container>
      </div>

      {/* Featured University Courses in this Field */}
      <BandSection
        tone="tinted"
        align="left"
        eyebrow={<T en="University courses · CRICOS" bn="বিশ্ববিদ্যালয় কোর্স · CRICOS" />}
        title={<T en={`CRICOS courses in ${field.en}.`} bn={`${field.bn} ক্ষেত্রের CRICOS কোর্স।`} />}
        subtitle={
          courses.length > 0 ? (
            <T
              en={`Showing ${Math.min(12, courses.length)} of ${courses.length} verified Australian university courses in this field.`}
              bn={`এই ক্ষেত্রের ${courses.length}টি যাচাইকৃত অস্ট্রেলিয়ান বিশ্ববিদ্যালয় কোর্সের মধ্যে ${Math.min(12, courses.length)}টি দেখানো হচ্ছে।`}
            />
          ) : undefined
        }
      >
        {courses.length > 0 ? (
          <div className="flex flex-col gap-6">
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {courses.slice(0, 12).map((course) => {
                const pInfo = PRIORITY_INFO[course.priority]
                return (
                  <CardLink
                    key={course.slug}
                    href={`/courses/${course.slug}`}
                    className="flex h-full flex-col justify-between gap-3"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {course.level} · {course.cricosCode}
                        </span>
                        {course.accreditation ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent">
                            <Award className="size-3" aria-hidden="true" />
                            {course.accreditation}
                          </span>
                        ) : (
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${pInfo.badgeClass}`}
                          >
                            <T en={pInfo.labelEn} bn={pInfo.labelBn} />
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-semibold tracking-tight text-foreground group-hover:text-accent">
                        {course.name}
                      </h3>
                      <p className="text-xs font-medium text-muted-foreground">{course.universityName}</p>
                    </div>
                    <div className="flex items-center justify-between border-t border-border-subtle pt-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3" aria-hidden="true" />
                        {course.campuses[0]?.city}, {course.campuses[0]?.state}
                      </span>
                      <span>{formatDuration(course.durationWeeks, 'en')}</span>
                    </div>
                  </CardLink>
                )
              })}
            </div>

            {courses.length > 12 && (
              <div>
                <Link
                  href={`/courses?field=${field.slug}`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-6 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
                >
                  <T
                    en={`View all ${courses.length} ${field.en} courses`}
                    bn={`সব ${courses.length}টি ${field.bn} কোর্স দেখুন`}
                  />
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        ) : (
          <Card className="text-sm leading-relaxed text-muted-foreground">
            <T
              en="Occupations in this field are primarily licensed trades and vocational roles assessed by TRA or VETASSESS, normally studied through Certificate III, Certificate IV, or Diploma courses at TAFE or CRICOS-registered RTOs rather than universities."
              bn="এই ক্ষেত্রের পেশাগুলো মূলত ট্রেড ও ভোকেশনাল (TRA বা VETASSESS মূল্যায়িত), যা সাধারণত বিশ্ববিদ্যালয়ের পরিবর্তে TAFE বা CRICOS-নিবন্ধিত RTO-তে Certificate III, IV বা Diploma হিসেবে পড়ানো হয়।"
            />
          </Card>
        )}
      </BandSection>

      {/* All Skilled Occupations in this Field */}
      <BandSection
        tone="white"
        align="left"
        animate={false}
        eyebrow={<T en="Skilled occupation lists" bn="স্কিল্ড অকুপেশন লিস্ট" />}
        title={<T en={`All ${occupations.length} occupations in ${field.en}.`} bn={`${field.bn} ক্ষেত্রের সব ${occupations.length}টি পেশা।`} />}
      >
        <OccupationDirectory
          occupations={occupationItems}
          authorities={authorityOptions}
          initialField={field.slug}
        />
      </BandSection>

      <SourceList sources={sources} />
    </>
  )
}
