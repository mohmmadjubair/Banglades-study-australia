import type { Metadata } from 'next'
import { T } from '@/lib/i18n'
import { Container, PageHeader } from '@/components/ui'
import { UniversityFinder } from '@/components/university-finder'

export const metadata: Metadata = {
  title: 'University & scholarship finder',
  description:
    'Filter 12 Australian universities by city, field and the scholarship they publish for Bangladeshi and South Asian students — with a source for each.',
}

export default function UniversitiesPage() {
  return (
    <>
      <PageHeader
        eyebrow={<T en="Services · Choose" bn="সেবা · বাছাই" />}
        title={
          <T
            en="University & course finder — with South Asian scholarships"
            bn="বিশ্ববিদ্যালয় ও কোর্স ফাইন্ডার — দক্ষিণ এশীয় স্কলারশিপসহ"
          />
        }
        intro={
          <T
            en="Most Bangladeshi students don't get a “full scholarship” — they get an automatic 20–30% tuition discount. Tuition is indicative per year (2026/27) before scholarship; confirm your exact course fee on the university site."
            bn="বেশিরভাগ বাংলাদেশি শিক্ষার্থী “ফুল স্কলারশিপ” পান না — তারা স্বয়ংক্রিয়ভাবে ২০–৩০% টিউশন ছাড় পান। টিউশন ফি আনুমানিক (২০২৬/২৭), স্কলারশিপের আগে; সঠিক ফি বিশ্ববিদ্যালয়ের সাইটে নিশ্চিত করুন।"
          />
        }
      />
      <Container>
        <UniversityFinder />
      </Container>
    </>
  )
}
