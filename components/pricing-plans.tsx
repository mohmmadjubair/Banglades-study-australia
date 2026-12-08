'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Check, Minus } from 'lucide-react'
import { Segmented } from '@/components/segmented'

type Billing = 'monthly' | 'annual'

const PLANS = [
  {
    name: 'Student',
    monthly: 0,
    annual: 0,
    blurb: 'The full public guide. Free forever, no account needed.',
    cta: { label: 'Open the guide', href: '/services' },
    featured: false,
  },
  {
    name: 'Alerts',
    monthly: 3,
    annual: 30,
    blurb: 'Get told the day a scholarship or visa rule you follow changes.',
    cta: { label: 'Join the alerts list', href: '/contact?topic=alerts' },
    featured: true,
  },
  {
    name: 'Community',
    monthly: 19,
    annual: 190,
    blurb: 'For student associations, schools and coaching centres sharing the guide.',
    cta: { label: 'Talk to us', href: '/contact?topic=community' },
    featured: false,
  },
]

const FEATURES: { label: string; values: (boolean | string)[] }[] = [
  { label: 'University & scholarship finder', values: [true, true, true] },
  { label: 'Visa hub & Level 3 checklist', values: [true, true, true] },
  { label: 'AUD / Taka cost calculator', values: [true, true, true] },
  { label: 'Dated rule-change log', values: [true, true, true] },
  { label: 'Email alerts on followed changes', values: [false, 'Up to 10 items', 'Unlimited'] },
  { label: 'Bangla alert summaries', values: [false, true, true] },
  { label: 'Printable checklists', values: [false, true, true] },
  { label: 'Seminar slides & handouts', values: [false, false, true] },
  { label: 'Seats for your members', values: [false, '1', 'Up to 50'] },
  { label: 'Reviewer response time', values: ['Best effort', '3 days', '1 business day'] },
]

function Cell({ value }: { value: boolean | string }) {
  if (value === true)
    return (
      <>
        <Check className="mx-auto size-4 text-accent" aria-hidden="true" />
        <span className="sr-only">Included</span>
      </>
    )
  if (value === false)
    return (
      <>
        <Minus className="mx-auto size-4 text-muted-foreground/50" aria-hidden="true" />
        <span className="sr-only">Not included</span>
      </>
    )
  return <span className="text-sm">{value}</span>
}

export function PricingPlans() {
  const [billing, setBilling] = useState<Billing>('annual')

  return (
    <div className="flex flex-col gap-16">
      <div className="flex flex-col gap-3">
        <span id="billing" className="eyebrow">
          Billing
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <Segmented<Billing>
            labelledBy="billing"
            value={billing}
            onChange={setBilling}
            options={[
              { value: 'monthly', label: 'Monthly' },
              { value: 'annual', label: 'Annual' },
            ]}
          />
          <span className="text-sm text-muted-foreground">Annual saves about two months</span>
        </div>
      </div>

      <ul className="grid gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-3">
        {PLANS.map((plan) => {
          const price = billing === 'monthly' ? plan.monthly : plan.annual
          return (
            <li key={plan.name} className="flex flex-col gap-6 bg-surface p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-medium">{plan.name}</h2>
                {plan.featured && <span className="eyebrow text-accent">Most chosen</span>}
              </div>
              <p className="flex items-baseline gap-1.5">
                <span className="text-4xl font-semibold tabular-nums tracking-tight">
                  {price === 0 ? 'Free' : `A$${price}`}
                </span>
                {price !== 0 && (
                  <span className="text-sm text-muted-foreground">{billing === 'monthly' ? '/ month' : '/ year'}</span>
                )}
              </p>
              <p className="flex-1 text-pretty text-sm leading-relaxed text-muted-foreground">{plan.blurb}</p>
              <Link
                href={plan.cta.href}
                className={`inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-medium transition-opacity hover:opacity-85 ${
                  plan.featured ? 'bg-foreground text-background' : 'border text-foreground'
                }`}
              >
                {plan.cta.label}
              </Link>
            </li>
          )
        })}
      </ul>

      <div className="flex flex-col gap-6">
        <h2 className="text-xl font-semibold tracking-tight">Compare plans</h2>
        <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
          <table className="w-full min-w-xl text-sm">
            <caption className="sr-only">Feature comparison across plans</caption>
            <thead>
              <tr className="border-b">
                <th scope="col" className="eyebrow py-3 text-left font-normal">
                  Feature
                </th>
                {PLANS.map((plan) => (
                  <th key={plan.name} scope="col" className="w-36 py-3 text-center font-medium">
                    {plan.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FEATURES.map((feature) => (
                <tr key={feature.label} className="border-b">
                  <th scope="row" className="py-3.5 pr-4 text-left font-normal">
                    {feature.label}
                  </th>
                  {feature.values.map((value, index) => (
                    <td key={PLANS[index].name} className="py-3.5 text-center text-muted-foreground">
                      <Cell value={value} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
