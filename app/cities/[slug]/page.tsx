import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { T } from '@/lib/i18n'
import { ALL_CITIES, REGIONAL_CATEGORY_INFO, getCityBySlug } from '@/lib/cities'
import { STATE_LABELS, TYPE_LABELS, getUniversitiesByCity } from '@/lib/universities'
import { STATE_MIGRATION_SOURCES, getLatestDateAccessed } from '@/lib/sources'
import { Container, PageHeader, Section, SourceLink } from '@/components/ui'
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
  const catInfo = REGIONAL_CATEGORY_INFO[city.regionalCategory]
  const stateMigration = STATE_MIGRATION_SOURCES[city.state]
  const lastChecked = getLatestDateAccessed(city.sources)

  return (
    <>
      <Container className="pt-8">
        <Link
          href="/cities"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <T en="All university cities" bn="সব বিশ্ববিদ্যালয় শহর" />
        </Link>
      </Container>

      <PageHeader
        eyebrow={
          <T
            en={`${city.state} · ${STATE_LABELS[city.state].en}`}
            bn={`${city.state} · ${STATE_LABELS[city.state].bn}`}
          />
        }
        title={`${city.name}, ${city.state}`}
        intro={<T en={city.studentLifeEn} bn={city.studentLifeBn} />}
      />

      <Container className="pb-6">
        <VisaNotice lastChecked={lastChecked} />
      </Container>

      <Section
        eyebrow={<T en="Migration" bn="মাইগ্রেশন" />}
        title={<T en="Designated regional category" bn="নির্ধারিত রিজিওনাল ক্যাটাগরি" />}
      >
        <dl className="flex flex-col text-sm">
          <div className="grid gap-1 border-b py-4 first:border-t md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="text-muted-foreground">
              <T en="Regional classification" bn="রিজিওনাল শ্রেণিবিভাগ" />
              <InlineRef index={1} label="Home Affairs Designated Regional Area Postcodes" />
            </dt>
            <dd className="font-medium">
              <T en={catInfo.labelEn} bn={catInfo.labelBn} />
            </dd>
          </div>
          <div className="grid gap-1 border-b py-4 md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="text-muted-foreground">
              <T en="Postcode rule" bn="পোস্টকোড নিয়ম" />
              <InlineRef index={1} />
            </dt>
            <dd className="text-muted-foreground">
              <T en={city.postcodeNoteEn} bn={city.postcodeNoteBn} />
            </dd>
          </div>
          <div className="grid gap-1 border-b py-4 md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="text-muted-foreground">
              <T en="Visa implications" bn="ভিসা সুবিধা" />
              <InlineRef index={4} label="Subclass 491" />
              <InlineRef index={5} label="Subclass 485" />
            </dt>
            <dd className="leading-relaxed text-muted-foreground">
              <T en={catInfo.benefitEn} bn={catInfo.benefitBn} />
            </dd>
          </div>
          <div className="grid gap-1 border-b py-4 md:grid-cols-[12rem_1fr] md:gap-8">
            <dt className="text-muted-foreground">
              <T en="State nomination" bn="স্টেট নমিনেশন" />
              <InlineRef index={2} label={stateMigration.publisher} />
            </dt>
            <dd>
              <SourceLink href={stateMigration.url}>{stateMigration.title}</SourceLink>
            </dd>
          </div>
        </dl>
      </Section>

      <Section
        eyebrow={<T en="Campuses" bn="ক্যাম্পাস" />}
        title={
          <T
            en={`Universities in ${city.name} (${universities.length})`}
            bn={`${city.name}-এ বিশ্ববিদ্যালয় (${universities.length})`}
          />
        }
        intro={
          <T
            en="Every TEQSA-registered university with a CRICOS-registered campus or delivery site in this city."
            bn="এই শহরে CRICOS-নিবন্ধিত ক্যাম্পাস আছে এমন প্রতিটি TEQSA-নিবন্ধিত বিশ্ববিদ্যালয়।"
          />
        }
      >
        <ul className="flex flex-col text-sm">
          {universities.map((u) => {
            const localCampuses = u.campuses
              .filter((c) => c.city.toLowerCase() === city.name.toLowerCase())
              .map((c) => c.campusName)
            return (
              <li key={u.slug} className="border-b first:border-t">
                <Link
                  href={`/universities/${u.slug}`}
                  className="group grid gap-2 py-4 md:grid-cols-[14rem_1fr_auto] md:items-baseline md:gap-8"
                >
                  <span className="font-medium group-hover:underline group-hover:underline-offset-4">{u.name}</span>
                  <span className="text-muted-foreground">
                    {localCampuses.join(' · ')} ·{' '}
                    <T en={TYPE_LABELS[u.type].en} bn={TYPE_LABELS[u.type].bn} />
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground group-hover:text-foreground">
                    <span className="font-mono">{u.cricosCode}</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </Section>

      <SourceList sources={city.sources} />
    </>
  )
}
