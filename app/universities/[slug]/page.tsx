import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { T } from '@/lib/i18n'
import {
  ALL_UNIVERSITIES,
  STATE_LABELS,
  TYPE_LABELS,
  getUniversityBySlug,
} from '@/lib/universities'
import { getCityByName } from '@/lib/cities'
import { Container, PageHeader, Section, SourceLink } from '@/components/ui'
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

  return (
    <>
      <Container className="pt-8">
        <Link
          href="/universities"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <T en="All Australian universities" bn="সব অস্ট্রেলিয়ান বিশ্ববিদ্যালয়" />
        </Link>
      </Container>

      <PageHeader
        eyebrow={
          <T
            en={`${uni.teqsaCategory} · ${uni.states.join(' · ')}`}
            bn={`অস্ট্রেলিয়ান বিশ্ববিদ্যালয় · ${uni.states.join(' · ')}`}
          />
        }
        title={uni.name}
        intro={<T en={uni.summaryEn} bn={uni.summaryBn} />}
      />

      <Section
        eyebrow={<T en="Registration" bn="নিবন্ধন" />}
        title={<T en="Official identity & links" bn="অফিশিয়াল তথ্য ও লিংক" />}
      >
        <dl className="flex flex-col text-sm">
          <div className="grid gap-1 border-b py-4 first:border-t md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="text-muted-foreground">
              <T en="TEQSA legal name" bn="TEQSA আইনি নাম" />
              <InlineRef index={1} label="TEQSA National Register" />
            </dt>
            <dd className="font-medium">
              {uni.legalName} <span className="font-mono text-xs text-muted-foreground">({uni.teqsaProviderId})</span>
            </dd>
          </div>
          <div className="grid gap-1 border-b py-4 md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="text-muted-foreground">
              <T en="CRICOS provider code" bn="CRICOS প্রোভাইডার কোড" />
              <InlineRef index={2} label="CRICOS Provider Details" />
            </dt>
            <dd className="font-mono font-medium tabular-nums">
              {uni.cricosCode}
              {uni.secondaryCricosCodes && uni.secondaryCricosCodes.length > 0 && (
                <span className="ml-2 font-sans text-xs font-normal text-muted-foreground">
                  {`(Also registered: ${uni.secondaryCricosCodes.join(', ')})`}
                </span>
              )}
            </dd>
          </div>
          <div className="grid gap-1 border-b py-4 md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="text-muted-foreground">
              <T en="University type" bn="বিশ্ববিদ্যালয়ের ধরন" />
            </dt>
            <dd>
              <T en={TYPE_LABELS[uni.type].en} bn={TYPE_LABELS[uni.type].bn} />
            </dd>
          </div>
          <div className="grid gap-1 border-b py-4 md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="text-muted-foreground">
              <T en="Primary state" bn="প্রধান রাজ্য" />
            </dt>
            <dd>
              {uni.state} — <T en={STATE_LABELS[uni.state].en} bn={STATE_LABELS[uni.state].bn} />
            </dd>
          </div>
          <div className="grid gap-1 border-b py-4 md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="text-muted-foreground">
              <T en="Regional status" bn="রিজিওনাল স্ট্যাটাস" />
            </dt>
            <dd>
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
                <T
                  en="Metropolitan (Sydney / Melbourne / Brisbane)"
                  bn="মেট্রোপলিটন (সিডনি / মেলবোর্ন / ব্রিসবেন)"
                />
              )}
            </dd>
          </div>
          <div className="grid gap-1 border-b py-4 md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="text-muted-foreground">
              <T en="Official website" bn="অফিশিয়াল ওয়েবসাইট" />
              {webSourceIndex > 0 && <InlineRef index={webSourceIndex} />}
            </dt>
            <dd>
              <SourceLink href={uni.officialWebsite}>{uni.officialWebsite.replace(/^https?:\/\//, '')}</SourceLink>
            </dd>
          </div>
          <div className="grid gap-1 border-b py-4 md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="text-muted-foreground">
              <T en="International students" bn="আন্তর্জাতিক শিক্ষার্থী পেজ" />
              {intlSourceIndex > 0 && <InlineRef index={intlSourceIndex} />}
            </dt>
            <dd>
              <SourceLink href={uni.internationalPage}>
                <T en="Visit international student portal" bn="আন্তর্জাতিক শিক্ষার্থী পোর্টাল দেখুন" />
              </SourceLink>
            </dd>
          </div>
        </dl>

        {uni.noteEn && (
          <p className="max-w-2xl rounded-lg border bg-surface px-4 py-3 text-sm leading-relaxed text-muted-foreground">
            <T en={uni.noteEn} bn={uni.noteBn ?? uni.noteEn} />
          </p>
        )}
      </Section>

      <Section
        eyebrow={<T en="Locations" bn="অবস্থান" />}
        title={<T en="CRICOS-registered campuses" bn="CRICOS-নিবন্ধিত ক্যাম্পাসসমূহ" />}
        intro={
          <T
            en="Campus locations recorded on CRICOS. Regional eligibility depends on the exact campus postcode where you study and live."
            bn="CRICOS-এ নিবন্ধিত ক্যাম্পাসের অবস্থান। রিজিওনাল সুবিধা আপনি যে নির্দিষ্ট ক্যাম্পাসের পোস্টকোডে পড়াশোনা ও বসবাস করেন তার ওপর নির্ভর করে।"
          />
        }
      >
        <ul className="flex flex-col text-sm">
          {uni.campuses.map((c) => {
            const matchedCity = getCityByName(c.city)
            return (
              <li
                key={`${c.city}-${c.campusName}`}
                className="grid gap-1 border-b py-4 first:border-t md:grid-cols-[10rem_1fr_auto] md:items-baseline md:gap-8"
              >
                {matchedCity ? (
                  <Link
                    href={`/cities/${matchedCity.slug}`}
                    className="font-medium underline decoration-border underline-offset-4 hover:decoration-foreground"
                  >
                    {`${c.city}, ${c.state}`}
                  </Link>
                ) : (
                  <span className="font-medium">{`${c.city}, ${c.state}`}</span>
                )}
                <span className="text-muted-foreground">{c.campusName}</span>
                <span className="eyebrow">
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
      </Section>

      <SourceList sources={uni.sources} />
    </>
  )
}
