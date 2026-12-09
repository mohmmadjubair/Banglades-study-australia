import Link from 'next/link'
import { T } from '@/lib/i18n'
import { FOOTER_SITE_NAV, SERVICE_NAV } from '@/lib/nav'
import { SNAPSHOT_DATE } from '@/lib/data'

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t">
      <div className="mx-auto flex max-w-5xl flex-col gap-12 px-5 py-14 md:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="flex max-w-sm flex-col gap-3">
            <p className="text-sm font-semibold">Bangladesh → Australia</p>
            <p className="text-sm text-muted-foreground">
              <T
                en="Built for the Bangladeshi community — free, public, web-only."
                bn="বাংলাদেশি কমিউনিটির জন্য তৈরি — বিনামূল্যে, সবার জন্য, শুধু ওয়েবে।"
              />
            </p>
          </div>
          <div className="flex gap-16 text-sm">
            <FooterColumn title={<T en="Guide" bn="গাইড" />} items={SERVICE_NAV.slice(1)} />
            <FooterColumn title={<T en="Site" bn="সাইট" />} items={FOOTER_SITE_NAV} />
          </div>
        </div>
        <p className="max-w-3xl border-t pt-8 text-xs leading-relaxed text-muted-foreground">
          {`Information checked ${SNAPSHOT_DATE} from Home Affairs summaries, university scholarship pages and reputable reporting linked beside each claim. Fees, scholarships and visa settings change — always verify on the official page before applying or paying. This guide is general information, not migration advice; for personal visa advice, consult a registered migration agent (MARA).`}
        </p>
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
    <div className="flex flex-col gap-3">
      <p className="eyebrow">{title}</p>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="text-muted-foreground transition-colors hover:text-foreground">
              <T en={item.en} bn={item.bn} />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
