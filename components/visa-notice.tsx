import { T } from '@/lib/i18n'
import { SourceLink } from '@/components/ui'

export function VisaNotice({ lastChecked }: { lastChecked: string }) {
  return (
    <aside
      aria-label="Visa information disclaimer"
      className="flex flex-col gap-2 rounded-lg border bg-surface px-5 py-4 text-xs leading-relaxed text-muted-foreground"
    >
      <p className="font-medium text-foreground">
        <T en={`Last checked: ${lastChecked}`} bn={`সর্বশেষ যাচাই: ${lastChecked}`} />
      </p>
      <p>
        <T
          en={
            <>
              This is general information only, not migration advice. Visa rules change often. Always check{' '}
              <SourceLink href="https://immi.homeaffairs.gov.au/">immi.homeaffairs.gov.au</SourceLink> or speak to a
              registered migration agent (MARA) before making decisions.
            </>
          }
          bn={
            <>
              এটি শুধুমাত্র সাধারণ তথ্য, মাইগ্রেশন পরামর্শ নয়। ভিসার নিয়ম প্রায়ই পরিবর্তিত হয়। সিদ্ধান্ত নেওয়ার আগে সবসময়{' '}
              <SourceLink href="https://immi.homeaffairs.gov.au/">immi.homeaffairs.gov.au</SourceLink> যাচাই করুন অথবা
              একজন নিবন্ধিত মাইগ্রেশন এজেন্টের (MARA) সাথে কথা বলুন।
            </>
          }
        />
      </p>
    </aside>
  )
}
