import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Award, ChevronRight } from 'lucide-react'
import { T } from '@/lib/i18n'
import { ALL_CITIES, REGIONAL_CATEGORY_INFO, getCityBySlug } from '@/lib/cities'
import { PRIORITY_INFO, formatDuration, getCoursesByCity } from '@/lib/courses'
import { STATE_LABELS, TYPE_LABELS, getUniversitiesByCity } from '@/lib/universities'
import { STATE_MIGRATION_SOURCES, getLatestDateAccessed } from '@/lib/sources'
import { Container, SourceLink } from '@/components/ui'
import { BandSection } from '@/components/section'
import { Card, CardLink } from '@/components/card'
import { InlineRef, SourceList } from '@/components/source-list'
import { VisaNotice } from '@/components/visa-notice'

export const dynamicParams = false

export function generateStaticParams() {
  return ALL_CITIES.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const city = getCityBySlug(slug)
  if (!city) return { title: 'City not found' }
  return {
    title: `${city.name}, ${city.state} — Universities & Regional Migration`,
    description: `Universities with campuses in ${city.name} (${city.state}), Home Affairs ${city.regionalCategory} migration status, student life, and official government references.`,
  }
}

export default async function CityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const city = getCityBySlug(slug)
  if (!city) notFound()

  const universities = getUniversitiesByCity(city.name)
  const cityCourses = getCoursesByCity(city.slug)
  const catInfo = REGIONAL_CATEGORY_INFO[city.regionalCategory]
  const isRegional = city.regionalCategory !== 'Category 1'
  const stateMigration = STATE_MIGRATION_SOURCES[city.state]
  const lastChecked = getLatestDateAccessed(city.sources)

  return (
    <>
      <section className="bg-background">
        <Container className="pt-10 pb-14 md:pt-14 md:pb-20">
          <Link
            href="/cities"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline hover:underline-offset-4"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <T en="All university cities" bn="সব বিশ্ববিদ্যালয় শহর" />
          </Link>

          <div className="mt-8 flex max-w-3xl flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="eyebrow">
                <T
                  en={`${city.state} · ${STATE_LABELS[city.state].en}`}
                  bn={`${city.state} · ${STATE_LABELS[city.state].bn}`}
                />
              </p>
              <span
                className={`inline-flex rounded-full px-3 py-0.5 text-xs font-medium ${
                  isRegional ? 'bg-accent/10 text-accent' : 'bg-surface text-muted-foreground'
                }`}
              >
                <T en={catInfo.shortEn} bn={catInfo.shortBn} />
              </span>
            </div>

            <h1 className="text-balance text-[2.25rem] font-semibold leading-[1.06] tracking-[-0.03em] sm:text-5xl md:text-[3.5rem]">
              {`${city.name}, ${city.state}`}
            </h1>
            <p className="text-pretty text-[17px] leading-[1.55] text-muted-foreground md:text-[19px]">
              <T en={city.studentLifeEn} bn={city.studentLifeBn} />
            </p>
          </div>

          <div className="mt-8">
            <VisaNotice lastChecked={lastChecked} />
          </div>
        </Container>
      </section>

      <BandSection
        tone="tinted"
        align="left"
        eyebrow={<T en="Migration" bn="মাইগ্রেশন" />}
        title={<T en="Designated regional category." bn="নির্ধারিত রিজিওনাল ক্যাটাগরি।" />}
      >
        <Card>
          <dl className="grid gap-6 text-sm md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <dt className="text-xs font-medium text-muted-foreground">
                <T en="Regional classification" bn="রিজিওনাল শ্রেণিবিভাগ" />
                <InlineRef index={1} label="Home Affairs Designated Regional Area Postcodes" />
              </dt>
              <dd className="text-base font-semibold text-foreground">
                <T en={catInfo.labelEn} bn={catInfo.labelBn} />
              </dd>
            </div>
            <div className="flex flex-col gap-1.5">
              <dt className="text-xs font-medium text-muted-foreground">
                <T en="Postcode rule" bn="পোস্টকোড নিয়ম" />
                <InlineRef index={1} />
              </dt>
              <dd className="leading-relaxed text-muted-foreground">
                <T en={city.postcodeNoteEn} bn={city.postcodeNoteBn} />
              </dd>
            </div>
            <div className="flex flex-col gap-1.5">
              <dt className="text-xs font-medium text-muted-foreground">
                <T en="Visa implications" bn="ভিসা সুবিধা" />
                <InlineRef index={4} label="Subclass 491" />
                <InlineRef index={5} label="Subclass 485" />
              </dt>
              <dd className="leading-relaxed text-muted-foreground">
                <T en={catInfo.benefitEn} bn={catInfo.benefitBn} />
              </dd>
            </div>
            <div className="flex flex-col gap-1.5">
              <dt className="text-xs font-medium text-muted-foreground">
                <T en="State nomination authority" bn="স্টেট নমিনেশন কর্তৃপক্ষ" />
                <InlineRef index={2} label={stateMigration.publisher} />
              </dt>
              <dd>
                <SourceLink href={stateMigration.url}>{stateMigration.title}</SourceLink>
              </dd>
            </div>
          </dl>
        </Card>
      </BandSection>

      <BandSection
        tone="white"
        align="left"
        eyebrow={<T en="Campuses" bn="ক্যাম্পাস" />}
        title={
          <T
            en={`Universities in ${city.name} (${universities.length}).`}
            bn={`${city.name}-এ বিশ্ববিদ্যালয় (${universities.length})।`}
          />
        }
        subtitle={
          <T
            en="Every TEQSA-registered university with a CRICOS-registered campus or delivery site in this city."
            bn="এই শহরে CRICOS-নিবন্ধিত ক্যাম্পাস আছে এমন প্রতিটি TEQSA-নিবন্ধিত বিশ্ববিদ্যালয়।"
          />
        }
      >
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {universities.map((u) => {
            const localCampuses = u.campuses
              .filter((c) => c.city.toLowerCase() === city.name.toLowerCase())
              .map((c) => c.campusName)
            return (
              <li key={u.slug} className="h-full">
                <CardLink href={`/universities/${u.slug}`} className="justify-between gap-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span>
                        <T en={TYPE_LABELS[u.type].en} bn={TYPE_LABELS[u.type].bn} />
                      </span>
                      <span className="font-mono">CRICOS {u.cricosCode}</span>
                    </div>
                    <h3 className="text-xl font-semibold tracking-tight text-foreground group-hover:text-accent">
                      {u.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">{localCampuses.join(' · ')}</p>
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-xs font-medium text-accent">
                    <T en="University details" bn="বিশ্ববিদ্যালয়ের বিস্তারিত" />
                    <ChevronRight
                      className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </CardLink>
              </li>
            )
          })}
        </ul>
      </BandSection>

      {cityCourses.length > 0 && (
        <BandSection
          tone="tinted"
          align="left"
          animate={false}
          eyebrow={<T en="CRICOS courses" bn="CRICOS কোর্স" />}
          title={
            <T
              en={`Courses available in ${city.name} (${cityCourses.length}).`}
              bn={`${city.name}-এ উপলব্ধ কোর্সসমূহ (${cityCourses.length})।`}
            />
          }
          subtitle={
            <T
              en={`Showing ${Math.min(12, cityCourses.length)} of ${cityCourses.length} active CRICOS university courses delivered in ${city.name} and linked to Australian skilled occupations.`}
              bn={`${city.name}-এ পরিচালিত ${cityCourses.length}টি সক্রিয় CRICOS বিশ্ববিদ্যালয় কোর্সের মধ্যে ${Math.min(12, cityCourses.length)}টি দেখানো হচ্ছে।`}
            />
          }
        >
          <div className="flex flex-col gap-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {cityCourses.slice(0, 12).map((course) => {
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
                href={`/courses?city=${city.slug}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-6 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
              >
                <T
                  en={`Browse all ${cityCourses.length} courses in ${city.name}`}
                  bn={`${city.name}-এর সব ${cityCourses.length}টি কোর্স দেখুন`}
                />
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </BandSection>
      )}

      <SourceList sources={city.sources} />
    </>
  )
}
