'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { CITIES, FIELDS, UNIVERSITIES } from '@/lib/data'
import { T } from '@/lib/i18n'
import { SourceLink } from '@/components/ui'
import { Segmented } from '@/components/segmented'

const THRESHOLDS = [
  { value: 0, label: 'Any' },
  { value: 20, label: '20%+' },
  { value: 25, label: '25%+' },
  { value: 50, label: '50%' },
]

const fieldClass =
  'min-h-11 w-full appearance-none border-0 border-b bg-transparent px-0 text-sm text-foreground focus:border-accent focus:outline-none focus-visible:outline-none'

export function UniversityFinder() {
  const [city, setCity] = useState('')
  const [field, setField] = useState('')
  const [minimum, setMinimum] = useState(0)
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return UNIVERSITIES.filter(
      (u) =>
        (!city || u.city === city) &&
        (!field || u.fields.includes(field)) &&
        u.scholarship >= minimum &&
        (!q || u.name.toLowerCase().includes(q)),
    )
  }, [city, field, minimum, query])

  return (
    <div className="flex flex-col gap-10">
      <div className="grid gap-6 md:grid-cols-[1fr_1fr_1.4fr]">
        <label className="flex flex-col gap-1">
          <span className="eyebrow">
            <T en="City" bn="শহর" />
          </span>
          <select value={city} onChange={(e) => setCity(e.target.value)} className={fieldClass}>
            <option value="">All cities</option>
            {CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="eyebrow">
            <T en="Field" bn="বিষয়" />
          </span>
          <select value={field} onChange={(e) => setField(e.target.value)} className={fieldClass}>
            <option value="">All fields</option>
            {FIELDS.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="eyebrow">
            <T en="Search" bn="খুঁজুন" />
          </span>
          <span className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-0 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="University name"
              className={`${fieldClass} pl-6 placeholder:text-muted-foreground`}
            />
          </span>
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <span id="min-scholarship" className="eyebrow">
          <T en="Minimum scholarship" bn="ন্যূনতম স্কলারশিপ" />
        </span>
        <Segmented labelledBy="min-scholarship" options={THRESHOLDS} value={minimum} onChange={setMinimum} />
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {`Showing ${results.length} of ${UNIVERSITIES.length} universities. Scholarship = tuition discount only — it does not cover living, OSHC or flights.`}
      </p>

      {results.length === 0 ? (
        <p className="border-t py-10 text-muted-foreground">
          No university matches those filters — try widening the city or field.
        </p>
      ) : (
        <ul className="flex flex-col">
          {results.map((u) => (
            <li
              key={u.name}
              className="grid gap-4 border-b py-7 first:border-t md:grid-cols-[13rem_6rem_1fr] md:gap-8"
            >
              <div className="flex flex-col gap-1">
                <h3 className="font-medium">{u.name}</h3>
                <p className="text-sm text-muted-foreground">{`${u.city} · ${u.state}`}</p>
              </div>
              <p className="text-2xl font-semibold tabular-nums tracking-tight">
                {u.scholarship >= 50 ? (
                  <>
                    <span className="block text-xs font-normal text-muted-foreground">Up to</span>
                    {`${u.scholarship}%`}
                  </>
                ) : (
                  `${u.scholarship}%`
                )}
              </p>
              <div className="flex min-w-0 flex-col gap-3 text-sm leading-relaxed">
                <p className="font-medium">{u.scholarshipLabel}</p>
                <p className="text-pretty text-muted-foreground">{u.detail}</p>
                <dl className="grid grid-cols-[6rem_1fr] gap-x-4 gap-y-1">
                  <dt className="text-muted-foreground">Tuition</dt>
                  <dd className="tabular-nums">{u.tuition}</dd>
                  <dt className="text-muted-foreground">Popular</dt>
                  <dd>{u.courses}</dd>
                  <dt className="text-muted-foreground">Fields</dt>
                  <dd>{u.fields.join(' · ')}</dd>
                </dl>
                <p className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <SourceLink href={u.source}>{u.sourceName}</SourceLink>
                  <span className="eyebrow">Checked Dec 2026</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
