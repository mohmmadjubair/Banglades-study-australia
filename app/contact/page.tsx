import type { Metadata } from 'next'
import { T } from '@/lib/i18n'
import { Container, PageHeader } from '@/components/ui'
import { ContactForm } from '@/components/contact-form'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Ask a question, report an outdated figure or ask about Alerts and Community plans. Based in Adelaide, replies within 3 days.',
}

const DETAILS = [
  { label: 'Email', value: 'hello@bd-au-study.org', href: 'mailto:hello@bd-au-study.org' },
  { label: 'Corrections', value: 'fixes@bd-au-study.org', href: 'mailto:fixes@bd-au-study.org' },
  { label: 'Based in', value: 'Adelaide, South Australia' },
]

const HOURS = [
  { days: 'Mon – Fri', time: '6pm – 9pm ACDT' },
  { days: 'Saturday', time: '10am – 2pm ACDT' },
  { days: 'Sunday', time: 'Closed' },
]

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic = '' } = await searchParams
  return (
    <>
      <PageHeader
        eyebrow={<T en="Contact" bn="যোগাযোগ" />}
        title={<T en="Ask, correct, or get involved." bn="প্রশ্ন করুন, ভুল জানান, বা যুক্ত হোন।" />}
        intro={
          <T
            en="Send a question or flag an outdated figure. For personal visa advice, please consult a registered migration agent (MARA)."
            bn="প্রশ্ন পাঠান বা পুরনো তথ্য জানান। ব্যক্তিগত ভিসা পরামর্শের জন্য নিবন্ধিত মাইগ্রেশন এজেন্টের (MARA) সাথে যোগাযোগ করুন।"
          />
        }
      />
      <Container>
        <div className="grid gap-16 border-t pt-10 md:grid-cols-[1fr_16rem] md:gap-20">
          <ContactForm key={topic} initialTopic={topic} />

          <aside className="flex flex-col gap-10 text-sm">
            <div className="flex flex-col gap-3">
              <h2 className="eyebrow">Direct</h2>
              <dl className="flex flex-col gap-3">
                {DETAILS.map((item) => (
                  <div key={item.label} className="flex flex-col">
                    <dt className="text-muted-foreground">{item.label}</dt>
                    <dd>
                      {item.href ? (
                        <a href={item.href} className="underline decoration-border underline-offset-4 hover:decoration-foreground">
                          {item.value}
                        </a>
                      ) : (
                        item.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-col gap-3">
              <h2 className="eyebrow">Support hours</h2>
              <dl className="flex flex-col">
                {HOURS.map((item) => (
                  <div key={item.days} className="flex justify-between gap-4 border-b py-2.5 first:border-t">
                    <dt className="text-muted-foreground">{item.days}</dt>
                    <dd className="tabular-nums">{item.time}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Volunteer-run. Replies within 3 days; Community plan within 1 business day.
              </p>
            </div>
          </aside>
        </div>
      </Container>
    </>
  )
}
