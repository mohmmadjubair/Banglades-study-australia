import type { Metadata } from 'next'
import { T } from '@/lib/i18n'
import { ALL_COURSES, COURSE_DIRECTORY_SOURCES } from '@/lib/courses'
import { getLatestDateAccessed } from '@/lib/sources'
import { Container, PageHeader, Section } from '@/components/ui'
import { InlineRef, SourceList } from '@/components/source-list'
import { VisaNotice } from '@/components/visa-notice'
import { CourseDirectory } from '@/components/course-directory'

export const metadata: Metadata = {
  title: 'Courses & Skilled Migration Pathways',
  description:
    'Australian study fields mapped to ANZSCO occupations, MLTSSL/STSOL/ROL/CSOL skilled lists, eligible visa subclasses (189, 190, 491, 485, 482, 186, 494), legislative instruments, and assessing authorities.',
}

const VISA_MAPPING_ROWS = [
  {
    subclass: 'Subclass 189',
    lists: 'MLTSSL only',
    instrument: 'LIN 19/051',
    refIndex: 3,
    noteEn: 'Skilled Independent (permanent, points-tested — no state or employer sponsorship)',
    noteBn: 'স্কিল্ড ইনডিপেনডেন্ট (স্থায়ী, পয়েন্ট-ভিত্তিক — কোনো স্টেট বা এমপ্লয়ার স্পনসর লাগে না)',
  },
  {
    subclass: 'Subclass 190',
    lists: 'MLTSSL or STSOL',
    instrument: 'LIN 19/051',
    refIndex: 3,
    noteEn: 'Skilled Nominated (permanent — requires state or territory nomination)',
    noteBn: 'স্কিল্ড নমিনেটেড (স্থায়ী — রাজ্য বা টেরিটরির নমিনেশন প্রয়োজন)',
  },
  {
    subclass: 'Subclass 491',
    lists: 'MLTSSL, STSOL or ROL',
    instrument: 'LIN 19/051',
    refIndex: 3,
    noteEn: 'Skilled Work Regional — MLTSSL/STSOL/ROL with state nomination; MLTSSL only if family sponsored',
    noteBn: 'স্কিল্ড ওয়ার্ক রিজিওনাল — স্টেট নমিনেশনে MLTSSL/STSOL/ROL; পরিবার-স্পনসর্ড হলে শুধু MLTSSL',
  },
  {
    subclass: 'Subclass 485',
    lists: 'No list (Higher Ed) / MLTSSL (Vocational)',
    instrument: 'LIN 19/051',
    refIndex: 3,
    noteEn: 'Post-Higher Education Work stream needs no listed occupation; Post-Vocational Education Work stream requires MLTSSL + skills assessment',
    noteBn: 'পোস্ট-হায়ার এডুকেশন স্ট্রিমে তালিকা লাগে না; পোস্ট-ভোকেশনাল স্ট্রিমে MLTSSL ও স্কিলস অ্যাসেসমেন্ট প্রয়োজন',
  },
  {
    subclass: 'Subclass 482 (Core Skills)',
    lists: 'CSOL',
    instrument: 'LIN 24/089',
    refIndex: 4,
    noteEn: 'Skills in Demand Core Skills stream — employer-sponsored temporary visa',
    noteBn: 'স্কিলস ইন ডিমান্ড কোর স্কিলস স্ট্রিম — এমপ্লয়ার-স্পনসর্ড অস্থায়ী ভিসা',
  },
  {
    subclass: 'Subclass 186 (Direct Entry)',
    lists: 'CSOL',
    instrument: 'LIN 24/093',
    refIndex: 5,
    noteEn: 'Employer Nomination Scheme Direct Entry — employer-sponsored permanent visa',
    noteBn: 'এমপ্লয়ার নমিনেশন স্কিম ডাইরেক্ট এন্ট্রি — এমপ্লয়ার-স্পনসর্ড স্থায়ী ভিসা',
  },
  {
    subclass: 'Subclass 494',
    lists: 'MLTSSL or ROL',
    instrument: 'LIN 19/219',
    refIndex: 6,
    noteEn: 'Skilled Employer Sponsored Regional (Provisional) — regional employer sponsorship',
    noteBn: 'স্কিল্ড এমপ্লয়ার স্পনসর্ড রিজিওনাল — রিজিওনাল এমপ্লয়ার স্পনসরশিপ',
  },
]

