import Image from 'next/image'
import { T } from '@/lib/i18n'
import { KEY_FIGURES, LEVEL3_SOURCES, SNAPSHOT_DATE } from '@/lib/data'
import { ArrowLink, Container, PillLink, RowLink, Section, SourceLink } from '@/components/ui'

const TOOLS = [
  {
    href: '/services/universities',
    en: 'University finder',
    bn: 'বিশ্ববিদ্যালয় ফাইন্ডার',
    descEn: '12 universities with the scholarship each one actually publishes for Bangladesh and South Asia.',
    descBn: '১২টি বিশ্ববিদ্যালয় — বাংলাদেশ ও দক্ষিণ এশিয়ার জন্য প্রকাশিত আসল স্কলারশিপসহ।',
  },
  {
    href: '/services/visa',
    en: 'Visa hub',
    bn: 'ভিসা হাব',
    descEn: 'Subclass 500 money you must evidence, and the Level 3 document checklist.',
    descBn: 'সাবক্লাস ৫০০ — কত টাকা দেখাতে হবে এবং লেভেল ৩ ডকুমেন্ট চেকলিস্ট।',
  },
  {
    href: '/services/costs',
    en: 'Cost calculator',
    bn: 'খরচ ক্যালকুলেটর',
    descEn: 'Tuition after scholarship, yearly spend and visa show-money in AUD and Taka.',
    descBn: 'স্কলারশিপের পর টিউশন, বছরের খরচ ও ভিসার জন্য দেখানো টাকা — AUD ও টাকায়।',
  },
  {
    href: '/services/timeline',
    en: '12-month timeline',
    bn: '১২ মাসের সময়সূচি',
    descEn: 'From shortlisting and IELTS to lodging your visa and settling in.',
    descBn: 'শর্টলিস্ট ও IELTS থেকে ভিসা জমা ও পৌঁছানো পর্যন্ত।',
  },
  {
    href: '/services/updates',
    en: 'Rule changes',
    bn: 'নিয়মের পরিবর্তন',
    descEn: 'What changed, when, and the source for each change.',
    descBn: 'কী বদলেছে, কবে, এবং প্রতিটির সূত্র।',
  },
]

