import type { Metadata } from 'next'
import { T } from '@/lib/i18n'
import { ArrowLink, PageHeader, Section } from '@/components/ui'

export const metadata: Metadata = {
  title: 'About',
  description:
    'Why this free, bilingual study guide for Bangladeshi students exists, who maintains it, and how every update is sourced and approved before it goes live.',
}

const DIFFERENTIATORS = [
  {
    title: 'A source beside every claim',
    body: 'Each scholarship, fee and visa figure links to the official page or reputable reporting it came from, so you can verify it yourself.',
  },
  {
    title: 'Built for Bangladesh specifically',
    body: 'South Asia scholarships, the Level 3 evidence tier and Taka conversions — not a generic international-student guide.',
  },
  {
    title: 'English and Bangla',
    body: 'Switch languages at any time. Key guidance is written for families as well as students.',
  },
  {
    title: 'No hidden commissions',
    body: 'Universities are not ranked by who pays. There are no agent referral fees behind any recommendation.',
  },
  {
    title: 'A person approves every update',
    body: 'Automation watches for changes, but nothing is published until it has been checked against the source.',
  },
]

const ROLES = [
  {
    role: 'Maintainer',
    body: 'Checks official sources, reviews each detected change and approves what goes live.',
  },
  {
    role: 'Bangla review',
    body: 'Makes sure translated guidance is accurate and reads naturally for students and parents.',
  },
  {
    role: 'Community contributors',
    body: 'Students already in Australia who report outdated figures, new scholarships and real application experiences.',
  },
]

const FLOW = [
  {
    step: 'Watch',
    body: "A self-hosted n8n workflow polls Home Affairs, Study Australia and each university's scholarship page daily.",
  },
  {
    step: 'Detect',
    body: 'When a page changes — a scholarship %, visa figure or evidence level — the old and new text are saved and only real changes are flagged.',
  },
  {
    step: 'Draft',
    body: 'AI summarises the change in plain English and Bangla with the source link and date — never inventing numbers.',
  },
  {
    step: 'Approve',
    body: 'The draft goes to a reviewer, who approves or edits it. This step protects the community from a wrong automatic post.',
  },
  {
    step: 'Publish',
    body: 'Approved updates appear on the Updates page and refresh the "last checked" date on the affected university.',
  },
]

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow={<T en="About" bn="আমাদের কথা" />}
        title={
          <T
            en="Clear answers for students who can't afford a wrong guess."
            bn="যাদের ভুল অনুমানের সুযোগ নেই, তাদের জন্য পরিষ্কার উত্তর।"
          />
        }
        intro={
          <T
            en="A free public guide that turns scattered university pages, visa rules and agent rumours into one sourced reference for Bangladeshi students and their families."
            bn="ছড়িয়ে থাকা বিশ্ববিদ্যালয়ের পেজ, ভিসার নিয়ম আর এজেন্টদের গুজবকে একটি সূত্রসহ রেফারেন্সে রূপ দেওয়া একটি বিনামূল্যের গাইড।"
          />
        }
      />

      <Section
        eyebrow={<T en="Mission" bn="লক্ষ্য" />}
        title={<T en="Make the decision verifiable" bn="সিদ্ধান্তকে যাচাইযোগ্য করা" />}
      >
        <p className="max-w-2xl text-pretty text-lg leading-relaxed">
          Studying in Australia is often a family&apos;s largest financial decision. Our aim is that every number a
          student relies on — a scholarship percentage, a living-cost figure, an evidence requirement — can be traced to
          where it came from, in a language their family can read.
        </p>
      </Section>

      <Section
        eyebrow={<T en="Story" bn="গল্প" />}
        title={<T en="Why it exists" bn="কেন এই গাইড" />}
      >
        <div className="flex max-w-2xl flex-col gap-4 leading-relaxed text-muted-foreground">
          <p>
            Most Bangladeshi students are told to expect a &ldquo;full scholarship&rdquo;. In practice, most receive an
            automatic 20–30% tuition discount — and discover the difference only after paying a deposit.
          </p>
          <p>
            Then, on 8 January 2026, Bangladesh moved from Evidence Level 1 to Level 3 overnight. Students who had
            planned around lighter documentation suddenly needed complete, verified financial evidence. Information was
            spread across university sites, news reports and social media, much of it out of date.
          </p>
          <p className="text-foreground">
            This guide was started in Adelaide to put the current facts, with their sources, in one place — and keep them
            current.
          </p>
        </div>
      </Section>

      <Section
        eyebrow={<T en="Team" bn="টিম" />}
        title={<T en="How the work is shared" bn="কাজ যেভাবে ভাগ করা" />}
      >
        <dl className="flex flex-col">
          {ROLES.map((item) => (
            <div key={item.role} className="grid gap-1 border-b py-5 first:border-t md:grid-cols-[12rem_1fr] md:gap-8">
              <dt className="font-medium">{item.role}</dt>
              <dd className="text-pretty leading-relaxed text-muted-foreground">{item.body}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section
        eyebrow={<T en="Differentiators" bn="যা আলাদা" />}
        title={<T en="What makes it different" bn="কী আলাদা করে" />}
      >
        <dl className="grid gap-x-12 sm:grid-cols-2">
          {DIFFERENTIATORS.map((item) => (
            <div key={item.title} className="flex flex-col gap-2 border-t py-6">
              <dt className="font-medium">{item.title}</dt>
              <dd className="text-pretty text-sm leading-relaxed text-muted-foreground">{item.body}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section
        eyebrow={<T en="Process" bn="প্রক্রিয়া" />}
        title={<T en="How it stays up to date" bn="কীভাবে হালনাগাদ থাকে" />}
        intro="The public page is a fixed snapshot. Behind it, this is the system that watches official sources and drafts changes — with a human checkpoint before anything is published."
      >
        <ol className="flex flex-col">
          {FLOW.map((item, index) => (
            <li key={item.step} className="grid grid-cols-[2rem_1fr] gap-4 border-b py-5 first:border-t md:grid-cols-[2rem_10rem_1fr]">
              <span className="text-sm tabular-nums text-muted-foreground">{index + 1}</span>
              <span className="font-medium">{item.step}</span>
              <span className="col-start-2 text-pretty text-sm leading-relaxed text-muted-foreground md:col-start-3">
                {item.body}
              </span>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-x-8">
          <ArrowLink href="/services">
            <T en="Explore the guide" bn="গাইড দেখুন" />
          </ArrowLink>
          <ArrowLink href="/contact">
            <T en="Get involved" bn="যুক্ত হোন" />
          </ArrowLink>
        </div>
      </Section>
    </>
  )
}
