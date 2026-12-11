import { T } from '@/lib/i18n'
import { SourceLink } from '@/components/ui'

export function VisaNotice({ lastChecked }: { lastChecked: string }) {
  return (
    <aside
      aria-label="Visa information disclaimer"
      className="flex flex-col gap-1.5 rounded-[18px] border border-border-subtle bg-surface px-5 py-4 text-xs leading-relaxed text-muted-foreground"
    >
      <p className="font-semibold text-foreground">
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

export function CourseOccupationDisclaimer({ lastChecked }: { lastChecked: string }) {
  return (
    <aside
      aria-label="Skills assessment and visa disclaimer"
      className="flex flex-col gap-1.5 rounded-[18px] border border-border-subtle bg-surface px-5 py-4 text-xs leading-relaxed text-muted-foreground"
    >
      <p className="font-semibold text-foreground">
        <T en={`Last checked: ${lastChecked}`} bn={`সর্বশেষ যাচাই: ${lastChecked}`} />
      </p>
      <p>
        <T
          en={
            <>
              Completing a course does not guarantee a positive skills assessment or a visa. The assessing authority
              checks your qualification, and sometimes your work experience, against the occupation. Some occupations
              (e.g. nursing, medicine, teaching, law) also require professional registration in Australia. Visa
              eligibility also depends on points, English, age and other criteria. This is general information, not
              migration advice. Check{' '}
              <SourceLink href="https://immi.homeaffairs.gov.au/">immi.homeaffairs.gov.au</SourceLink> or speak with a
              registered migration agent (MARA).
            </>
          }
          bn={
            <>
              কোনো কোর্স সম্পন্ন করলেই পজিটিভ স্কিলস অ্যাসেসমেন্ট বা ভিসার নিশ্চয়তা পাওয়া যায় না। সংশ্লিষ্ট মূল্যায়ন সংস্থা
              (assessing authority) পেশার সাথে মিলিয়ে আপনার ডিগ্রি এবং অনেক ক্ষেত্রে কাজের অভিজ্ঞতাও যাচাই করে। কিছু
              পেশায় (যেমন নার্সিং, মেডিসিন, শিক্ষকতা, আইন) অস্ট্রেলিয়ায় প্রফেশনাল নিবন্ধনও (registration) বাধ্যতামূলক।
              ভিসার যোগ্যতা পয়েন্ট, ইংরেজি দক্ষতা, বয়স এবং অন্যান্য শর্তের ওপরও নির্ভর করে। এটি শুধুমাত্র সাধারণ তথ্য,
              মাইগ্রেশন পরামর্শ নয়।{' '}
              <SourceLink href="https://immi.homeaffairs.gov.au/">immi.homeaffairs.gov.au</SourceLink> যাচাই করুন অথবা
              একজন নিবন্ধিত মাইগ্রেশন এজেন্টের (MARA) সাথে কথা বলুন।
            </>
          }
        />
      </p>
    </aside>
  )
}
