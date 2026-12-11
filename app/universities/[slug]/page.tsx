import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Award, ChevronRight } from 'lucide-react'
import { T } from '@/lib/i18n'
import {
  ALL_UNIVERSITIES,
  STATE_LABELS,
  TYPE_LABELS,
  getUniversityBySlug,
} from '@/lib/universities'
import { getCityByName } from '@/lib/cities'
import { PRIORITY_INFO, formatDuration, getCoursesByUniversity } from '@/lib/courses'
import { Container, SourceLink } from '@/components/ui'
import { BandSection } from '@/components/section'
import { Card, CardLink } from '@/components/card'
import { InlineRef, SourceList } from '@/components/source-list'

export const dynamicParams = false

export function generateStaticParams() {
  return ALL_UNIVERSITIES.map((u) => ({ slug: u.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const uni = getUniversityBySlug(slug)
  if (!uni) return { title: 'University not found' }
  return {
    title: `${uni.name} (CRICOS ${uni.cricosCode})`,
    description: `${uni.name} — TEQSA ${uni.teqsaProviderId}, CRICOS ${uni.cricosCode}, campuses in ${uni.cities.join(', ')}. Official international student and register references.`,
  }
}

export default async function UniversityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const uni = getUniversityBySlug(slug)
  if (!uni) notFound()

  const intlSourceIndex = uni.sources.findIndex((s) => s.url === uni.internationalPage) + 1
  const webSourceIndex = uni.sources.findIndex((s) => s.url === uni.officialWebsite) + 1
  const uniCourses = getCoursesByUniversity(uni.slug)

  return (
    <>
      <section className="bg-background">
        <Container className="pt-10 pb-16 md:pt-14 md:pb-24">
          <Link
            href="/universities"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline hover:underline-offset-4"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <T en="All Australian universities" bn="সব অস্ট্রেলিয়ান বিশ্ববিদ্যালয়" />
          </Link>

          <div className="mt-8 flex max-w-3xl flex-col gap-5">
            <p className="eyebrow">
              <T
                en={`${uni.teqsaCategory} · ${uni.states.join(' · ')} · CRICOS ${uni.cricosCode}`}
                bn={`অস্ট্রেলিয়ান বিশ্ববিদ্যালয় · ${uni.states.join(' · ')} · CRICOS ${uni.cricosCode}`}
              />
            </p>
            <h1 className="text-balance text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.03em] sm:text-5xl md:text-[3.5rem]">
              {uni.name}
            </h1>
            <p className="text-pretty text-[17px] leading-[1.55] text-muted-foreground md:text-[19px]">
              <T en={uni.summaryEn} bn={uni.summaryBn} />
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-4">
              <a
                href={uni.internationalPage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 text-[15px] font-medium text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover"
              >
                <T en="International students portal" bn="আন্তর্জাতিক শিক্ষার্থী পোর্টাল" />
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
              <SourceLink href={uni.officialWebsite}>{uni.officialWebsite.replace(/^https?:\/\//, '')}</SourceLink>
            </div>
          </div>
        </Container>
      </section>

      <BandSection
        tone="tinted"
        align="left"
        eyebrow={<T en="Registration" bn="নিবন্ধন" />}
        title={<T en="Official identity & campuses." bn="অফিশিয়াল তথ্য ও ক্যাম্পাস।" />}
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="flex flex-col gap-5">
            <h3 className="text-xl font-semibold tracking-tight">
              <T en="TEQSA & CRICOS details" bn="TEQSA ও CRICOS তথ্য" />
            </h3>
            <dl className="flex flex-col text-sm">
              <div className="flex flex-col gap-1 border-b border-border-subtle py-3.5 first:border-t">
                <dt className="text-xs text-muted-foreground">
                  <T en="TEQSA legal name" bn="TEQSA আইনি নাম" />
                  <InlineRef index={1} label="TEQSA National Register" />
                </dt>
                <dd className="font-medium text-foreground">
                  {uni.legalName}{' '}
                  <span className="font-mono text-xs text-muted-foreground">({uni.teqsaProviderId})</span>
                </dd>
              </div>
              <div className="flex flex-col gap-1 border-b border-border-subtle py-3.5">
                <dt className="text-xs text-muted-foreground">
                  <T en="CRICOS provider code" bn="CRICOS প্রোভাইডার কোড" />
                  <InlineRef index={2} label="CRICOS Provider Details" />
                </dt>
                <dd className="font-mono font-medium tabular-nums text-foreground">
                  {uni.cricosCode}
                  {uni.secondaryCricosCodes && uni.secondaryCricosCodes.length > 0 && (
                    <span className="ml-2 font-sans text-xs font-normal text-muted-foreground">
                      {`(Also registered: ${uni.secondaryCricosCodes.join(', ')})`}
                    </span>
                  )}
                </dd>
              </div>
              <div className="flex flex-col gap-1 border-b border-border-subtle py-3.5">
                <dt className="text-xs text-muted-foreground">
                  <T en="University type" bn="বিশ্ববিদ্যালয়ের ধরন" />
                </dt>
                <dd className="text-foreground">
                  <T en={TYPE_LABELS[uni.type].en} bn={TYPE_LABELS[uni.type].bn} />
                </dd>
              </div>
              <div className="flex flex-col gap-1 border-b border-border-subtle py-3.5">
                <dt className="text-xs text-muted-foreground">
                  <T en="Primary state" bn="প্রধান রাজ্য" />
                </dt>
                <dd className="text-foreground">
                  {uni.state} — <T en={STATE_LABELS[uni.state].en} bn={STATE_LABELS[uni.state].bn} />
                </dd>
              </div>
              <div className="flex flex-col gap-1 border-b border-border-subtle py-3.5">
                <dt className="text-xs text-muted-foreground">
                  <T en="Regional status" bn="রিজিওনাল স্ট্যাটাস" />
                </dt>
                <dd className="text-foreground">
                  {uni.regionalStatus === 'Regional' ? (
                    <T
                      en="Regional — campuses are in designated regional migration areas"
                      bn="রিজিওনাল — ক্যাম্পাসগুলো নির্ধারিত রিজিওনাল মাইগ্রেশন এলাকায় অবস্থিত"
                    />
                  ) : uni.regionalStatus === 'Both' ? (
                    <T
                      en="Both Metropolitan and Regional campuses (confirm your exact campus postcode)"
                      bn="মেট্রোপলিটন ও রিজিওনাল উভয় ক্যাম্পাসই আছে (আপনার নির্দিষ্ট ক্যাম্পাসের পোস্টকোড যাচাই করুন)"
                    />
                  ) : (
                    <T en="Metropolitan (Sydney / Melbourne / Brisbane)" bn="মেট্রোপলিটন (সিডনি / মেলবোর্ন / ব্রিসবেন)" />
                  )}
                </dd>
              </div>
              <div className="flex flex-col gap-1 py-3.5">
                <dt className="text-xs text-muted-foreground">
                  <T en="Official portals" bn="অফিশিয়াল পোর্টাল" />
                  {webSourceIndex > 0 && <InlineRef index={webSourceIndex} />}
                  {intlSourceIndex > 0 && intlSourceIndex !== webSourceIndex && <InlineRef index={intlSourceIndex} />}
                </dt>
                <dd className="flex flex-wrap gap-x-5 gap-y-1">
                  <SourceLink href={uni.officialWebsite}>{uni.officialWebsite.replace(/^https?:\/\//, '')}</SourceLink>
                  <SourceLink href={uni.internationalPage}>
                    <T en="International students" bn="আন্তর্জাতিক শিক্ষার্থী" />
                  </SourceLink>
                </dd>
              </div>
            </dl>
            {uni.noteEn && (
              <p className="rounded-[14px] border border-border-subtle bg-surface px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                <T en={uni.noteEn} bn={uni.noteBn ?? uni.noteEn} />
              </p>
            )}
          </Card>

          <Card className="flex flex-col gap-5">
            <div>
              <h3 className="text-xl font-semibold tracking-tight">
                <T en="CRICOS-registered campuses" bn="CRICOS-নিবন্ধিত ক্যাম্পাসসমূহ" />
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                <T
                  en="Regional eligibility depends on the exact campus postcode where you study and live."
                  bn="রিজিওনাল সুবিধা আপনি যে নির্দিষ্ট ক্যাম্পাসের পোস্টকোডে পড়াশোনা ও বসবাস করেন তার ওপর নির্ভর করে।"
                />
              </p>
            </div>

            <ul className="flex flex-col text-sm">
              {uni.campuses.map((c) => {
                const matchedCity = getCityByName(c.city)
                return (
                  <li
                    key={`${c.city}-${c.campusName}`}
                    className="flex flex-col gap-1.5 border-b border-border-subtle py-4 first:border-t sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <div className="min-w-0">
                      {matchedCity ? (
                        <Link
                          href={`/cities/${matchedCity.slug}`}
                          className="group inline-flex items-center gap-0.5 font-semibold text-foreground hover:text-accent"
                        >
                          <span>{`${c.city}, ${c.state}`}</span>
                          <ChevronRight
                            className="size-3.5 text-accent transition-transform group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      ) : (
                        <span className="font-semibold text-foreground">{`${c.city}, ${c.state}`}</span>
                      )}
                      <p className="text-xs text-muted-foreground">{c.campusName}</p>
                    </div>
                    <span
                      className={`inline-flex w-fit shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        c.isRegional ? 'bg-accent/10 text-accent' : 'bg-surface text-muted-foreground'
                      }`}
                    >
                      {c.isRegional ? (
                        <T en="Regional area" bn="রিজিওনাল এলাকা" />
                      ) : (
                        <T en="Major city" bn="মেজর সিটি" />
                      )}
                    </span>
                  </li>
                )
              })}
            </ul>
          </Card>
        </div>
      </BandSection>

      {uniCourses.length > 0 && (
        <BandSection
          tone="white"
          align="left"
          animate={false}
          eyebrow={<T en="CRICOS courses" bn="CRICOS কোর্স" />}
          title={
            <T
              en={`Courses at ${uni.name} (${uniCourses.length}).`}
              bn={`${uni.name}-এ কোর্সসমূহ (${uniCourses.length})।`}
            />
          }
          subtitle={
            <T
              en={`Showing ${Math.min(12, uniCourses.length)} of ${uniCourses.length} active CRICOS courses linked to Australian skilled occupations.`}
              bn={`অস্ট্রেলিয়ার দক্ষ পেশার সাথে সংযুক্ত ${uniCourses.length}টি সক্রিয় CRICOS কোর্সের মধ্যে ${Math.min(12, uniCourses.length)}টি দেখানো হচ্ছে।`}
            />
          }
        >
          <div className="flex flex-col gap-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {uniCourses.slice(0, 12).map((course) => {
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
                    </div>
                    <div className="flex items-center justify-between border-t border-border-subtle pt-3 text-xs text-muted-foreground">
                      <span>{formatDuration(course.durationWeeks, 'en')}</span>
                      <span className="font-medium text-accent">
                        <T
                          en={`${course.occupations.length} ${course.occupations.length === 1 ? 'occupation' : 'occupations'}`}
                          bn={`${course.occupations.length}টি পেশা`}
                        />
                      </span>
                    </div>
                  </CardLink>
                )
              })}
            </div>

            <div>
              <Link
                href={`/courses?university=${uni.slug}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-6 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
              >
                <T
                  en={`Browse all ${uniCourses.length} courses at ${uni.name}`}
                  bn={`${uni.name}-এর সব ${uniCourses.length}টি কোর্স দেখুন`}
                />
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </BandSection>
      )}

      <SourceList sources={uni.sources} />
    </>
  )
}
