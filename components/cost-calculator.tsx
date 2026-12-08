'use client'

import { useId, useState } from 'react'
import { BDT_PER_AUD } from '@/lib/data'
import { T } from '@/lib/i18n'
import { Segmented } from '@/components/segmented'

const VISA_LIVING = 29710
const PARTNER_LIVING = 10394
const TRAVEL = 2000
const VISA_FEE = 2500
const PARTNER_ACTUAL = 8000

const SCHOLARSHIPS = [0, 20, 25, 30, 50].map((v) => ({ value: v, label: v === 0 ? 'None' : `${v}%` }))
const YEARS = [2, 3, 4].map((v) => ({ value: v, label: `${v} yrs` }))

const LIVING_OPTIONS = [
  { value: 29710, label: 'Visa figure — A$29,710 (all cities, for evidence)' },
  { value: 27000, label: 'Melbourne — share house, ~A$27,000 / yr actual' },
  { value: 31000, label: 'Sydney — ~A$31,000 / yr actual' },
  { value: 25000, label: 'Brisbane / Adelaide — ~A$25,000 / yr actual' },
  { value: 22000, label: 'Regional — ~A$22,000 / yr actual' },
]

const aud = (n: number) => `A$${n.toLocaleString('en-AU')}`

export function CostCalculator() {
  const [tuition, setTuition] = useState(40000)
  const [scholarship, setScholarship] = useState(20)
  const [living, setLiving] = useState(29710)
  const [partner, setPartner] = useState(false)
  const [years, setYears] = useState(2)
  const ids = { tuition: useId(), scholarship: useId(), living: useId(), years: useId(), partner: useId() }

  const afterScholarship = Math.round(tuition * (1 - scholarship / 100))
  const show = afterScholarship + VISA_LIVING + (partner ? PARTNER_LIVING : 0) + TRAVEL + (partner ? TRAVEL : 0) + VISA_FEE
  const perYear = afterScholarship + living + (partner ? PARTNER_ACTUAL : 0)
  const lakh = ((show * BDT_PER_AUD) / 100000).toFixed(1)

  const rows = [
    { label: 'Tuition per year after scholarship', value: aud(afterScholarship) },
    { label: 'Estimated cost per year (tuition + living)', value: aud(perYear) },
    { label: 'Funds to show for visa (yr 1 tuition + living + travel + visa fee)', value: aud(show), strong: true },
    { label: 'Same, in Taka (indicative)', value: `৳${lakh} lakh`, strong: true },
    { label: `Total course cost estimate (${years} years)`, value: aud(perYear * years) },
  ]

  return (
    <div className="grid gap-14 md:grid-cols-2 md:gap-16">
      <form className="flex flex-col gap-8" onSubmit={(e) => e.preventDefault()} aria-label="Cost inputs">
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor={ids.tuition} className="eyebrow">
              <T en="Annual tuition before scholarship" bn="স্কলারশিপের আগে বার্ষিক টিউশন" />
            </label>
            <output htmlFor={ids.tuition} className="text-sm font-medium tabular-nums">
              {aud(tuition)}
            </output>
          </div>
          <input
            id={ids.tuition}
            type="range"
            min={22000}
            max={65000}
            step={500}
            value={tuition}
            onChange={(e) => setTuition(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-xs tabular-nums text-muted-foreground">
            <span>A$22,000</span>
            <span>A$65,000</span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <span id={ids.scholarship} className="eyebrow">
            <T en="Scholarship discount" bn="স্কলারশিপ ছাড়" />
          </span>
          <Segmented labelledBy={ids.scholarship} options={SCHOLARSHIPS} value={scholarship} onChange={setScholarship} />
          <p className="text-xs text-muted-foreground">
            20% e.g. RMIT, Sydney, Griffith · 25% e.g. UQ, La Trobe, Deakin · 50% Vice-Chancellor awards
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor={ids.living} className="eyebrow">
            <T en="City living style (actual spend)" bn="শহরের জীবনযাত্রা (আসল খরচ)" />
          </label>
          <select
            id={ids.living}
            value={living}
            onChange={(e) => setLiving(Number(e.target.value))}
            className="min-h-11 w-full appearance-none border-0 border-b bg-transparent text-sm text-foreground focus:border-accent focus:outline-none"
          >
            {LIVING_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-3">
          <span id={ids.years} className="eyebrow">
            <T en="Course length" bn="কোর্সের মেয়াদ" />
          </span>
          <Segmented labelledBy={ids.years} options={YEARS} value={years} onChange={setYears} />
          <p className="text-xs text-muted-foreground">2 — most Masters · 3 — most Bachelors · 4 — Bachelor with Honours</p>
        </div>

        <label htmlFor={ids.partner} className="flex cursor-pointer items-center justify-between gap-4 border-y py-4 text-sm">
          <span>
            <T en="Partner coming with me" bn="সঙ্গী আমার সাথে আসবেন" />
            <span className="block text-xs text-muted-foreground tabular-nums">+A$10,394 evidence</span>
          </span>
          <input
            id={ids.partner}
            type="checkbox"
            role="switch"
            checked={partner}
            onChange={(e) => setPartner(e.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className="relative h-6 w-10 shrink-0 rounded-full border bg-background transition-colors peer-checked:border-accent peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:top-0.5 after:left-0.5 after:size-4.5 after:rounded-full after:bg-muted-foreground after:transition-transform peer-checked:after:translate-x-4 peer-checked:after:bg-accent-foreground"
          />
        </label>
      </form>

      <div className="flex flex-col gap-6 md:sticky md:top-32 md:self-start">
        <p className="eyebrow">
          <T en="Your estimate" bn="আপনার হিসাব" />
        </p>
        <dl className="flex flex-col" aria-live="polite">
          {rows.map((row) => (
            <div key={row.label} className="flex items-baseline justify-between gap-6 border-b py-4 first:border-t">
              <dt className="text-pretty text-sm leading-relaxed text-muted-foreground">{row.label}</dt>
              <dd
                className={`shrink-0 tabular-nums tracking-tight ${row.strong ? 'text-xl font-semibold text-accent' : 'text-lg font-medium'}`}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
          {`BDT uses an indicative ৳${BDT_PER_AUD} = A$1 (Dec 2026) — check the bank rate on the day you transfer. Part-time work at 48 hrs/fortnight can offset living costs, but Home Affairs does not count future earnings as evidence. Never borrow a “show money” balance you can't explain — at Level 3, source of funds is checked.`}
        </p>
      </div>
    </div>
  )
}
