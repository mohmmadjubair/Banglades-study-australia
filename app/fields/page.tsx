import type { Metadata } from 'next'
import { ChevronRight } from 'lucide-react'
import { T } from '@/lib/i18n'
import { ALL_STUDY_FIELDS } from '@/lib/fields'
import { getCoursesByField } from '@/lib/courses'
import {
  ALL_OCCUPATIONS,
  OCCUPATION_DIRECTORY_SOURCES,
  getOccupationsByField,
} from '@/lib/occupations'
import { getLatestDateAccessed } from '@/lib/sources'
import { Container, PageHeader } from '@/components/ui'
import { BandSection } from '@/components/section'
import { CardLink } from '@/components/card'
import { SourceList } from '@/components/source-list'
import { CourseOccupationDisclaimer } from '@/components/visa-notice'

export const metadata: Metadata = {
  title: 'Browse Skilled Occupations & Courses by Study Field',
  description:
    'Explore all 14 Australian skilled migration study fields — Health & Nursing, Engineering, ICT, Agriculture, Accounting, Education, Science, Social Work, Architecture, Law, Hospitality, Creative Arts, Transport, and Trades.',
}

export default function FieldsPage() {
  const lastChecked = getLatestDateAccessed(OCCUPATION_DIRECTORY_SOURCES)

  return (
    <>
      <div className="bg-background">
        <PageHeader
          align="center"
          eyebrow={<T en="Study fields · Complete overview" bn="অধ্যয়নের ক্ষেত্র · সম্পূর্ণ তালিকা" />}
          title={<T en="Explore by study field." bn="অধ্যয়নের ক্ষেত্র অনুযায়ী দেখুন।" />}
          intro={
            <T
              en={`All ${ALL_OCCUPATIONS.length} Australian skilled occupations organised into ${ALL_STUDY_FIELDS.length} clear study fields, each linked to verified CRICOS university courses.`}
              bn={`অস্ট্রেলিয়ার সব ${ALL_OCCUPATIONS.length}টি দক্ষ পেশা ${ALL_STUDY_FIELDS.length}টি অধ্যয়নের ক্ষেত্রে সাজানো — প্রতিটি যাচাইকৃত CRICOS বিশ্ববিদ্যালয় কোর্সের সাথে সংযুক্ত।`}
            />
          }
        />
        <Container className="pb-12">
          <CourseOccupationDisclaimer lastChecked={lastChecked} />
        </Container>
      </div>

      <BandSection tone="tinted" animate={false}>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_STUDY_FIELDS.map((field) => {
            const occs = getOccupationsByField(field.slug)
            const courses = getCoursesByField(field.slug)
            const mltssl = occs.filter((o) => o.lists.includes('MLTSSL')).length
            return (
              <CardLink
                key={field.slug}
                href={`/fields/${field.slug}`}
                className="flex h-full flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5">
                  <span className="eyebrow">
                    <T
                      en={`${occs.length} occupations · ${mltssl} MLTSSL`}
                      bn={`${occs.length}টি পেশা · ${mltssl}টি MLTSSL`}
                    />
                  </span>
                  <h2 className="text-xl font-semibold tracking-tight text-foreground transition-colors group-hover:text-accent">
                    <T en={field.en} bn={field.bn} />
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    <T en={field.descriptionEn} bn={field.descriptionBn} />
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3.5 text-xs">
                  <span className="font-medium text-foreground">
                    {courses.length > 0 ? (
                      <T
                        en={`${courses.length} CRICOS university courses`}
                        bn={`${courses.length}টি CRICOS বিশ্ববিদ্যালয় কোর্স`}
                      />
                    ) : (
                      <T en="VET / TAFE trade pathways" bn="VET / TAFE ট্রেড পাথওয়ে" />
                    )}
                  </span>
                  <ChevronRight
                    className="size-4 text-accent transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </CardLink>
            )
          })}
        </div>
      </BandSection>

      <SourceList sources={OCCUPATION_DIRECTORY_SOURCES} />
    </>
  )
}
