import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ExternalLink, ShieldAlert } from 'lucide-react'
import { T } from '@/lib/i18n'
import { getCoursesForOccupation } from '@/lib/courses'
import { getStudyFieldLabel } from '@/lib/fields'
import {
  ALL_OCCUPATIONS,
  PRIORITY_INFO,
  getOccupationAuthorities,
  getOccupationBySlug,
  getVisaPathwaysForLists,
} from '@/lib/occupations'
import { SOURCE_ABS_ANZSCO, getLatestDateAccessed } from '@/lib/sources'
import { Container, SourceLink } from '@/components/ui'
import { BandSection } from '@/components/section'
import { Card } from '@/components/card'
import { InlineRef, SourceList } from '@/components/source-list'
import { CourseOccupationDisclaimer } from '@/components/visa-notice'
import {
  OccupationCoursesTable,
  type OccupationCourseRow,
} from '@/components/occupation-courses-table'

export const dynamicParams = false

export function generateStaticParams() {
  return ALL_OCCUPATIONS.map((o) => ({ slug: o.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const occ = getOccupationBySlug(slug)
  if (!occ) return { title: 'Occupation not found' }
  return {
    title: `${occ.title} (ANZSCO ${occ.code}) — Visas & University Courses`,
    description: `${occ.title} (ANZSCO ${occ.codes.join(' / ')}): ${occ.lists.join(', ')} skilled list status, eligible Australian visas (${occ.eligibleVisas.join(', ')}), assessing authority (${occ.assessingAuthorityLabels.join(', ')}), and ${occ.linkedCourseCount} linked CRICOS university courses.`,
  }
}

export default async function OccupationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const occ = getOccupationBySlug(slug)
  if (!occ) notFound()

  const pInfo = PRIORITY_INFO[occ.priority]
  const fieldLabel = getStudyFieldLabel(occ.field)
  const authorities = getOccupationAuthorities(occ)
  const visaPathways = getVisaPathwaysForLists(occ.lists)
  const lastChecked = getLatestDateAccessed(occ.sources)

  const linkedCourseEntries = getCoursesForOccupation(occ.code)
  const courseRows: OccupationCourseRow[] = linkedCourseEntries.map(({ course, linkType }) => ({
    slug: course.slug,
    cricosCode: course.cricosCode,
    name: course.name,
    level: course.level,
    universitySlug: course.universitySlug,
    universityName: course.universityName,
    campuses: course.campuses,
    hasRegionalCampus: course.hasRegionalCampus,
    durationWeeks: course.durationWeeks,
    accreditation: course.accreditation,
    linkType,
  }))

  const allSources = [
    ...occ.sources,
    ...visaPathways.flatMap((v) => [v.visaSource, v.instrumentSource]),
    ...authorities.flatMap((a) => [...a.sources]),
  ]

  return (
    <>
      <div className="bg-background pt-12 pb-16 sm:pt-16 sm:pb-20">
        <Container className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Link
              href="/occupations"
              className="inline-flex items-center gap-1.5 font-medium text-accent transition-opacity hover:opacity-80"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <T en="All occupations" bn="সব পেশা" />
            </Link>
            <span className="text-border">·</span>
            <Link
              href={`/fields/${occ.field}`}
              className="font-medium text-muted-foreground transition-colors hover:text-accent"
            >
              <T en={fieldLabel.en} bn={fieldLabel.bn} />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-surface px-3 py-1 font-mono text-xs font-medium text-foreground">
              {occ.codeText}
            </span>
            <span
              title={pInfo.reasonEn}
              className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${pInfo.badgeClass}`}
            >
              <T en={pInfo.labelEn} bn={pInfo.labelBn} />
            </span>
            {occ.lists.map((l) => (
              <span
                key={l}
                className="rounded-full border border-border-subtle bg-card px-2.5 py-1 font-mono text-xs font-medium text-foreground"
              >
                {l}
              </span>
            ))}
          </div>

          <h1 className="headline-display text-balance text-foreground">{occ.title}</h1>

          <p className="body-lead max-w-3xl text-pretty">
            <T en={occ.absDescriptionEn} bn={occ.absDescriptionBn} />
            <InlineRef index={2} label="ABS ANZSCO" />{' '}
            <span className="text-sm">
              <SourceLink href={SOURCE_ABS_ANZSCO.url}>
                <T en="ABS ANZSCO classification" bn="ABS ANZSCO শ্রেণিবিভাগ" />
              </SourceLink>
            </span>
          </p>

          <CourseOccupationDisclaimer lastChecked={lastChecked} />
        </Container>
      </div>

      {/* Assessing Authority & Qualification Requirements */}
      <BandSection
        tone="tinted"
        align="left"
        eyebrow={<T en="Skills assessment" bn="স্কিলস অ্যাসেসমেন্ট" />}
        title={<T en="Assessing authority & qualification requirements." bn="অ্যাসেসিং অথরিটি ও যোগ্যতার শর্ত।" />}
      >
        <div className="grid gap-5 md:grid-cols-2">
          {authorities.map((auth) => (
            <Card key={auth.id} className="flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="eyebrow">{auth.shortName}</span>
                  {auth.requiresRegistration && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-600/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                      <ShieldAlert className="size-3" aria-hidden="true" />
                      <T en="Professional registration required" bn="প্রফেশনাল নিবন্ধন আবশ্যক" />
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">{auth.fullName}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <T en={auth.qualificationSummaryEn} bn={auth.qualificationSummaryBn} />
                </p>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-4 text-xs font-medium">
                <a
                  href={auth.skillsAssessmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-accent hover:underline"
                >
                  <T en="Skills assessment page" bn="স্কিলস অ্যাসেসমেন্ট পেজ" />
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
                {auth.accreditedCoursesUrl && (
                  <a
                    href={auth.accreditedCoursesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-foreground hover:text-accent hover:underline"
                  >
                    <T en="Official accredited courses list" bn="অফিশিয়াল স্বীকৃত কোর্স তালিকা" />
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>
      </BandSection>

      {/* Possible Visa Pathways */}
      <BandSection
        tone="white"
        align="left"
        eyebrow={<T en="Possible visa pathways" bn="সম্ভাব্য ভিসা পথ" />}
        title={<T en="Eligible Australian visa subclasses." bn="যোগ্য অস্ট্রেলিয়ান ভিসা সাবক্লাসসমূহ।" />}
        subtitle={
          <T
            en={`Mapped strictly from ${occ.title}’s current Home Affairs list status (${occ.lists.join(', ')}) and legislative instruments.`}
            bn={`${occ.title}-এর বর্তমান Home Affairs তালিকা (${occ.lists.join(', ')}) ও আইনি দলিলের ভিত্তিতে নির্ধারিত।`}
          />
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          {visaPathways.map((vp) => (
            <Card key={vp.subclass} className="flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-1.5">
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
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <T en={vp.ruleEn} bn={vp.ruleBn} />
                </p>
              </div>
              <div className="pt-2 text-xs">
                <a
                  href={vp.visaSource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                >
                  <T en="Official Home Affairs visa page" bn="Home Affairs অফিশিয়াল ভিসা পেজ" />
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </Card>
          ))}
        </div>
      </BandSection>

      {/* Courses that can lead to this occupation */}
      <BandSection
        tone="tinted"
        align="left"
        animate={false}
        eyebrow={<T en="University courses · CRICOS" bn="বিশ্ববিদ্যালয় কোর্স · CRICOS" />}
        title={<T en="Courses that can lead to this occupation." bn="এই পেশায় যেতে সহায়ক কোর্সসমূহ।" />}
        subtitle={
          courseRows.length > 0 ? (
            <T
              en={`${courseRows.length} active CRICOS-registered courses across Australian universities. "Accredited pathway" indicates confirmation on the assessing authority’s published accredited list; "Likely pathway" indicates alignment with CRICOS ASCED field and authority qualification criteria.`}
              bn={`অস্ট্রেলিয়ান বিশ্ববিদ্যালয়গুলোতে ${courseRows.length}টি সক্রিয় CRICOS-নিবন্ধিত কোর্স। "Accredited pathway" অর্থ মূল্যায়ন সংস্থার অফিশিয়াল তালিকায় নিশ্চিতকৃত, আর "Likely pathway" অর্থ CRICOS ক্ষেত্র ও যোগ্যতার শর্তের সাথে সামঞ্জস্যপূর্ণ।`}
            />
          ) : undefined
        }
      >
        {courseRows.length > 0 ? (
          <OccupationCoursesTable courses={courseRows} />
        ) : (
          <Card className="flex flex-col gap-3">
            <h3 className="text-base font-semibold text-foreground">
              <T
                en="No direct university degree linked for this occupation"
                bn="এই পেশার জন্য সরাসরি কোনো বিশ্ববিদ্যালয় ডিগ্রি সংযুক্ত নেই"
              />
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              <T
                en={
                  occ.noUniversityCoursesReasonEn ??
                  'This occupation is typically entered through VET/TAFE qualifications, licensing, or post-study work experience rather than a standalone university degree.'
                }
                bn={
                  occ.noUniversityCoursesReasonBn ??
                  'এই পেশাটি সাধারণত একক বিশ্ববিদ্যালয় ডিগ্রির বদলে VET/TAFE কোর্স, লাইসেন্সিং বা কাজের অভিজ্ঞতার মাধ্যমে অর্জন করা হয়।'
                }
              />
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium">
              <Link href="/courses" className="text-accent hover:underline">
                <T en="Browse all CRICOS university courses →" bn="সব CRICOS বিশ্ববিদ্যালয় কোর্স দেখুন →" />
              </Link>
              <a
                href="https://cricos.education.gov.au/Course/CourseSearch.aspx"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline"
              >
                <T en="Search VET & TAFE courses on CRICOS" bn="CRICOS-এ VET ও TAFE কোর্স খুঁজুন" />
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </Card>
        )}
      </BandSection>

      <SourceList sources={allSources} />
    </>
  )
}
