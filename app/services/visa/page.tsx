import type { Metadata } from 'next'
import { T } from '@/lib/i18n'
import { CHECKLIST, VISA_FUNDS } from '@/lib/data'
import {
  SOURCE_CRICOS_HOME,
  SOURCE_HA_REGIONAL,
  SOURCE_HA_SKILLED_LIST,
  SOURCE_HA_VISA_485,
  SOURCE_HA_VISA_500,
  SOURCE_LIN_19_051,
  getLatestDateAccessed,
  type NonEmptySources,
} from '@/lib/sources'
import { ArrowLink, Container, PageHeader, Section } from '@/components/ui'
import { InlineRef, SourceList } from '@/components/source-list'
import { VisaNotice } from '@/components/visa-notice'

const VISA_HUB_SOURCES: NonEmptySources = [
  SOURCE_HA_VISA_500,
  SOURCE_HA_VISA_485,
  SOURCE_HA_REGIONAL,
  SOURCE_HA_SKILLED_LIST,
  SOURCE_LIN_19_051,
  SOURCE_CRICOS_HOME,
]

export const metadata: Metadata = {
  title: 'Student visa hub — Subclass 500',
  description:
    'Money Bangladeshi students must evidence for a Subclass 500 visa, the Genuine Student requirement, and the Evidence Level 3 document checklist.',
}

export default function VisaPage() {
  const lastChecked = getLatestDateAccessed(VISA_HUB_SOURCES)

  return (
    <>
      <PageHeader
        eyebrow={<T en="Services · Qualify" bn="সেবা · যোগ্যতা" />}
        title={<T en="Student visa hub — Subclass 500" bn="স্টুডেন্ট ভিসা হাব — সাবক্লাস ৫০০" />}
        intro={
          <T
            en={
              <>
                The Genuine Student (GS) requirement replaced GTE in March 2024
                <InlineRef index={1} label="Student visa Subclass 500" />. You need to show why this course, why
                Australia, why this provider — and how it fits your past study or work and your future plans in
                Bangladesh or globally.
              </>
            }
            bn={
              <>
                মার্চ ২০২৪ থেকে GTE-এর পরিবর্তে Genuine Student (GS) নিয়ম চালু হয়েছে
                <InlineRef index={1} label="Student visa Subclass 500" />। আপনাকে ব্যাখ্যা করতে হবে কেন এই কোর্স,
                কেন অস্ট্রেলিয়া এবং কেন এই বিশ্ববিদ্যালয় — এবং এটি আপনার পড়াশোনা ও ভবিষ্যৎ পরিকল্পনার সাথে কীভাবে
                সামঞ্জস্যপূর্ণ।
              </>
            }
          />
        }
      />

      <Container className="pb-6">
        <VisaNotice lastChecked={lastChecked} />
      </Container>

      <Section
        eyebrow={<T en="Evidence" bn="প্রমাণ" />}
        title={<T en="Money you must evidence (first 12 months)" bn="যে টাকা দেখাতে হবে (প্রথম ১২ মাস)" />}
      >
        <table className="w-full text-sm">
          <caption className="sr-only">Funds to evidence for a Subclass 500 visa, in Australian dollars</caption>
          <thead>
            <tr className="border-b text-left">
              <th scope="col" className="eyebrow py-3 font-normal">
                Item
              </th>
              <th scope="col" className="eyebrow py-3 text-right font-normal">
                AUD
              </th>
            </tr>
          </thead>
          <tbody>
            {VISA_FUNDS.map((row) => (
              <tr key={row.item} className="border-b">
                <td className={`py-3.5 pr-4 ${row.note ? 'text-muted-foreground italic' : ''}`}>{row.item}</td>
                <td className={`py-3.5 text-right tabular-nums ${row.note ? 'text-muted-foreground italic' : ''}`}>
                  {row.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          The visa application charge is now around A$2,500 for the standard sector — check Home Affairs at lodgement, as
          it changed during 2026. OSHC health cover is separate and mandatory.
        </p>
      </Section>

      <Section
        eyebrow={<T en="Level 3" bn="লেভেল ৩" />}
        title={<T en="Document checklist for Bangladesh" bn="বাংলাদেশের জন্য ডকুমেন্ট চেকলিস্ট" />}
      >
        <ol className="flex flex-col">
          {CHECKLIST.map((item, index) => (
            <li key={item} className="grid grid-cols-[2rem_1fr] gap-4 border-b py-4 first:border-t">
              <span className="text-sm tabular-nums text-muted-foreground">{index + 1}</span>
              <span className="text-pretty leading-relaxed">{item}</span>
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted-foreground">
          <T
            en={
              <>
                Always confirm your exact required documents using the Department of Home Affairs Document Checklist
                Tool on the Subclass 500 official page
                <InlineRef index={1} label="Student visa Subclass 500" />.
              </>
            }
            bn={
              <>
                আবেদনের আগে Home Affairs-এর সাবক্লাস ৫০০ অফিশিয়াল পেজে ডকুমেন্ট চেকলিস্ট টুল ব্যবহার করে আপনার নির্দিষ্ট
                প্রয়োজনীয় কাগজপত্র নিশ্চিত করুন
                <InlineRef index={1} label="Student visa Subclass 500" />।
              </>
            }
          />
        </p>
      </Section>

      <Section eyebrow={<T en="Rights" bn="অধিকার" />} title={<T en="Work & after graduation" bn="কাজ ও স্নাতকের পর" />}>
        <dl className="flex flex-col text-sm">
          <div className="grid gap-1 border-b py-4 first:border-t md:grid-cols-[10rem_1fr] md:gap-8">
            <dt className="font-medium">Work rights</dt>
            <dd className="leading-relaxed text-muted-foreground">
              48 hours per fortnight while your course is in session; unlimited during scheduled breaks.
            </dd>
          </div>
          <div className="grid gap-1 border-b py-4 md:grid-cols-[10rem_1fr] md:gap-8">
            <dt className="font-medium">
              Subclass 485
              <InlineRef index={2} label="Temporary Graduate visa Subclass 485" />
            </dt>
            <dd className="leading-relaxed text-muted-foreground">
              Apply in Australia within 6 months of completion. The course must be CRICOS-registered
              <InlineRef index={6} label="CRICOS" /> and meet the Australian study requirement. Post-Higher Education
              Work stream does not need a listed occupation; Post-Vocational Education Work stream requires an MLTSSL
              occupation and skills assessment
              <InlineRef index={5} label="LIN 19/051" />.
            </dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-x-8">
          <ArrowLink href="/courses">
            <T en="Explore courses & skilled visa pathways" bn="কোর্স ও স্কিল্ড ভিসা পথ দেখুন" />
          </ArrowLink>
          <ArrowLink href="/services/costs">
            <T en="Work out your show-money" bn="দেখানোর টাকা হিসাব করুন" />
          </ArrowLink>
        </div>
      </Section>

      <SourceList sources={VISA_HUB_SOURCES} />
    </>
  )
}
