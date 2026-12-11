import type { Metadata } from 'next'
import { T } from '@/lib/i18n'
import { ALL_CITIES, CITY_DIRECTORY_SOURCES } from '@/lib/cities'
import { getUniversitiesByCity } from '@/lib/universities'
import { getLatestDateAccessed } from '@/lib/sources'
import { Container, PageHeader } from '@/components/ui'
import { BandSection } from '@/components/section'
import { InlineRef, SourceList } from '@/components/source-list'
import { VisaNotice } from '@/components/visa-notice'
import { CityDirectory, type CityWithUniNames } from '@/components/city-directory'

export const metadata: Metadata = {
  title: 'Australian University Cities & Regional Categories',
  description:
    'Every Australian city with a university campus, grouped by state and territory, with Home Affairs designated regional migration categories and student-life summaries.',
}

export default function CitiesPage() {
  const lastChecked = getLatestDateAccessed(CITY_DIRECTORY_SOURCES)
  const citiesWithUnis: CityWithUniNames[] = ALL_CITIES.map((city) => ({
    ...city,
    universityNames: getUniversitiesByCity(city.name).map((u) => u.name),
  }))

  return (
    <>
      <div className="bg-background">
        <PageHeader
          align="center"
          eyebrow={<T en="Locations · Migration categories" bn="শহরসমূহ · মাইগ্রেশন ক্যাটাগরি" />}
          title={<T en="University cities across Australia." bn="অস্ট্রেলিয়ার বিশ্ববিদ্যালয় শহরসমূহ।" />}
          intro={
            <T
              en={
                <>
                  All {ALL_CITIES.length} cities with CRICOS-registered university campuses, grouped by state and
                  territory with their Home Affairs designated regional area category
                  <InlineRef index={1} label="Home Affairs Designated Regional Areas" />.
                </>
              }
              bn={
                <>
                  CRICOS-নিবন্ধিত বিশ্ববিদ্যালয় ক্যাম্পাসযুক্ত সব {ALL_CITIES.length}টি শহর — রাজ্য ও টেরিটরি অনুযায়ী
                  সাজানো, Home Affairs নির্ধারিত রিজিওনাল ক্যাটাগরিসহ
                  <InlineRef index={1} label="Home Affairs Designated Regional Areas" />।
                </>
              }
            />
          }
        />
        <Container className="pb-12">
          <VisaNotice lastChecked={lastChecked} />
        </Container>
      </div>

      <BandSection tone="tinted" animate={false}>
        <CityDirectory cities={citiesWithUnis} />
      </BandSection>

      <SourceList sources={CITY_DIRECTORY_SOURCES} />
    </>
  )
}
