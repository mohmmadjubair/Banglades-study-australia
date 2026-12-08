import type { Metadata } from 'next'
import { T } from '@/lib/i18n'
import { Container, PageHeader } from '@/components/ui'
import { CostCalculator } from '@/components/cost-calculator'

export const metadata: Metadata = {
  title: 'Cost calculator — AUD & Taka',
  description:
    'Work out tuition after scholarship, yearly cost by city and the funds you must show for an Australian student visa, in AUD and Bangladeshi Taka.',
}

export default function CostsPage() {
  return (
    <>
      <PageHeader
        eyebrow={<T en="Services · Budget" bn="সেবা · বাজেট" />}
        title={<T en="Cost calculator — AUD & Bangladeshi Taka" bn="খরচ ক্যালকুলেটর — AUD ও টাকা" />}
        intro={
          <T
            en="See what you pay per year after scholarship, and the total funds to show for your visa."
            bn="স্কলারশিপের পর প্রতি বছর কত দিতে হবে এবং ভিসার জন্য মোট কত টাকা দেখাতে হবে, দেখুন।"
          />
        }
      />
      <Container>
        <CostCalculator />
      </Container>
    </>
  )
}
