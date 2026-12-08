import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { T } from '@/lib/i18n'
import { SNAPSHOT_DATE, STUDY_FAQ, UNIVERSITIES } from '@/lib/data'
import { PageHeader, Section } from '@/components/ui'
import { Faq } from '@/components/faq'

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Every tool in the guide: university and scholarship finder, Subclass 500 visa hub, AUD/Taka cost calculator, 12-month timeline and dated rule changes.',
}

const CATEGORIES = [
  {
    category: { en: 'Choose', bn: 'বাছাই' },
    href: '/services/universities',
    title: { en: 'University & scholarship finder', bn: 'বিশ্ববিদ্যালয় ও স্কলারশিপ ফাইন্ডার' },
    body: 'Compare what each university actually publishes for Bangladesh and South Asia — who qualifies, whether it is automatic, and indicative tuition before discount.',
    specs: [
      ['Coverage', `${UNIVERSITIES.length} universities`],
      ['Filters', 'City, field, minimum scholarship, name'],
      ['Per entry', 'Scholarship, eligibility, tuition, courses, source'],
    ],
  },
  {
    category: { en: 'Qualify', bn: 'যোগ্যতা' },
    href: '/services/visa',
    title: { en: 'Student visa hub', bn: 'স্টুডেন্ট ভিসা হাব' },
    body: 'Subclass 500 financial evidence for the first 12 months, the Genuine Student requirement, and a Level 3 document checklist for Bangladesh.',
    specs: [
      ['Visa', 'Subclass 500 · Genuine Student'],
      ['Evidence', 'Living, partner, child, schooling, travel, fees'],
      ['Checklist', '6 document groups for Level 3'],
    ],
  },
  {
    category: { en: 'Budget', bn: 'বাজেট' },
    href: '/services/costs',
    title: { en: 'Cost calculator', bn: 'খরচ ক্যালকুলেটর' },
    body: 'Tuition after scholarship, realistic yearly spend by city, the funds you must show for your visa and a total course estimate.',
    specs: [
      ['Currencies', 'AUD and BDT (৳79 = A$1, indicative)'],
      ['Inputs', 'Tuition, scholarship, city, partner, course length'],
      ['Outputs', '5 figures, including visa show-money'],
    ],
  },
  {
    category: { en: 'Plan', bn: 'পরিকল্পনা' },
    href: '/services/timeline',
    title: { en: '12-month timeline', bn: '১২ মাসের সময়সূচি' },
    body: 'A month-by-month sequence from shortlisting and English tests through offer, finances, lodgement and arrival.',
    specs: [
      ['Stages', '6, from shortlist to arrival'],
      ['Visa window', 'Allow 3–8 weeks at Level 3'],
    ],
  },
  {
    category: { en: 'Stay current', bn: 'হালনাগাদ' },
    href: '/services/updates',
    title: { en: 'Rule changes', bn: 'নিয়মের পরিবর্তন' },
    body: 'A dated log of the changes that affect Bangladeshi applicants, each with a link to the original source.',
    specs: [
      ['Last checked', SNAPSHOT_DATE],
      ['Format', 'Date, category, summary, source'],
    ],
  },
]

const ROADMAP = [
  'Intake deadline alerts',
  'Printable document checklist',
  'Suburb rent guide',
  'Part-time job rights guide',
]

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow={<T en="Services" bn="সেবাসমূহ" />}
        title={<T en="Everything you need to decide, in five tools." bn="সিদ্ধান্ত নিতে যা লাগে, পাঁচটি টুলে।" />}
        intro={
          <T
            en="Each tool answers one question in the application journey. All are free, need no account and link to their sources."
            bn="প্রতিটি টুল আবেদন প্রক্রিয়ার একটি প্রশ্নের উত্তর দেয়। সবগুলো বিনামূল্যে, অ্যাকাউন্ট লাগে না, এবং সূত্রসহ।"
          />
        }
      />

      {CATEGORIES.map((item) => (
        <Section
          key={item.href}
          eyebrow={<T en={item.category.en} bn={item.category.bn} />}
          title={<T en={item.title.en} bn={item.title.bn} />}
        >
          <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">{item.body}</p>
          <dl className="flex flex-col text-sm">
            {item.specs.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[8rem_1fr] gap-4 border-b py-3 first:border-t">
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Link href={item.href} className="group inline-flex items-center gap-1.5 text-sm font-medium">
            <T en="Open" bn="খুলুন" /> <T en={item.title.en} bn={item.title.bn} />
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </Section>
      ))}

      <Section eyebrow={<T en="Roadmap" bn="পরিকল্পনা" />} title={<T en="Coming next" bn="শিগগিরই আসছে" />}>
        <ul className="flex flex-col text-sm">
          {ROADMAP.map((item) => (
            <li key={item} className="flex items-center justify-between border-b py-3 first:border-t">
              <span>{item}</span>
              <span className="eyebrow">
                <T en="Planned" bn="পরিকল্পিত" />
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="FAQ" title={<T en="Common questions" bn="সাধারণ প্রশ্ন" />}>
        <Faq items={STUDY_FAQ} />
      </Section>
    </>
  )
}