export default function HomePage() {
  return (
    <>
      <Container className="pt-16 pb-16 md:pt-24 md:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col gap-8">
          <p className="eyebrow">
            <T
              en={`Free guide · Web only · Snapshot checked ${SNAPSHOT_DATE}`}
              bn="বিনামূল্যে গাইড · শুধু ওয়েব · ৮ ডিসেম্বর ২০২৬ যাচাই করা"
            />
          </p>
          <h1 className="text-balance text-5xl font-semibold leading-[1.05] tracking-tight md:text-7xl">
            <T
              en={
                <>
                  From Bangladesh to Australia, <span className="text-muted-foreground">without the guesswork.</span>
                </>
              }
              bn={
                <>
                  বাংলাদেশ থেকে অস্ট্রেলিয়া, <span className="text-muted-foreground">অনুমান ছাড়াই।</span>
                </>
              }
            />
          </h1>
          <p className="max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            <T
              en="Choose a university, see the real scholarship Bangladeshi students actually get, work out the money you must show for your visa, and follow the rules as they change — with a source link on every key claim so you can verify it yourself."
              bn="বিশ্ববিদ্যালয় বেছে নিন, বাংলাদেশি শিক্ষার্থীরা আসলে যে স্কলারশিপ পায় তা দেখুন, ভিসার জন্য কত টাকা দেখাতে হবে হিসাব করুন, এবং নিয়ম বদলালে আপডেট পান — সবই অফিসিয়াল সূত্রের লিংকসহ।"
            />
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <PillLink href="/services/universities">
              <T en="Find a university" bn="বিশ্ববিদ্যালয় খুঁজুন" />
            </PillLink>
            <ArrowLink href="/services/costs">
              <T en="Calculate my costs" bn="আমার খরচ হিসাব করুন" />
            </ArrowLink>
          </div>
          <p className="eyebrow max-w-xl">
            <T
              en="Not a migration agent. Always confirm on Home Affairs and the university's own page before you pay or lodge."
              bn="আমরা মাইগ্রেশন এজেন্ট নই। টাকা দেওয়া বা আবেদন করার আগে Home Affairs ও বিশ্ববিদ্যালয়ের নিজস্ব পেজে নিশ্চিত হোন।"
            />
          </p>
        </div>
        <Image
          src="/images/hero.webp"
          alt="Illustration of a Bangladeshi student walking toward an Australian university campus, with the Sydney Opera House and a Melbourne tram"
          width={1920}
          height={1280}
          priority
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="h-auto w-full rounded-lg border"
        />
        </div>
      </Container>

      <Container>
        <dl className="grid grid-cols-1 border-t sm:grid-cols-2 lg:grid-cols-4">
          {KEY_FIGURES.map((figure) => (
            <div key={figure.value} className="flex flex-col gap-2 border-b py-6 sm:pr-6 lg:border-b-0">
              <dt className="order-2 text-pretty text-sm leading-relaxed text-muted-foreground">
                <T en={figure.en} bn={figure.bn} />
              </dt>
              <dd className="order-1 text-2xl font-semibold tabular-nums tracking-tight">{figure.value}</dd>
            </div>
          ))}
        </dl>
      </Container>

      <Section
        eyebrow={<T en="Notice · 8 Jan 2026" bn="নোটিশ · ৮ জানুয়ারি ২০২৬" />}
        title={<T en="Bangladesh moved from Level 1 to Level 3" bn="বাংলাদেশ লেভেল ১ থেকে লেভেল ৩-এ" />}
      >
        <div className="flex max-w-2xl flex-col gap-4 leading-relaxed">
          <p>
            Home Affairs moved Bangladesh (with India, Nepal &amp; Bhutan) directly to Evidence Level 3 — the highest
            scrutiny tier — in an out-of-cycle update. That does not mean visas are refused: Bangladesh had a ~92–95%
            grant rate in late 2025.
          </p>
          <p className="text-muted-foreground">
            Expect to provide complete, manually verified bank evidence, English test results and genuine-study
            documents even with a strong university, and allow 3–8 weeks processing. Run the Home Affairs Document
            Checklist Tool for your exact university and course before lodging.
          </p>
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {LEVEL3_SOURCES.map((source) => (
              <SourceLink key={source.href} href={source.href}>
                {source.label}
              </SourceLink>
            ))}
          </p>
          <div>
            <ArrowLink href="/services/visa">
              <T en="What to prepare for Level 3" bn="লেভেল ৩-এর জন্য কী প্রস্তুত করবেন" />
            </ArrowLink>
          </div>
        </div>
      </Section>

      <Section
        eyebrow={<T en="The guide" bn="গাইড" />}
        title={<T en="Five tools, one decision" bn="পাঁচটি টুল, একটি সিদ্ধান্ত" />}
      >
        <ul>
          {TOOLS.map((tool) => (
            <RowLink
              key={tool.href}
              href={tool.href}
              title={<T en={tool.en} bn={tool.bn} />}
              description={<T en={tool.descEn} bn={tool.descBn} />}
            />
          ))}
        </ul>
      </Section>

      <Section
        eyebrow={<T en="Why trust it" bn="কেন বিশ্বাস করবেন" />}
        title={<T en="Free, sourced, community-checked" bn="বিনামূল্যে, সূত্রসহ, কমিউনিটি-যাচাইকৃত" />}
      >
        <div className="flex flex-col gap-6">
          <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            <T
              en="No paywall, no agent commissions hidden in recommendations, and an official link beside every figure. Every update is reviewed by a person before it goes live."
              bn="কোনো পেওয়াল নেই, সুপারিশে লুকানো এজেন্ট কমিশন নেই, প্রতিটি তথ্যের পাশে অফিসিয়াল লিংক। প্রতিটি আপডেট প্রকাশের আগে একজন মানুষ যাচাই করেন।"
            />
          </p>
          <div className="flex flex-wrap gap-x-8">
            <ArrowLink href="/about">
              <T en="How the guide works" bn="গাইডটি কীভাবে কাজ করে" />
            </ArrowLink>
            <ArrowLink href="/pricing">
              <T en="Plans & alerts" bn="প্ল্যান ও অ্যালার্ট" />
            </ArrowLink>
            <ArrowLink href="/contact">
              <T en="Report a correction" bn="ভুল জানান" />
            </ArrowLink>
          </div>
        </div>
      </Section>
    </>
  )
}
