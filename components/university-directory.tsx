'use client'

import { useMemo, useState } from 'react'
import { ChevronRight, Search, X } from 'lucide-react'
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
import { CardLink } from '@/components/card'
import { FilterChips, type ChipOption } from '@/components/filter-chips'

type RegionalFilter = 'all' | 'has-regional' | 'regional-only' | 'metro-only'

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

  const stateOptions: ChipOption<'' | AustralianState>[] = [
    { value: '', label: lang === 'bn' ? 'সব রাজ্য' : 'All states' },
    ...UNIVERSITY_STATES.map((st) => ({
      value: st,
      label: st,
      title: lang === 'bn' ? STATE_LABELS[st].bn : STATE_LABELS[st].en,
    })),
  ]

  const regionalOptions: ChipOption<RegionalFilter>[] =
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

  const hasFilters = Boolean(query || state || city || regional !== 'all')

  return (
    <div className="flex flex-col gap-10">
      <div className="card-surface flex flex-col gap-6 rounded-[24px] p-5 sm:p-7">
        <div className="grid gap-4 md:grid-cols-[1.5fr_1fr]">
          <label className="flex flex-col gap-2">
            <span className="eyebrow">
              <T en="Search" bn="খুঁজুন" />
            </span>
            <span className="relative flex items-center">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 size-4 text-muted-foreground"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'bn' ? 'বিশ্ববিদ্যালয়, শহর বা CRICOS কোড' : 'University, city, or CRICOS code'}
                className="min-h-11 w-full rounded-full border border-border-subtle bg-surface pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:bg-background focus:outline-none"
              />
            </span>
          </label>

          <label className="flex flex-col gap-2">
            <span className="eyebrow">
              <T en="Campus city" bn="ক্যাম্পাস শহর" />
            </span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="min-h-11 w-full rounded-full border border-border-subtle bg-surface px-4 text-sm text-foreground focus:border-accent focus:bg-background focus:outline-none"
            >
              <option value="">{lang === 'bn' ? 'সব শহর' : 'All cities'}</option>
              {availableCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <FilterChips
          label={<T en="State / Territory" bn="রাজ্য / টেরিটরি" />}
          options={stateOptions}
          value={state}
          onChange={(next) => {
            setState(next)
            setCity('')
          }}
        />

        <FilterChips
          label={<T en="Regional migration status" bn="রিজিওনাল মাইগ্রেশন স্ট্যাটাস" />}
          options={regionalOptions}
          value={regional}
          onChange={setRegional}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4 text-xs text-muted-foreground">
          <p aria-live="polite">
            <T
              en={`Showing ${results.length} of ${ALL_UNIVERSITIES.length} TEQSA-registered Australian universities.`}
              bn={`TEQSA-নিবন্ধিত ${ALL_UNIVERSITIES.length}টি অস্ট্রেলিয়ান বিশ্ববিদ্যালয়ের মধ্যে ${results.length}টি দেখানো হচ্ছে।`}
            />
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setState('')
                setCity('')
                setRegional('all')
              }}
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
            >
              <X className="size-3.5" aria-hidden="true" />
              <T en="Clear filters" bn="ফিল্টার মুছুন" />
            </button>
          )}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="card-surface rounded-[22px] p-10 text-center text-muted-foreground">
          <T
            en="No university matches those filters — try clearing the city, state, or search term."
            bn="এই ফিল্টারে কোনো বিশ্ববিদ্যালয় পাওয়া যায়নি — শহর, রাজ্য বা সার্চ পরিবর্তন করে দেখুন।"
          />
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {results.map((u) => (
            <li key={u.slug} className="h-full">
              <CardLink href={`/universities/${u.slug}`} className="justify-between gap-5">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span className="font-semibold">{u.states.join(' · ')}</span>
                    <span className="font-mono">CRICOS {u.cricosCode}</span>
                  </div>

                  <h2 className="text-xl font-semibold tracking-tight text-foreground group-hover:text-accent">
                    {u.name}
                  </h2>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    <T en={u.summaryEn} bn={u.summaryBn} />
                  </p>
                </div>

                <div className="flex flex-col gap-3 border-t border-border-subtle pt-4">
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <span className="rounded-full bg-surface px-2.5 py-1 font-medium text-foreground">
                      <T en={TYPE_LABELS[u.type].en} bn={TYPE_LABELS[u.type].bn} />
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 font-medium ${
                        u.regionalStatus === 'Metropolitan'
                          ? 'bg-surface text-muted-foreground'
                          : 'bg-accent/10 text-accent'
                      }`}
                    >
                      {u.regionalStatus === 'Regional' ? (
                        <T en="Regional" bn="রিজিওনাল" />
                      ) : u.regionalStatus === 'Both' ? (
                        <T en="Metro + Regional" bn="মেট্রো + রিজিওনাল" />
                      ) : (
                        <T en="Metropolitan" bn="মেট্রোপলিটন" />
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-muted-foreground">{u.cities.join(', ')}</span>
                    <span className="inline-flex shrink-0 items-center gap-0.5 font-medium text-accent">
                      <T en="Details" bn="বিস্তারিত" />
                      <ChevronRight
                        className="size-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </CardLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
