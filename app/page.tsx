import Image from 'next/image'
import { T } from '@/lib/i18n'
import { KEY_FIGURES, SNAPSHOT_DATE } from '@/lib/data'
import { ALL_UNIVERSITIES } from '@/lib/universities'
import { ALL_CITIES } from '@/lib/cities'
import { ALL_COURSES, PRIORITY_INFO } from '@/lib/courses'
import { ALL_OCCUPATIONS } from '@/lib/occupations'
import { ALL_ASSESSING_AUTHORITIES } from '@/lib/assessing-authorities'
import { SOURCE_HA_VISA_500 } from '@/lib/sources'
import { Hero } from '@/components/hero'
import { BandSection } from '@/components/section'
import { Card, CardLink } from '@/components/card'
import { ChevronLink } from '@/components/button'
import { SourceLink } from '@/components/ui'

export default function HomePage() {
  const regionalCampusUnis = ALL_UNIVERSITIES.filter(
    (u) => u.regionalStatus === 'Regional' || u.regionalStatus === 'Both',
  ).length

  return (
    <>
      <Hero
        eyebrow={
          <T
            en={`Free public guide · Verified ${SNAPSHOT_DATE}`}
            bn="বিনামূল্যের পাবলিক গাইড · যাচাইকৃত ডিসেম্বর ২০২৬"
          />
        }
        title={
          <T
            en="Your future in Australia starts here."
            bn="অস্ট্রেলিয়ায় আপনার ভবিষ্যৎ শুরু হোক এখান থেকেই।"
          />
        }
        subtitle={
          <T
            en="Every Australian university, regional city, scholarship, and verified visa pathway — in one calm, source-backed guide built for Bangladeshi students."
            bn="অস্ট্রেলিয়ার সব বিশ্ববিদ্যালয়, রিজিওনাল শহর, স্কলারশিপ এবং যাচাইকৃত ভিসা পথ — বাংলাদেশি শিক্ষার্থীদের জন্য একটি নির্ভরযোগ্য, সূত্রসহ গাইডে।"
          />
        }
        primaryCta={{
          href: '/universities',
          label: <T en="Explore universities" bn="বিশ্ববিদ্যালয় খুঁজুন" />,
        }}
        secondaryCta={{
          href: '/courses',
          label: <T en="Find courses" bn="কোর্স দেখুন" />,
        }}
        footnote={
          <T
            en="General information only — not a migration agent. Always confirm on immi.homeaffairs.gov.au and the university’s official site before paying or lodging."
            bn="এটি সাধারণ তথ্য, মাইগ্রেশন এজেন্ট নয়। টাকা দেওয়া বা আবেদন করার আগে immi.homeaffairs.gov.au ও বিশ্ববিদ্যালয়ের অফিশিয়াল সাইটে নিশ্চিত হোন।"
          />
        }
        imageSrc="/images/hero.webp"
        imageAlt="Illustration of a Bangladeshi student walking toward an Australian university campus with the Sydney Opera House and a Melbourne tram"
      />

      {/* Band 2: Key Figures & Level 3 Notice */}
      <BandSection
        tone="tinted"
        eyebrow={<T en="At a glance" bn="এক নজরে" />}
        title={<T en="The numbers that shape your plan." bn="যে সংখ্যাগুলো আপনার পরিকল্পনা ঠিক করে।" />}
        subtitle={
          <T
            en="Four baseline rules every Bangladeshi student should know before shortlisting a university or booking IELTS."
            bn="বিশ্ববিদ্যালয় বাছাই বা IELTS বুক করার আগে প্রতিটি বাংলাদেশি শিক্ষার্থীর জানা দরকার এমন চারটি মূল নিয়ম।"
          />
        }
      >
        <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {KEY_FIGURES.map((figure) => (
            <Card key={figure.value} className="flex flex-col justify-between gap-4">
              <dd className="text-3xl font-semibold tabular-nums tracking-[-0.025em] text-foreground md:text-4xl">
                {figure.value}
              </dd>
              <dt className="text-sm leading-relaxed text-muted-foreground">
                <T en={figure.en} bn={figure.bn} />
              </dt>
            </Card>
          ))}
        </dl>

        <Card className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-10">
          <div className="flex max-w-2xl flex-col gap-2">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <span className="size-2 rounded-full bg-highlight" aria-hidden="true" />
              <T en="Evidence Level 3 · Updated 8 Jan 2026" bn="এভিডেন্স লেভেল ৩ · ৮ জানুয়ারি ২০২৬" />
            </p>
            <h3 className="text-xl font-semibold tracking-tight text-foreground">
              <T
                en="Bangladesh moved from Level 1 to Level 3."
                bn="বাংলাদেশ লেভেল ১ থেকে লেভেল ৩-এ এসেছে।"
              />
            </h3>
            <p className="text-[15px] leading-relaxed text-muted-foreground">
              <T
                en="Expect complete financial and English evidence, manual bank checks, and 3–8 weeks visa processing. Always run the official Home Affairs Document Checklist Tool before lodging."
                bn="পূর্ণ আর্থিক ও ইংরেজি প্রমাণ, ব্যাংক যাচাই এবং ৩–৮ সপ্তাহ ভিসা প্রসেসিং সময়ের জন্য প্রস্তুত থাকুন। জমা দেওয়ার আগে Home Affairs ডকুমেন্ট চেকলিস্ট টুল যাচাই করুন।"
              />{' '}
              <SourceLink href={SOURCE_HA_VISA_500.url}>Home Affairs Subclass 500</SourceLink>
            </p>
          </div>
          <div className="shrink-0">
            <ChevronLink href="/services/visa">
              <T en="What to prepare" bn="কী প্রস্তুত করবেন" />
            </ChevronLink>
          </div>
        </Card>
      </BandSection>

      {/* Band 3: Universities */}
      <BandSection
        tone="white"
        eyebrow={<T en="Universities" bn="বিশ্ববিদ্যালয়" />}
        title={
          <T
            en={`All ${ALL_UNIVERSITIES.length} Australian universities.`}
            bn={`অস্ট্রেলিয়ার সব ${ALL_UNIVERSITIES.length}টি বিশ্ববিদ্যালয়।`}
          />
        }
        subtitle={
          <T
            en="Every active TEQSA-registered university with verified CRICOS provider codes, campus cities, and regional status."
            bn="TEQSA-নিবন্ধিত প্রতিটি সক্রিয় বিশ্ববিদ্যালয় — যাচাইকৃত CRICOS কোড, ক্যাম্পাস শহর ও রিজিওনাল স্ট্যাটাসসহ।"
          />
        }
      >
        <div className="mb-10 flex justify-center">
          <ChevronLink href="/universities">
            <T en="Learn more" bn="সব বিশ্ববিদ্যালয় দেখুন" />
          </ChevronLink>
        </div>

        <div className="overflow-hidden rounded-[24px] border border-border-subtle shadow-[var(--shadow-card)]">
          <Image
            src="/images/universities-campus.jpg"
            alt="Sunlit Australian university courtyard with sandstone heritage architecture, glass buildings, and eucalyptus trees"
            width={1408}
            height={768}
            sizes="(min-width: 1100px) 1036px, 100vw"
            className="h-auto w-full object-cover"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <Card>
            <p className="text-3xl font-semibold tabular-nums tracking-tight">{ALL_UNIVERSITIES.length}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              <T
                en="Active CRICOS-registered universities verified from TEQSA."
                bn="TEQSA থেকে যাচাইকৃত সক্রিয় CRICOS-নিবন্ধিত বিশ্ববিদ্যালয়।"
              />
            </p>
          </Card>
          <Card>
            <p className="text-3xl font-semibold tabular-nums tracking-tight">{regionalCampusUnis}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              <T
                en="Universities offering at least one regional campus location."
                bn="কমপক্ষে একটি রিজিওনাল ক্যাম্পাস আছে এমন বিশ্ববিদ্যালয়।"
              />
            </p>
          </Card>
          <Card>
            <p className="text-3xl font-semibold tabular-nums tracking-tight">100%</p>
            <p className="mt-2 text-sm text-muted-foreground">
              <T
                en="Direct links to official .edu.au portals and CRICOS records."
                bn="প্রতিটিতে অফিশিয়াল .edu.au পোর্টাল ও CRICOS রেজিস্টারের সরাসরি লিংক।"
              />
            </p>
          </Card>
        </div>
      </BandSection>

      {/* Band 4: Cities */}
      <BandSection
        tone="tinted"
        eyebrow={<T en="Cities & Regional Areas" bn="শহর ও রিজিওনাল এলাকা" />}
        title={
          <T
            en={`${ALL_CITIES.length} student cities. Every regional category.`}
            bn={`${ALL_CITIES.length}টি বিশ্ববিদ্যালয় শহর। প্রতিটি রিজিওনাল ক্যাটাগরি।`}
          />
        }
        subtitle={
          <T
            en="Compare metropolitan hubs and designated regional areas across all eight Australian states and territories."
            bn="অস্ট্রেলিয়ার সব ৮টি রাজ্য ও টেরিটরির মেট্রোপলিটন ও রিজিওনাল শহরগুলোর তুলনা করুন।"
          />
        }
      >
        <div className="mb-10 flex justify-center">
          <ChevronLink href="/cities">
            <T en="Learn more" bn="সব শহর দেখুন" />
          </ChevronLink>
        </div>

        <div className="overflow-hidden rounded-[24px] border border-border-subtle shadow-[var(--shadow-card)]">
          <Image
            src="/images/australia-cities.jpg"
            alt="Sunlit Australian coastal harbour city skyline with waterfront green parkland"
            width={1408}
            height={768}
            sizes="(min-width: 1100px) 1036px, 100vw"
            className="h-auto w-full object-cover"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          <CardLink href="/cities/sydney">
            <span className="eyebrow">Category 1</span>
            <h3 className="mt-2 text-xl font-semibold tracking-tight">
              <T en="Major Cities" bn="মেজর সিটি" />
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              <T
                en="Sydney, Melbourne, and Brisbane — largest job markets and Bangladeshi communities."
                bn="সিডনি, মেলবোর্ন ও ব্রিসবেন — বৃহত্তম চাকরির বাজার ও বাংলাদেশি কমিউনিটি।"
              />
            </p>
          </CardLink>

          <CardLink href="/cities/adelaide">
            <span className="eyebrow text-accent">Category 2</span>
            <h3 className="mt-2 text-xl font-semibold tracking-tight">
              <T en="Cities & Major Regional" bn="প্রধান রিজিওনাল শহর" />
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              <T
                en="Adelaide, Perth, Canberra, Hobart, Gold Coast, Geelong, Newcastle & Wollongong."
                bn="অ্যাডিলেড, পার্থ, ক্যানবেরা, হোবার্ট, গোল্ড কোস্ট, জিলং, নিউক্যাসল ও উলংগং।"
              />
            </p>
          </CardLink>

          <CardLink href="/cities/darwin">
            <span className="eyebrow text-accent">Category 3</span>
            <h3 className="mt-2 text-xl font-semibold tracking-tight">
              <T en="Regional Centres" bn="রিজিওনাল সেন্টার" />
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              <T
                en="Darwin, Ballarat, Bendigo, Townsville, Cairns, Toowoomba, Launceston & more."
                bn="ডারউইন, ব্যালারাট, বেন্ডিগো, টাউন্সভিল, কেয়ার্নস, টুউম্বা ও লনসেস্টন।"
              />
            </p>
          </CardLink>
        </div>
      </BandSection>

      {/* Band 5: Courses & Visa Pathways */}
      <BandSection
        tone="white"
        eyebrow={<T en="Occupations & CRICOS Courses" bn="পেশা ও CRICOS কোর্স" />}
        title={<T en="Study with a clear pathway." bn="স্পষ্ট লক্ষ্য নিয়ে পড়াশোনা করুন।" />}
        subtitle={
          <T
            en={`All ${ALL_OCCUPATIONS.length} Australian skilled occupations across ${ALL_ASSESSING_AUTHORITIES.length} assessing authorities, linked to ${ALL_COURSES.length.toLocaleString()} active CRICOS university courses.`}
            bn={`${ALL_ASSESSING_AUTHORITIES.length}টি অ্যাসেসিং অথরিটির অধীনে অস্ট্রেলিয়ার সব ${ALL_OCCUPATIONS.length}টি দক্ষ পেশা এবং ${ALL_COURSES.length}টি সক্রিয় CRICOS বিশ্ববিদ্যালয় কোর্স।`}
          />
        }
      >
        <div className="mb-10 flex flex-wrap justify-center gap-6">
          <ChevronLink href="/occupations">
            <T en={`Browse all ${ALL_OCCUPATIONS.length} occupations`} bn={`সব ${ALL_OCCUPATIONS.length}টি পেশা দেখুন`} />
          </ChevronLink>
          <ChevronLink href="/courses">
            <T en={`Search ${ALL_COURSES.length.toLocaleString()} CRICOS courses`} bn={`${ALL_COURSES.length}টি CRICOS কোর্স খুঁজুন`} />
          </ChevronLink>
        </div>

        <div className="overflow-hidden rounded-[24px] border border-border-subtle shadow-[var(--shadow-card)]">
          <Image
            src="/images/study-pathways.jpg"
            alt="Minimalist sunlit Australian university library study desk overlooking green eucalyptus trees"
            width={1408}
            height={768}
            sizes="(min-width: 1100px) 1036px, 100vw"
            className="h-auto w-full object-cover"
          />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          {(['High', 'Medium', 'Low'] as const).map((tier) => {
            const info = PRIORITY_INFO[tier]
            return (
              <Card key={tier} className="flex flex-col gap-3">
                <span className={`inline-flex w-fit rounded-full border px-3 py-1 text-xs font-medium ${info.badgeClass}`}>
                  <T en={info.labelEn} bn={info.labelBn} />
                </span>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <T en={info.reasonEn} bn={info.reasonBn} />
                </p>
              </Card>
            )
          })}
        </div>
      </BandSection>

      {/* Band 6: Scholarships, Costs & Trust */}
      <BandSection
        tone="tinted"
        eyebrow={<T en="Scholarships & Planning" bn="স্কলারশিপ ও পরিকল্পনা" />}
        title={<T en="Real scholarships. Real numbers." bn="আসল স্কলারশিপ। আসল হিসাব।" />}
        subtitle={
          <T
            en="Compare published South Asian tuition discounts, estimate total funds in AUD and Taka, and map out your 12-month timeline."
            bn="দক্ষিণ এশীয় টিউশন স্কলারশিপ তুলনা করুন, AUD ও টাকায় মোট খরচ হিসাব করুন এবং ১২ মাসের পরিকল্পনা সাজান।"
          />
        }
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-3">
              <p className="eyebrow">
                <T en="Scholarships" bn="স্কলারশিপ" />
              </p>
              <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">
                <T en="20–25% automatic discounts for Bangladesh." bn="বাংলাদেশের জন্য ২০–২৫% স্বয়ংক্রিয় ছাড়।" />
              </h3>
              <p className="text-[15px] leading-relaxed text-muted-foreground">
                <T
                  en="See what 12 popular Australian universities actually publish for Bangladeshi and South Asian applicants — without agent hype."
                  bn="এজেন্টের অতিরঞ্জন ছাড়াই ১২টি জনপ্রিয় অস্ট্রেলিয়ান বিশ্ববিদ্যালয়ের প্রকাশিত স্কলারশিপ দেখুন।"
                />
              </p>
            </div>
            <div>
              <ChevronLink href="/services/universities">
                <T en="Learn more" bn="স্কলারশিপ দেখুন" />
              </ChevronLink>
            </div>
          </Card>

          <Card className="flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-3">
              <p className="eyebrow">
                <T en="Budget & Timeline" bn="বাজেট ও সময়সূচি" />
              </p>
              <h3 className="text-2xl font-semibold tracking-tight md:text-3xl">
                <T en="Know every dollar and Taka upfront." bn="প্রতিটি ডলার ও টাকার হিসাব আগে থেকেই জানুন।" />
              </h3>
              <p className="text-[15px] leading-relaxed text-muted-foreground">
                <T
                  en="Calculate tuition after scholarship, living costs by city, and Subclass 500 show-money, then follow our month-by-month checklist."
                  bn="স্কলারশিপের পর টিউশন, শহরভিত্তিক জীবনযাত্রার খরচ ও ভিসার দেখানো টাকা হিসাব করুন এবং ১২ মাসের চেকলিস্ট অনুসরণ করুন।"
                />
              </p>
            </div>
            <div className="flex flex-wrap gap-6">
              <ChevronLink href="/services/costs">
                <T en="Calculate costs" bn="খরচ হিসাব করুন" />
              </ChevronLink>
              <ChevronLink href="/services/timeline">
                <T en="12-month timeline" bn="১২ মাসের সময়সূচি" />
              </ChevronLink>
            </div>
          </Card>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-center">
          <ChevronLink href="/references">
            <T en="All official references" bn="সব অফিশিয়াল রেফারেন্স" />
          </ChevronLink>
          <ChevronLink href="/about">
            <T en="How this guide works" bn="গাইডটি কীভাবে কাজ করে" />
          </ChevronLink>
          <ChevronLink href="/contact">
            <T en="Report a correction" bn="ভুল জানান" />
          </ChevronLink>
        </div>
      </BandSection>
    </>
  )
}
