import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { T } from '@/lib/i18n'
import {
  ALL_CITIES,
  CITY_DIRECTORY_SOURCES,
  REGIONAL_CATEGORY_INFO,
  getCitiesByState,
} from '@/lib/cities'
import { getLatestDateAccessed } from '@/lib/sources'
import { Container, PageHeader, Section } from '@/components/ui'
import { InlineRef, SourceList } from '@/components/source-list'
import { VisaNotice } from '@/components/visa-notice'

export const metadata: Metadata = {
  title: 'Australian University Cities & Regional Categories',
  description:
    'Every Australian city with a university campus, grouped by state and territory, with Home Affairs designated regional migration categories and student-life summaries.',
}

export default function CitiesPage() {
  const groups = getCitiesByState()
  const lastChecked = getLatestDateAccessed(CITY_DIRECTORY_SOURCES)

  return (
    <>
      <PageHeader
        eyebrow={<T en="Locations · Migration categories" bn="শহরসমূহ · মাইগ্রেশন ক্যাটাগরি" />}
        title={<T en="University cities across Australia" bn="অস্ট্রেলিয়ার বিশ্ববিদ্যালয় শহরসমূহ" />}
        intro={
          <T
            en={
              <>
                All {ALL_CITIES.length} cities with CRICOS-registered university campuses, grouped by state and
                territory with their Department of Home Affairs designated regional area category
                <InlineRef index={1} label="Home Affairs Designated Regional Areas" />.
              </>
            }
            bn={
              <>
                CRICOS-নিবন্ধিত বিশ্ববিদ্যালয় ক্যাম্পাসযুক্ত সব {ALL_CITIES.length}টি শহর — রাজ্য ও টেরিটরি অনুযায়ী
                সাজানো, Home Affairs নির্ধারিত রিজিওনাল মাইগ্রেশন ক্যাটাগরিসহ
                <InlineRef index={1} label="Home Affairs Designated Regional Areas" />।
              </>
            }
          />
        }
      />

      <Container className="pb-6">
        <VisaNotice lastChecked={lastChecked} />
      </Container>

      <Container className="pb-6">
        <nav aria-label="Jump to state or territory" className="flex flex-wrap gap-2 border-t pt-6">
          {groups.map((g) => (
            <a
              key={g.state}
              href={`#state-${g.state.toLowerCase()}`}
              className="inline-flex min-h-9 items-center rounded-full border px-3.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            >
              {`${g.state} (${g.cities.length})`}
            </a>
          ))}
        </nav>
      </Container>

      {groups.map((group) => (
        <Section
          key={group.state}
          id={`state-${group.state.toLowerCase()}`}
          eyebrow={group.state}
          title={<T en={group.labelEn} bn={group.labelBn} />}
        >
          <ul className="flex flex-col">
            {group.cities.map((city) => {
              const catInfo = REGIONAL_CATEGORY_INFO[city.regionalCategory]
              return (
                <li key={city.slug} className="border-b first:border-t">
                  <Link
                    href={`/cities/${city.slug}`}
                    className="group grid gap-4 py-6 md:grid-cols-[12rem_1fr_auto] md:items-start md:gap-8"
                  >
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-medium text-foreground group-hover:underline group-hover:underline-offset-4">
                        {city.name}
                      </h3>
                      <span className="inline-flex w-fit rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">
                        <T en={catInfo.shortEn} bn={catInfo.shortBn} />
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-col gap-2 text-sm">
                      <p className="text-pretty leading-relaxed text-muted-foreground">
                        <T en={city.studentLifeEn} bn={city.studentLifeBn} />
                      </p>
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">
                          <T
                            en={`${city.universities.length} ${city.universities.length === 1 ? 'university' : 'universities'}: `}
                            bn={`${city.universities.length}টি বিশ্ববিদ্যালয়: `}
                          />
                        </span>
                        {city.universities.map((u) => u.name).join(' · ')}
                      </p>
                    </div>

                    <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                      <T en="City guide" bn="বিস্তারিত" />
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Section>
      ))}

      <SourceList sources={CITY_DIRECTORY_SOURCES} />
    </>
  )
}
