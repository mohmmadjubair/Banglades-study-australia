'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Search } from 'lucide-react'
import { T, useLang } from '@/lib/i18n'
import {
  ALL_UNIVERSITIES,
  STATE_LABELS,
  TYPE_LABELS,
  UNIVERSITY_CITIES,
  UNIVERSITY_STATES,
  type AustralianState,
  type RegionalStatus,
} from '@/lib/universities'
import { Segmented } from '@/components/segmented'

const fieldClass =
  'min-h-11 w-full appearance-none border-0 border-b bg-transparent px-0 text-sm text-foreground focus:border-accent focus:outline-none focus-visible:outline-none'

type RegionalFilter = 'all' | 'regional-only' | 'has-regional' | 'metro-only'

function matchesRegional(status: RegionalStatus, filter: RegionalFilter): boolean {
  if (filter === 'all') return true
  if (filter === 'regional-only') return status === 'Regional'
  if (filter === 'has-regional') return status === 'Regional' || status === 'Both'
  return status === 'Metropolitan'
}

export function UniversityDirectory() {
  const lang = useLang()
  const [query, setQuery] = useState('')
  const [state, setState] = useState<'' | AustralianState>('')
  const [city, setCity] = useState('')
  const [regional, setRegional] = useState<RegionalFilter>('all')

  const availableCities = useMemo(() => {
    if (!state) return UNIVERSITY_CITIES
    return Array.from(
      new Set(
        ALL_UNIVERSITIES.flatMap((u) => u.campuses)
          .filter((c) => c.state === state)
          .map((c) => c.city),
      ),
    ).sort((a, b) => a.localeCompare(b))
  }, [state])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_UNIVERSITIES.filter((u) => {
      if (state && !u.states.includes(state)) return false
      if (city && !u.cities.includes(city)) return false
      if (!matchesRegional(u.regionalStatus, regional)) return false
      if (q) {
        const hay = `${u.name} ${u.legalName} ${u.cricosCode} ${u.teqsaProviderId} ${u.cities.join(' ')} ${u.type}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [query, state, city, regional])

  const regionalOptions: { value: RegionalFilter; label: string }[] =
    lang === 'bn'
      ? [
          { value: 'all', label: 'সব' },
          { value: 'has-regional', label: 'রিজিওনাল ক্যাম্পাস আছে' },
          { value: 'regional-only', label: 'শুধু রিজিওনাল' },
          { value: 'metro-only', label: 'শুধু মেট্রো' },
        ]
      : [
          { value: 'all', label: 'All' },
          { value: 'has-regional', label: 'Has regional campus' },
          { value: 'regional-only', label: 'Regional only' },
          { value: 'metro-only', label: 'Metro only' },
        ]

  return (
    <div className="flex flex-col gap-10">
      <div className="grid gap-6 md:grid-cols-[1.4fr_1fr_1fr]">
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
              placeholder={lang === 'bn' ? 'বিশ্ববিদ্যালয়, শহর বা CRICOS কোড' : 'University, city or CRICOS code'}
              className={`${fieldClass} pl-6 placeholder:text-muted-foreground`}
            />
          </span>
        </label>

        <label className="flex flex-col gap-1">
          <span className="eyebrow">
            <T en="State / Territory" bn="রাজ্য / টেরিটরি" />
          </span>
          <select
            value={state}
            onChange={(e) => {
              const nextState = e.target.value as '' | AustralianState
              setState(nextState)
              setCity('')
            }}
            className={fieldClass}
          >
            <option value="">{lang === 'bn' ? 'সব রাজ্য ও টেরিটরি' : 'All states & territories'}</option>
            {UNIVERSITY_STATES.map((st) => (
              <option key={st} value={st}>
                {`${st} — ${lang === 'bn' ? STATE_LABELS[st].bn : STATE_LABELS[st].en}`}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="eyebrow">
            <T en="City" bn="শহর" />
          </span>
          <select value={city} onChange={(e) => setCity(e.target.value)} className={fieldClass}>
            <option value="">{lang === 'bn' ? 'সব শহর' : 'All cities'}</option>
            {availableCities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <span id="regional-filter-label" className="eyebrow">
          <T en="Regional migration status" bn="রিজিওনাল মাইগ্রেশন স্ট্যাটাস" />
        </span>
        <Segmented
          labelledBy="regional-filter-label"
          options={regionalOptions}
          value={regional}
          onChange={setRegional}
        />
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        <T
          en={`Showing ${results.length} of ${ALL_UNIVERSITIES.length} TEQSA-registered Australian universities.`}
          bn={`TEQSA-নিবন্ধিত ${ALL_UNIVERSITIES.length}টি অস্ট্রেলিয়ান বিশ্ববিদ্যালয়ের মধ্যে ${results.length}টি দেখানো হচ্ছে।`}
        />
      </p>

      {results.length === 0 ? (
        <p className="border-t py-10 text-muted-foreground">
          <T
            en="No university matches those filters — try clearing the city, state, or search term."
            bn="এই ফিল্টারে কোনো বিশ্ববিদ্যালয় পাওয়া যায়নি — শহর, রাজ্য বা সার্চ পরিবর্তন করে দেখুন।"
          />
        </p>
      ) : (
        <ul className="flex flex-col">
          {results.map((u) => (
            <li key={u.slug} className="border-b first:border-t">
              <Link
                href={`/universities/${u.slug}`}
                className="group grid gap-4 py-6 md:grid-cols-[15rem_1fr_auto] md:items-start md:gap-8"
              >
                <div className="flex flex-col gap-1">
                  <h2 className="font-medium text-foreground group-hover:underline group-hover:underline-offset-4">
                    {u.name}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {`${u.states.join(' · ')} · CRICOS ${u.cricosCode}`}
                  </p>
                </div>

                <div className="flex min-w-0 flex-col gap-2 text-sm">
                  <p className="text-pretty leading-relaxed text-muted-foreground">
                    <T en={u.summaryEn} bn={u.summaryBn} />
                  </p>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full border px-2.5 py-0.5 text-muted-foreground">
                      <T en={TYPE_LABELS[u.type].en} bn={TYPE_LABELS[u.type].bn} />
                    </span>
                    <span className="rounded-full border px-2.5 py-0.5 text-muted-foreground">
                      {u.regionalStatus === 'Regional' ? (
                        <T en="Regional campuses" bn="রিজিওনাল ক্যাম্পাস" />
                      ) : u.regionalStatus === 'Both' ? (
                        <T en="Metro + Regional" bn="মেট্রো + রিজিওনাল" />
                      ) : (
                        <T en="Metropolitan" bn="মেট্রোপলিটন" />
                      )}
                    </span>
                    <span className="py-0.5 text-muted-foreground">{u.cities.join(', ')}</span>
                  </div>
                </div>

                <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                  <T en="Details" bn="বিস্তারিত" />
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
