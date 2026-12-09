import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { T } from '@/lib/i18n'
import {
  ALL_COURSES,
  PRIORITY_INFO,
  STUDY_FIELD_LABELS,
  getCourseAuthorities,
  getCourseBySlug,
  getCoursePriority,
  getCourseVisaPathways,
  getOccupationPriority,
} from '@/lib/courses'
import { ASSESSING_AUTHORITY_SOURCES, getLatestDateAccessed } from '@/lib/sources'
import { Container, PageHeader, Section, SourceLink } from '@/components/ui'
import { InlineRef, SourceList } from '@/components/source-list'
import { VisaNotice } from '@/components/visa-notice'

export const dynamicParams = false

export function generateStaticParams() {
  return ALL_COURSES.map((c) => ({ slug: c.slug }))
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
    title: `${course.titleEn} — ANZSCO & Visa Pathways`,
    description: `${course.titleEn} in Australia: linked ANZSCO occupations, MLTSSL/STSOL/ROL/CSOL list status, possible visa subclasses, and official skills assessing authorities.`,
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

  const priority = getCoursePriority(course)
  const pInfo = PRIORITY_INFO[priority]
  const pathways = getCourseVisaPathways(course)
  const authorities = getCourseAuthorities(course)
  const lastChecked = getLatestDateAccessed(course.sources)

  const refIndexForUrl = (url: string) => {
    const idx = course.sources.findIndex((s) => s.url === url)
    return idx >= 0 ? idx + 1 : 1
  }

  return (
    <>
      <Container className="pt-8">
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <T en="All courses & pathways" bn="সব কোর্স ও ভিসা পথ" />
        </Link>
      </Container>

      <PageHeader
        eyebrow={
          <T
            en={`${STUDY_FIELD_LABELS[course.studyField].en} · ${course.qualificationLevel}`}
            bn={`${STUDY_FIELD_LABELS[course.studyField].bn} · ${course.qualificationLevel}`}
          />
        }
        title={<T en={course.titleEn} bn={course.titleBn} />}
        intro={<T en={course.summaryEn} bn={course.summaryBn} />}
      />

      <Container className="flex flex-col gap-6 pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${pInfo.badgeClass}`}>
            <T en={pInfo.labelEn} bn={pInfo.labelBn} />
          </span>
          <p className="text-sm text-muted-foreground">
            <T en={pInfo.reasonEn} bn={pInfo.reasonBn} />
            <InlineRef index={1} label="Home Affairs Skilled Occupation List" />
          </p>
        </div>

        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">
            <T en="Typical Australian qualifications: " bn="সাধারণ অস্ট্রেলিয়ান ডিগ্রি: " />
          </span>
          <T en={course.typicalDegreesEn} bn={course.typicalDegreesBn} />
        </p>

        <VisaNotice lastChecked={lastChecked} />
      </Container>

      <Section
        eyebrow={<T en="ANZSCO" bn="ANZSCO" />}
        title={<T en="Linked occupations & skilled lists" bn="সংশ্লিষ্ট পেশা ও স্কিল্ড তালিকা" />}
        intro={
          <T
            en="Each occupation below is linked to its ABS ANZSCO code and its official Home Affairs list status."
            bn="নিচের প্রতিটি পেশা ABS ANZSCO কোড এবং Home Affairs-এর অফিশিয়াল তালিকার সাথে যুক্ত।"
          />
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th scope="col" className="eyebrow py-3 pr-4 font-normal">
                  <T en="ANZSCO" bn="ANZSCO" />
                  <InlineRef index={2} label="ABS ANZSCO" />
                </th>
                <th scope="col" className="eyebrow py-3 pr-4 font-normal">
                  <T en="Occupation" bn="পেশা" />
                </th>
                <th scope="col" className="eyebrow py-3 pr-4 font-normal">
                  <T en="Lists" bn="তালিকা" />
                  <InlineRef index={1} label="Home Affairs Skilled Occupation List" />
                </th>
                <th scope="col" className="eyebrow py-3 pr-4 font-normal">
                  <T en="Priority" bn="অগ্রাধিকার" />
                </th>
                <th scope="col" className="eyebrow py-3 font-normal">
                  <T en="Assessed by" bn="অ্যাসেসিং অথরিটি" />
                </th>
              </tr>
            </thead>
            <tbody>
              {course.occupations.map((occ) => {
                const occPriority = getOccupationPriority(occ.lists)
                const occPInfo = PRIORITY_INFO[occPriority]
                return (
                  <tr key={occ.anzscoCode} className="border-b align-top">
                    <td className="py-3.5 pr-4 font-mono text-xs tabular-nums">{occ.anzscoCode}</td>
                    <td className="py-3.5 pr-4 font-medium">{occ.title}</td>
                    <td className="py-3.5 pr-4">
                      <div className="flex flex-wrap gap-1">
                        {occ.lists.map((l) => (
                          <span key={l} className="rounded border px-1.5 py-0.5 font-mono text-xs">
                            {l}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${occPInfo.badgeClass}`}>
                        <T en={occPInfo.labelEn} bn={occPInfo.labelBn} />
                      </span>
                    </td>
                    <td className="py-3.5 text-xs text-muted-foreground">
                      <div className="flex flex-wrap gap-x-3 gap-y-1">
                        {occ.assessingAuthorities.map((key) => {
                          const src = ASSESSING_AUTHORITY_SOURCES[key]
                          return (
                            <span key={key} className="inline-flex items-baseline">
                              <SourceLink href={src.url}>{key}</SourceLink>
                              <InlineRef index={refIndexForUrl(src.url)} />
                            </span>
                          )
                        })}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {course.notesEn && (
          <p className="max-w-2xl rounded-lg border bg-surface px-4 py-3 text-sm leading-relaxed text-muted-foreground">
            <T en={course.notesEn} bn={course.notesBn ?? course.notesEn} />
          </p>
        )}
      </Section>

      <Section
        eyebrow={<T en="Pathways" bn="ভিসা পথ" />}
        title={<T en="Possible visa pathways" bn="সম্ভাব্য ভিসা পথসমূহ" />}
        intro={
          <T
            en="Visa subclasses potentially accessible from the occupation list(s) above. Eligibility also depends on age, English, points, state criteria, or employer sponsorship."
            bn="উপরের তালিকা অনুযায়ী সম্ভাব্য ভিসা সাবক্লাসসমূহ। যোগ্যতা বয়স, ইংরেজি, পয়েন্ট, স্টেট শর্ত বা এমপ্লয়ার স্পনসরশিপের ওপরও নির্ভর করে।"
          />
        }
      >
        <ul className="flex flex-col text-sm">
          {pathways.map((p) => {
            const visaRef = refIndexForUrl(p.visaSource.url)
            const instRef = refIndexForUrl(p.instrumentSource.url)
            return (
              <li
                key={p.subclass}
                className="grid gap-2 border-b py-5 first:border-t md:grid-cols-[13rem_1fr] md:gap-8"
              >
                <div className="flex flex-col gap-1">
                  <span className="font-medium">
                    <SourceLink href={p.visaSource.url}>
                      <T en={`Subclass ${p.subclass}`} bn={`সাবক্লাস ${p.subclass}`} />
                    </SourceLink>
                    <InlineRef index={visaRef} label={p.visaSource.title} />
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {p.instrumentCode}
                    <InlineRef index={instRef} label={p.instrumentCode} />
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="font-medium text-foreground">
                    <T en={p.nameEn} bn={p.nameBn} />
                  </p>
                  <p className="text-pretty leading-relaxed text-muted-foreground">
                    <T en={p.ruleEn} bn={p.ruleBn} />
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      </Section>

      <Section
        eyebrow={<T en="Skills assessment" bn="স্কিলস অ্যাসেসমেন্ট" />}
        title={<T en="Skills assessing authority" bn="স্কিলস অ্যাসেসিং অথরিটি" />}
        intro={
          <T
            en="Most skilled migration visas require a positive skills assessment from the designated assessing authority for your ANZSCO occupation."
            bn="বেশিরভাগ স্কিল্ড মাইগ্রেশন ভিসার জন্য আপনার ANZSCO পেশার নির্ধারিত অ্যাসেসিং অথরিটি থেকে পজিটিভ স্কিলস অ্যাসেসমেন্ট প্রয়োজন।"
          />
        }
      >
        <ul className="flex flex-col text-sm">
          {authorities.map((key) => {
            const src = ASSESSING_AUTHORITY_SOURCES[key]
            const refIdx = refIndexForUrl(src.url)
            return (
              <li
                key={key}
                className="flex flex-col gap-1 border-b py-4 first:border-t sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <div>
                  <span className="font-medium">{src.publisher}</span>
                  <InlineRef index={refIdx} label={src.publisher} />
                </div>
                <SourceLink href={src.url}>
                  <T en="Official skills assessment page" bn="অফিশিয়াল স্কিলস অ্যাসেসমেন্ট পেজ" />
                </SourceLink>
              </li>
            )
          })}
        </ul>
      </Section>

      <SourceList sources={course.sources} />
    </>
  )
}
