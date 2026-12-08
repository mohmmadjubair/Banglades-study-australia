import type { Metadata } from 'next'
import { T } from '@/lib/i18n'
import { TIMELINE } from '@/lib/data'
import { ArrowLink, Container, PageHeader } from '@/components/ui'

export const metadata: Metadata = {
  title: '12-month timeline',
  description:
    'A month-by-month plan for Bangladeshi students: shortlist, English test, apply, finances, lodge a Subclass 500 visa, and arrive in Australia.',
}

export default function TimelinePage() {
  return (
    <>
      <PageHeader
        eyebrow={<T en="Services · Plan" bn="সেবা · পরিকল্পনা" />}
        title={<T en="Your 12-month timeline" bn="আপনার ১২ মাসের সময়সূচি" />}
        intro={
          <T
            en="Work backwards from your intake. At Level 3, give the visa stage the most room."
            bn="আপনার ইনটেক থেকে পেছনে হিসাব করুন। লেভেল ৩-এ ভিসার ধাপে সবচেয়ে বেশি সময় রাখুন।"
          />
        }
      />
      <Container className="flex flex-col gap-10">
        <ol className="flex flex-col">
          {TIMELINE.map((step) => (
            <li
              key={step.when}
              className="grid gap-2 border-b py-7 first:border-t md:grid-cols-[10rem_12rem_1fr] md:gap-8"
            >
              <span className="eyebrow pt-0.5">{step.when}</span>
              <h2 className="font-medium">{step.title}</h2>
              <p className="text-pretty leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-x-8">
          <ArrowLink href="/services/universities">
            <T en="Start your shortlist" bn="শর্টলিস্ট শুরু করুন" />
          </ArrowLink>
          <ArrowLink href="/services/visa">
            <T en="Level 3 checklist" bn="লেভেল ৩ চেকলিস্ট" />
          </ArrowLink>
        </div>
      </Container>
    </>
  )
}
