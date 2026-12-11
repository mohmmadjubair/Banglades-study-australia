import Link from 'next/link'
import { T } from '@/lib/i18n'
import { FOOTER_SITE_NAV, SERVICE_NAV } from '@/lib/nav'
import { DATE_ACCESSED } from '@/lib/sources'
import { LangToggle } from '@/components/lang-toggle'

const EXPLORE_NAV = [
  { href: '/universities', en: 'All 42 Universities', bn: 'সব ৪২টি বিশ্ববিদ্যালয়' },
  { href: '/cities', en: '48 University Cities', bn: '৪৮টি বিশ্ববিদ্যালয় শহর' },
  { href: '/occupations', en: 'All 714 Skilled Occupations', bn: 'সব ৭১৪টি দক্ষ পেশা' },
  { href: '/courses', en: 'CRICOS University Courses', bn: 'CRICOS বিশ্ববিদ্যালয় কোর্স' },
  { href: '/fields', en: '14 Study Fields', bn: '১৪টি অধ্যয়নের ক্ষেত্র' },
  { href: '/services/universities', en: 'South Asian Scholarships', bn: 'দক্ষিণ এশীয় স্কলারশিপ' },
]

const OFFICIAL_NAV = [
  { href: '/references', en: 'All Official References', bn: 'সব অফিশিয়াল রেফারেন্স' },
  { href: '/services/visa', en: 'Subclass 500 Visa Hub', bn: 'সাবক্লাস ৫০০ ভিসা হাব' },
  { href: '/services/updates', en: 'Dated Rule Changes', bn: 'নিয়মের পরিবর্তন' },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-surface text-muted-foreground">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-10 px-5 py-14 sm:px-8 md:py-16">
        <p className="border-b border-border-subtle pb-8 text-xs leading-relaxed text-muted-foreground">
          <T
            en={`Official registry and migration data checked ${DATE_ACCESSED} from TEQSA, CRICOS, Study Australia, the Department of Home Affairs, the Federal Register of Legislation, and university .edu.au pages. Fees, scholarships, and visa settings change often — always verify on the official page before applying or paying. This guide is general information only, not migration advice; consult a registered migration agent (MARA) for personal visa advice.`}
            bn={`TEQSA, CRICOS, Study Australia, Department of Home Affairs, Federal Register of Legislation এবং বিশ্ববিদ্যালয়ের অফিশিয়াল .edu.au পেজ থেকে ${DATE_ACCESSED} তারিখে যাচাইকৃত। ফি, স্কলারশিপ ও ভিসার নিয়ম প্রায়ই বদলায় — আবেদন বা টাকা দেওয়ার আগে অফিশিয়াল পেজে যাচাই করুন। এটি শুধুমাত্র সাধারণ তথ্য, মাইগ্রেশন পরামর্শ নয়; ব্যক্তিগত পরামর্শের জন্য নিবন্ধিত মাইগ্রেশন এজেন্টের (MARA) সাথে কথা বলুন।`}
          />
        </p>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <FooterColumn title={<T en="Explore" bn="অন্বেষণ" />} items={EXPLORE_NAV} />
          <FooterColumn title={<T en="Guide Tools" bn="গাইড টুলস" />} items={SERVICE_NAV.slice(1)} />
          <FooterColumn title={<T en="Verification" bn="যাচাইকরণ" />} items={OFFICIAL_NAV} />
          <FooterColumn title={<T en="About" bn="আমাদের কথা" />} items={FOOTER_SITE_NAV} />
        </div>

        <div className="flex flex-col gap-4 border-t border-border-subtle pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1">
            <p className="font-medium text-foreground">Bangladesh → Australia</p>
            <p>
              <T
                en="Free public study guide for Bangladeshi students — no commissions, no paywall."
                bn="বাংলাদেশি শিক্ষার্থীদের জন্য বিনামূল্যের পাবলিক স্টাডি গাইড — কোনো কমিশন বা পেওয়াল নেই।"
              />
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-muted-foreground">
              <T en="Language" bn="ভাষা" />
            </span>
            <LangToggle />
          </div>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({
  title,
  items,
}: {
  title: React.ReactNode
  items: { href: string; en: string; bn: string }[]
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-xs font-semibold text-foreground">{title}</p>
      <ul className="flex flex-col gap-2 text-xs">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="text-muted-foreground transition-colors hover:text-foreground hover:underline hover:underline-offset-4"
            >
              <T en={item.en} bn={item.bn} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
