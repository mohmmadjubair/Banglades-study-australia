import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Award, Building2, Clock, ExternalLink, MapPin } from 'lucide-react'
import { T } from '@/lib/i18n'
import {
  ALL_COURSES,
  PRIORITY_INFO,
  formatDuration,
  getCourseBySlug,
  getCourseLinkedOccupations,
  getVisaPathwaysForLists,
  type SkilledList,
} from '@/lib/courses'
import { getStudyFieldLabel } from '@/lib/fields'
import { getOccupationAuthorities } from '@/lib/occupations'
import { getLatestDateAccessed } from '@/lib/sources'
import { Container, SourceLink } from '@/components/ui'
import { BandSection } from '@/components/section'
import { Card } from '@/components/card'
import { InlineRef, SourceList } from '@/components/source-list'
import { CourseOccupationDisclaimer } from '@/components/visa-notice'

// Allow all 4,917 verified CRICOS course slugs while keeping build times fast
export const dynamicParams = true

export function generateStaticParams() {
  // Pre-render all confirmed accredited courses (ACS + AASW) at build time
  const accredited = ALL_COURSES.filter((c) => Boolean(c.accreditation))
  return accredited.slice(0, 200).map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const course = getCourseBySlug(slug)
  if (!course) return { title: 'Course not found' }
  return {
    title: `${course.name} — ${course.universityName} (CRICOS ${course.cricosCode})`,
    description: `${course.name} (${course.level}, CRICOS ${course.cricosCode}) at ${course.universityName}: campuses, duration, official accreditation status, and linked Australian skilled occupation and visa pathways.`,
  }
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const course = getCourseBySlug(slug)
  if (!course) notFound()

  const pInfo = PRIORITY_INFO[course.priority]
  const fieldLabel = getStudyFieldLabel(course.field)
  const linkedOccupations = getCourseLinkedOccupations(course)
  const lastChecked = getLatestDateAccessed(course.sources)

  const combinedListsSet = new Set<SkilledList>()
  for (const { occupation } of linkedOccupations) {
    for (const l of occupation.lists) combinedListsSet.add(l)
  }
  const combinedLists = (['MLTSSL', 'STSOL', 'ROL', 'CSOL'] as const).filter((l) =>
    combinedListsSet.has(l),
  )
  const visaPathways = getVisaPathwaysForLists(combinedLists)

  const allSources = [
    ...course.sources,
    ...linkedOccupations.flatMap(({ occupation }) => [...occupation.sources]),
    ...visaPathways.flatMap((v) => [v.visaSource, v.instrumentSource]),
  ]

  return (
    <>
      <div className="bg-background pt-12 pb-16 sm:pt-16 sm:pb-20">
        <Container className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 font-medium text-accent transition-opacity hover:opacity-80"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <T en="All courses" bn="সব কোর্স" />
            </Link>
            <span className="text-border">·</span>
            <Link
              href={`/fields/${course.field}`}
              className="font-medium text-muted-foreground transition-colors hover:text-accent"
            >
              <T en={fieldLabel.en} bn={fieldLabel.bn} />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-foreground">
              {course.level}
            </span>
            <span className="rounded-full bg-surface px-3 py-1 font-mono text-xs font-medium text-foreground">
              CRICOS {course.cricosCode}
            </span>
            {course.accreditation && (
              <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
                <Award className="size-3.5" aria-hidden="true" />
                {course.accreditation}
              </span>
            )}
            <span
              title={pInfo.reasonEn}
              className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${pInfo.badgeClass}`}
            >
              <T en={pInfo.labelEn} bn={pInfo.labelBn} />
            </span>
          </div>

          <h1 className="headline-display text-balance text-foreground">{course.name}</h1>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-base text-muted-foreground">
            <Link
              href={`/universities/${course.universitySlug}`}
              className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-accent hover:underline"
            >
              <Building2 className="size-4 text-accent" aria-hidden="true" />
              {course.universityName}
            </Link>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden="true" />
              <T
                en={formatDuration(course.durationWeeks, 'en')}
                bn={formatDuration(course.durationWeeks, 'bn')}
              />
            </span>
          </div>

          <div className="flex flex-wrap gap-3 pt-1 text-sm">
            <a
              href={course.cricosUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-accent px-5 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90"
            >
              <T en={`Verify on CRICOS (${course.cricosCode})`} bn={`CRICOS-এ যাচাই করুন (${course.cricosCode})`} />
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
            <a
              href={course.courseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border-subtle bg-card px-5 text-xs font-medium text-foreground transition-colors hover:bg-surface"
            >
              <T en={`${course.universityName} International Portal`} bn={`${course.universityName} আন্তর্জাতিক পোর্টাল`} />
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </div>

          <CourseOccupationDisclaimer lastChecked={lastChecked} />
        </Container>
      </div>

      {/* Course Overview & Campuses */}
      <BandSection
        tone="tinted"
        align="left"
        eyebrow={<T en="Course details · CRICOS register" bn="কোর্সের বিবরণ · CRICOS রেজিস্টার" />}
        title={<T en="Campuses, duration & official registration." bn="ক্যাম্পাস, মেয়াদ ও অফিশিয়াল নিবন্ধন।" />}
      >
        <div className="grid gap-5 md:grid-cols-2">
          <Card className="flex flex-col gap-3">
            <h3 className="eyebrow">
              <T en="Official CRICOS metadata" bn="অফিশিয়াল CRICOS তথ্য" />
            </h3>
            <dl className="grid grid-cols-[130px_1fr] gap-y-2.5 text-sm">
              <dt className="text-muted-foreground">
                <T en="CRICOS code" bn="CRICOS কোড" />
              </dt>
              <dd className="font-mono font-medium text-foreground">
                {course.cricosCode}
                <InlineRef index={1} label="CRICOS Course Record" />
              </dd>

              <dt className="text-muted-foreground">
                <T en="AQF level" bn="AQF লেভেল" />
              </dt>
              <dd className="font-medium text-foreground">{course.level}</dd>

              <dt className="text-muted-foreground">
                <T en="Duration" bn="মেয়াদ" />
              </dt>
              <dd className="font-medium text-foreground">
                <T
                  en={formatDuration(course.durationWeeks, 'en')}
                  bn={formatDuration(course.durationWeeks, 'bn')}
                />
              </dd>

              <dt className="text-muted-foreground">
                <T en="ASCED field" bn="ASCED ক্ষেত্র" />
              </dt>
              <dd className="text-foreground">{course.ascedField}</dd>

              <dt className="text-muted-foreground">
                <T en="Accreditation" bn="অ্যাক্রেডিটেশন" />
              </dt>
              <dd className="font-medium text-foreground">
                {course.accreditation ?? (
                  <T
                    en="Verify current accreditation directly with the assessing authority"
                    bn="সংশ্লিষ্ট অ্যাসেসিং অথরিটির ওয়েবসাইটে বর্তমান স্বীকৃতি যাচাই করুন"
                  />
                )}
              </dd>
            </dl>
          </Card>

          <Card className="flex flex-col gap-3">
            <h3 className="eyebrow">
              <T en="Registered campus locations" bn="নিবন্ধিত ক্যাম্পাসসমূহ" />
            </h3>
            <div className="flex flex-wrap gap-2">
              {course.campuses.map((camp, i) => (
                <div
                  key={`${camp.city}-${camp.state}-${i}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3.5 py-1.5 text-xs font-medium text-foreground"
                >
                  <MapPin className="size-3.5 text-accent" aria-hidden="true" />
                  {camp.citySlug ? (
                    <Link href={`/cities/${camp.citySlug}`} className="hover:text-accent hover:underline">
                      {camp.city}, {camp.state}
                    </Link>
                  ) : (
                    <span>
                      {camp.city}, {camp.state}
                    </span>
                  )}
                  {camp.isRegional && (
                    <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-semibold text-accent">
                      <T en="Regional" bn="রিজিওনাল" />
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              <T
                en="Always confirm exact campus availability, entry requirements, tuition fees, and major/specialisation availability on the university’s official website before applying."
                bn="আবেদনের আগে অবশ্যই বিশ্ববিদ্যালয়ের অফিশিয়াল ওয়েবসাইটে ক্যাম্পাস, ভর্তির শর্ত, টিউশন ফি এবং মেজর/স্পেশালাইজেশন যাচাই করুন।"
              />
            </p>
          </Card>
        </div>
      </BandSection>

      {/* Linked Skilled Occupations */}
      <BandSection
        tone="white"
        align="left"
        eyebrow={<T en="Linked occupations" bn="সংযুক্ত দক্ষ পেশা" />}
        title={<T en="Skilled occupations this course can lead to." bn="এই কোর্স থেকে যেসব দক্ষ পেশায় যাওয়া সম্ভব।" />}
        subtitle={
          <T
            en="Each occupation links to its full Home Affairs skilled list status, assessing authority qualification rules, and eligible visa subclasses."
            bn="প্রতিটি পেশায় ক্লিক করলে Home Affairs তালিকা, অ্যাসেসিং অথরিটির শর্ত ও যোগ্য ভিসা সাবক্লাস দেখতে পারবেন।"
          />
        }
      >
        <Card className="overflow-hidden !p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border-subtle bg-surface">
                  <th scope="col" className="eyebrow px-5 py-3.5 font-semibold">
                    <T en="ANZSCO" bn="ANZSCO" />
                  </th>
                  <th scope="col" className="eyebrow px-4 py-3.5 font-semibold">
                    <T en="Occupation" bn="পেশা" />
                  </th>
                  <th scope="col" className="eyebrow px-4 py-3.5 font-semibold">
                    <T en="Lists" bn="তালিকা" />
                  </th>
                  <th scope="col" className="eyebrow px-4 py-3.5 font-semibold">
                    <T en="Pathway" bn="পাথওয়ে" />
                  </th>
                  <th scope="col" className="eyebrow px-4 py-3.5 font-semibold">
                    <T en="Link type" bn="সংযোগের ধরন" />
                  </th>
                  <th scope="col" className="eyebrow px-5 py-3.5 font-semibold">
                    <T en="Assessing authority" bn="অ্যাসেসিং অথরিটি" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {linkedOccupations.map(({ occupation, linkType }) => {
                  const op = PRIORITY_INFO[occupation.priority]
                  const auths = getOccupationAuthorities(occupation)
                  return (
                    <tr
                      key={occupation.code}
                      className="border-b border-border-subtle align-top transition-colors hover:bg-surface/60 last:border-b-0"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-foreground">
                        {occupation.codes.join(' / ')}
                      </td>
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/occupations/${occupation.slug}`}
                          className="font-semibold text-foreground hover:text-accent hover:underline"
                        >
                          {occupation.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {occupation.lists.map((l) => (
                            <span
                              key={l}
                              className="rounded-md bg-surface px-2 py-0.5 font-mono text-xs text-foreground"
                            >
                              {l}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          title={op.reasonEn}
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${op.badgeClass}`}
                        >
                          <T en={op.labelEn} bn={op.labelBn} />
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        {linkType === 'Accredited pathway' ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-medium text-accent">
                            <Award className="size-3" aria-hidden="true" />
                            <T en="Accredited pathway" bn="স্বীকৃত পাথওয়ে" />
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full border border-border-subtle bg-surface px-2.5 py-0.5 font-medium text-muted-foreground">
                            <T en="Likely pathway" bn="সম্ভাব্য পাথওয়ে" />
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <div className="flex flex-col gap-1">
                          {auths.map((a) => (
                            <SourceLink key={a.id} href={a.skillsAssessmentUrl}>
                              {a.shortName}
                            </SourceLink>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </BandSection>

      {/* Possible Visa Pathways */}
      <BandSection
        tone="tinted"
        align="left"
        eyebrow={<T en="Possible visa pathways" bn="সম্ভাব্য ভিসা পথ" />}
        title={<T en="Visas associated with linked occupations." bn="সংযুক্ত পেশাগুলোর সম্ভাব্য ভিসা।" />}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {visaPathways.map((vp) => (
            <Card key={vp.subclass} className="flex flex-col justify-between gap-2.5">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-accent">Subclass {vp.subclass}</span>
                  <a
                    href={vp.instrumentSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] text-muted-foreground underline decoration-border underline-offset-2 hover:text-foreground"
                  >
                    {vp.instrumentCode}
                  </a>
                </div>
                <h3 className="text-base font-semibold text-foreground">
                  <T en={vp.nameEn} bn={vp.nameBn} />
                </h3>
                <p className="text-sm text-muted-foreground">
                  <T en={vp.ruleEn} bn={vp.ruleBn} />
                </p>
              </div>
              <a
                href={vp.visaSource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-accent hover:underline"
              >
                <T en="Official Home Affairs visa page" bn="Home Affairs অফিশিয়াল ভিসা পেজ" />
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </Card>
          ))}
        </div>
      </BandSection>

      <SourceList sources={allSources} />
    </>
  )
}
