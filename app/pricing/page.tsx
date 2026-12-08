import type { Metadata } from 'next'
import { T } from '@/lib/i18n'
import { Container, PageHeader, Section } from '@/components/ui'
import { PricingPlans } from '@/components/pricing-plans'
import { Faq } from '@/components/faq'

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'The study guide is free for every student. Optional Alerts and Community plans fund source-checking and send you changes the day they happen.',
}

const PRICING_FAQ = [
  {
    q: 'Will the guide stay free?',
    a: 'Yes. The finder, visa hub, calculator, timeline and update log stay free and public. Paid plans only add delivery — alerts, printables and materials for groups.',
  },
  {
    q: 'What exactly does an alert contain?',
    a: 'The change in plain English and Bangla, the old and new wording, the date it was detected and a link to the source page. Every alert is approved by a reviewer before it is sent.',
  },
  {
    q: 'Can I pay in Taka?',
    a: 'Prices are set in AUD. Cards issued in Bangladesh with international payments enabled can usually pay; the bank converts at its own rate.',
  },
  {
    q: 'Can I switch between monthly and annual, or cancel?',
    a: 'Yes, at any time. Switching takes effect at the next billing date, and cancelling stops the next charge — you keep access until the end of the paid period.',
  },
  {
    q: 'Does paying change which universities you show?',
    a: 'No. Universities and agents cannot pay for placement, and no plan changes the order or content of the guide.',
  },
]

export default function PricingPage() {
  return (
    <>
      <PageHeader
        eyebrow={<T en="Pricing" bn="মূল্য" />}
        title={<T en="Free for every student. Alerts if you want them." bn="সব শিক্ষার্থীর জন্য বিনামূল্যে। চাইলে অ্যালার্ট।" />}
        intro={
          <T
            en="Optional plans fund the daily source-checking that keeps the guide accurate."
            bn="ঐচ্ছিক প্ল্যানগুলো প্রতিদিনের সূত্র-যাচাইয়ের খরচ চালায়, যা গাইডটিকে নির্ভুল রাখে।"
          />
        }
      />
      <Container>
        <PricingPlans />
      </Container>
      <Section eyebrow="FAQ" title={<T en="Questions about plans" bn="প্ল্যান নিয়ে প্রশ্ন" />}>
        <Faq items={PRICING_FAQ} />
      </Section>
    </>
  )
}