export default function CoursesPage() {
  const lastChecked = getLatestDateAccessed(COURSE_DIRECTORY_SOURCES)

  return (
    <>
      <PageHeader
        eyebrow={<T en="Courses · Skilled migration" bn="কোর্স · স্কিল্ড মাইগ্রেশন" />}
        title={<T en="Courses & possible visa pathways" bn="কোর্স ও সম্ভাব্য ভিসা পথ" />}
        intro={
          <T
            en={
              <>
                {ALL_COURSES.length} key study fields linked to their ANZSCO occupations
                <InlineRef index={2} label="ABS ANZSCO" />, Home Affairs skilled occupation lists
                <InlineRef index={1} label="Home Affairs Skilled Occupation List" />, legislative instruments
                <InlineRef index={3} />, and skills assessing authorities.
              </>
            }
            bn={
              <>
                {ALL_COURSES.length}টি প্রধান অধ্যয়নের ক্ষেত্র — ANZSCO কোড
                <InlineRef index={2} label="ABS ANZSCO" />, Home Affairs স্কিল্ড তালিকা
                <InlineRef index={1} label="Home Affairs Skilled Occupation List" />, আইনি নির্দেশিকা
                <InlineRef index={3} /> ও স্কিলস অ্যাসেসিং অথরিটিসহ।
              </>
            }
          />
        }
      />

      <Container className="pb-10">
        <VisaNotice lastChecked={lastChecked} />
      </Container>

      <Container>
        <CourseDirectory />
      </Container>

      <Section
        eyebrow={<T en="Legislation" bn="আইনি ভিত্তি" />}
        title={<T en="How occupation lists map to visas" bn="কোন তালিকা কোন ভিসার জন্য প্রযোজ্য" />}
        intro={
          <T
            en="Each skilled list is legally defined by a legislative instrument on the Federal Register of Legislation."
            bn="প্রতিটি স্কিল্ড অকুপেশন লিস্ট ফেডারেল রেজিস্টার অব লেজিসলেশনের নির্দিষ্ট আইনি নির্দেশিকা দ্বারা নির্ধারিত।"
          />
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th scope="col" className="eyebrow py-3 pr-4 font-normal">
                  <T en="Visa" bn="ভিসা" />
                </th>
                <th scope="col" className="eyebrow py-3 pr-4 font-normal">
                  <T en="Required list" bn="প্রয়োজনীয় তালিকা" />
                </th>
                <th scope="col" className="eyebrow py-3 pr-4 font-normal">
                  <T en="Instrument" bn="আইনি দলিল" />
                </th>
                <th scope="col" className="eyebrow py-3 font-normal">
                  <T en="Notes" bn="নোট" />
                </th>
              </tr>
            </thead>
            <tbody>
              {VISA_MAPPING_ROWS.map((row) => (
                <tr key={row.subclass} className="border-b align-top">
                  <td className="py-3.5 pr-4 font-medium whitespace-nowrap">{row.subclass}</td>
                  <td className="py-3.5 pr-4 font-mono text-xs">{row.lists}</td>
                  <td className="py-3.5 pr-4 font-mono text-xs whitespace-nowrap">
                    {row.instrument}
                    <InlineRef index={row.refIndex} label={row.instrument} />
                  </td>
                  <td className="py-3.5 text-muted-foreground">
                    <T en={row.noteEn} bn={row.noteBn} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <SourceList sources={COURSE_DIRECTORY_SOURCES} />
    </>
  )
}
