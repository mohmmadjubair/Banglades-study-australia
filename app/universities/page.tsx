import type { Metadata } from 'next'
import { T } from '@/lib/i18n'
import { ALL_UNIVERSITIES, UNIVERSITY_DIRECTORY_SOURCES } from '@/lib/universities'
import { PageHeader } from '@/components/ui'
import { BandSection } from '@/components/section'
import { Card } from '@/components/card'
import { ChevronLink } from '@/components/button'
import { UniversityDirectory } from '@/components/university-directory'
import { InlineRef, SourceList } from '@/components/source-list'

export const metadata: Metadata = {
  title: 'Australian Universities',
  description:
    'Every TEQSA-registered Australian university with verified CRICOS provider codes, campus cities, regional status, and official international student links.',
}

export default function UniversitiesDirectoryPage() {
  return (
    <>
      <div className="bg-background">
        <PageHeader
          align="center"
          eyebrow={<T en="Directory · TEQSA & CRICOS" bn="ডিরেক্টরি · TEQSA ও CRICOS" />}
          title={<T en="All 42 Australian universities." bn="অস্ট্রেলিয়ার সব ৪২টি বিশ্ববিদ্যালয়।" />}
          intro={
            <T
              en={
                <>
                  Every active CRICOS-registered university on the TEQSA National Register
                  <InlineRef index={1} label="TEQSA National Register" /> and CRICOS
                  <InlineRef index={3} label="CRICOS Register" /> — filter by state, city, or regional status.
                </>
              }
              bn={
                <>
                  TEQSA ন্যাশনাল রেজিস্টার
                  <InlineRef index={1} label="TEQSA National Register" /> ও CRICOS
                  <InlineRef index={3} label="CRICOS Register" />-এ নিবন্ধিত সব {ALL_UNIVERSITIES.length}টি সক্রিয়
                  বিশ্ববিদ্যালয় — রাজ্য, শহর বা রিজিওনাল স্ট্যাটাস অনুযায়ী খুঁজুন।
                </>
              }
            />
          }
        />
      </div>

      <BandSection tone="tinted" animate={false}>
        <UniversityDirectory />
      </BandSection>

      <BandSection
        tone="white"
        align="left"
        eyebrow={<T en="TEQSA Registry Notes" bn="TEQSA রেজিস্টার নোট" />}
        title={<T en="Overseas universities & recent mergers." bn="বিদেশি বিশ্ববিদ্যালয় ও সাম্প্রতিক একীভূতকরণ।" />}
      >
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="flex flex-col gap-3">
            <h3 className="text-lg font-semibold tracking-tight">
              <T en="Overseas universities in Australia" bn="অস্ট্রেলিয়ায় বিদেশি বিশ্ববিদ্যালয়" />
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              <T
                en={
                  <>
                    As of December 2026, the TEQSA National Register
                    <InlineRef index={1} /> lists zero active providers in the &ldquo;Overseas University&rdquo;
                    category (Carnegie Mellon University Australia withdrew in January 2024; University College London
                    Australia withdrew in January 2020).
                  </>
                }
                bn={
                  <>
                    ডিসেম্বর ২০২৬ অনুযায়ী TEQSA ন্যাশনাল রেজিস্টারে
                    <InlineRef index={1} /> &ldquo;Overseas University&rdquo; ক্যাটাগরিতে কোনো সক্রিয় প্রতিষ্ঠান নেই
                    (কার্নেগি মেলন অস্ট্রেলিয়া জানুয়ারি ২০২৪-এ এবং ইউসিএল অস্ট্রেলিয়া জানুয়ারি ২০২০-এ নিবন্ধন
                    প্রত্যাহার করেছে)।
                  </>
                }
              />
            </p>
          </Card>

          <Card className="flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <h3 className="text-lg font-semibold tracking-tight">
                <T en="South Australia merger" bn="সাউথ অস্ট্রেলিয়া একীভূতকরণ" />
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <T
                  en="Adelaide University (PRV14404, CRICOS 04249J) unites The University of Adelaide and the University of South Australia under one active CRICOS registration."
                  bn="অ্যাডিলেড ইউনিভার্সিটি (PRV14404, CRICOS 04249J) পূর্বের ইউনিভার্সিটি অব অ্যাডিলেড ও ইউনিভার্সিটি অব সাউথ অস্ট্রেলিয়াকে একটি সক্রিয় CRICOS নিবন্ধনে একত্রিত করেছে।"
                />
              </p>
            </div>
            <div>
              <ChevronLink href="/services/universities">
                <T en="Compare South Asian scholarships" bn="দক্ষিণ এশীয় স্কলারশিপ তুলনা করুন" />
              </ChevronLink>
            </div>
          </Card>
        </div>
      </BandSection>

      <SourceList sources={UNIVERSITY_DIRECTORY_SOURCES} />
    </>
  )
}
