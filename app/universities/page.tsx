import type { Metadata } from 'next'
import { T } from '@/lib/i18n'
import { ALL_UNIVERSITIES, UNIVERSITY_DIRECTORY_SOURCES } from '@/lib/universities'
import { ArrowLink, Container, PageHeader, Section } from '@/components/ui'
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
      <PageHeader
        eyebrow={<T en="Directory · TEQSA & CRICOS" bn="ডিরেক্টরি · TEQSA ও CRICOS" />}
        title={<T en="All Australian universities" bn="অস্ট্রেলিয়ার সব বিশ্ববিদ্যালয়" />}
        intro={
          <T
            en={
              <>
                All {ALL_UNIVERSITIES.length} active CRICOS-registered Australian universities listed on the TEQSA
                National Register
                <InlineRef index={1} label="TEQSA National Register" /> and CRICOS
                <InlineRef index={3} label="CRICOS Register" /> — filter by state, campus city, or regional status.
              </>
            }
            bn={
              <>
                TEQSA ন্যাশনাল রেজিস্টার
                <InlineRef index={1} label="TEQSA National Register" /> ও CRICOS
                <InlineRef index={3} label="CRICOS Register" />-এ নিবন্ধিত সব {ALL_UNIVERSITIES.length}টি সক্রিয়
                অস্ট্রেলিয়ান বিশ্ববিদ্যালয় — রাজ্য, শহর বা রিজিওনাল স্ট্যাটাস অনুযায়ী খুঁজুন।
              </>
            }
          />
        }
      />

      <Container>
        <UniversityDirectory />
      </Container>

      <Section
        eyebrow={<T en="TEQSA note" bn="TEQSA নোট" />}
        title={<T en="Overseas universities & recent mergers" bn="বিদেশি বিশ্ববিদ্যালয় ও সাম্প্রতিক একীভূতকরণ" />}
      >
        <div className="flex max-w-2xl flex-col gap-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            <T
              en={
                <>
                  <strong className="font-medium text-foreground">Overseas universities in Australia:</strong> As of
                  December 2026, the TEQSA National Register
                  <InlineRef index={1} /> lists zero active providers in the &ldquo;Overseas University&rdquo; category
                  (Carnegie Mellon University Australia withdrew its registration in January 2024 and University College
                  London Australia withdrew in January 2020).
                </>
              }
              bn={
                <>
                  <strong className="font-medium text-foreground">অস্ট্রেলিয়ায় বিদেশি বিশ্ববিদ্যালয়:</strong> ডিসেম্বর
                  ২০২৬ অনুযায়ী TEQSA ন্যাশনাল রেজিস্টারে
                  <InlineRef index={1} /> &ldquo;Overseas University&rdquo; ক্যাটাগরিতে কোনো সক্রিয় প্রতিষ্ঠান নেই
                  (কার্নেগি মেলন অস্ট্রেলিয়া জানুয়ারি ২০২৪-এ এবং ইউসিএল অস্ট্রেলিয়া জানুয়ারি ২০২০-এ নিবন্ধন প্রত্যাহার
                  করেছে)।
                </>
              }
            />
          </p>
          <p>
            <T
              en={
                <>
                  <strong className="font-medium text-foreground">South Australia merger:</strong> Adelaide University
                  (PRV14404, CRICOS 04249J) brings together The University of Adelaide and the University of South
                  Australia under one active CRICOS registration.
                </>
              }
              bn={
                <>
                  <strong className="font-medium text-foreground">সাউথ অস্ট্রেলিয়া একীভূতকরণ:</strong> অ্যাডিলেড
                  ইউনিভার্সিটি (PRV14404, CRICOS 04249J) পূর্বের ইউনিভার্সিটি অব অ্যাডিলেড ও ইউনিভার্সিটি অব সাউথ
                  অস্ট্রেলিয়াকে একটি সক্রিয় CRICOS নিবন্ধনে একত্রিত করেছে।
                </>
              }
            />
          </p>
          <div>
            <ArrowLink href="/services/universities">
              <T en="Compare South Asian scholarships (12 universities)" bn="দক্ষিণ এশীয় স্কলারশিপ তুলনা করুন" />
            </ArrowLink>
          </div>
        </div>
      </Section>

      <SourceList sources={UNIVERSITY_DIRECTORY_SOURCES} />
    </>
  )
}
