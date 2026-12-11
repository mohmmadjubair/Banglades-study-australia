'use client'

import { useMemo, useState } from 'react'
import { ChevronRight, Search, X } from 'lucide-react'
import { T, useLang } from '@/lib/i18n'
import {
  ALL_CITIES,
  REGIONAL_CATEGORY_INFO,
  type CityRecord,
  type RegionalCategory,
} from '@/lib/cities'
import { STATE_LABELS, UNIVERSITY_STATES, type AustralianState } from '@/lib/universities'
import { CardLink } from '@/components/card'
import { FilterChips, type ChipOption } from '@/components/filter-chips'

export type CityWithUniNames = CityRecord & {
  universityNames: string[]
}

const CATEGORIES: readonly RegionalCategory[] = ['Category 1', 'Category 2', 'Category 3']

export function CityDirectory({ cities }: { cities: CityWithUniNames[] }) {
  const lang = useLang()
  const [query, setQuery] = useState('')
  const [stateFilter, setStateFilter] = useState<'' | AustralianState>('')
  const [categoryFilter, setCategoryFilter] = useState<'' | RegionalCategory>('')

  const stateOptions: ChipOption<'' | AustralianState>[] = [
    { value: '', label: lang === 'bn' ? 'সব রাজ্য' : 'All states' },
    ...UNIVERSITY_STATES.map((st) => ({
      value: st,
      label: st,
      title: lang === 'bn' ? STATE_LABELS[st].bn : STATE_LABELS[st].en,
    })),
  ]

  const categoryOptions: ChipOption<'' | RegionalCategory>[] = [
    { value: '', label: lang === 'bn' ? 'সব ক্যাটাগরি' : 'All categories' },
    ...CATEGORIES.map((c) => ({
      value: c,
      label: lang === 'bn' ? REGIONAL_CATEGORY_INFO[c].shortBn : REGIONAL_CATEGORY_INFO[c].shortEn,
      title: lang === 'bn' ? REGIONAL_CATEGORY_INFO[c].labelBn : REGIONAL_CATEGORY_INFO[c].labelEn,
    })),
  ]

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return cities.filter((city) => {
      if (stateFilter && city.state !== stateFilter) return false
      if (categoryFilter && city.regionalCategory !== categoryFilter) return false
      if (q) {
        const hay = `${city.name} ${city.state} ${STATE_LABELS[city.state].en} ${city.universityNames.join(' ')} ${city.studentLifeEn}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [cities, query, stateFilter, categoryFilter])

  const grouped = useMemo(() => {
    return UNIVERSITY_STATES.map((st) => ({
      state: st,
      labelEn: STATE_LABELS[st].en,
      labelBn: STATE_LABELS[st].bn,
      items: filtered.filter((c) => c.state === st),
    })).filter((g) => g.items.length > 0)
  }, [filtered])

  const hasFilters = Boolean(query || stateFilter || categoryFilter)

  return (
    <div className="flex flex-col gap-12">
      <div className="card-surface flex flex-col gap-6 rounded-[24px] p-5 sm:p-7">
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
              placeholder={lang === 'bn' ? 'শহর, রাজ্য বা বিশ্ববিদ্যালয়ের নাম' : 'City, state, or university name'}
              className="min-h-11 w-full rounded-full border border-border-subtle bg-surface pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:bg-background focus:outline-none"
            />
          </span>
        </label>

        <FilterChips
          label={<T en="State / Territory" bn="রাজ্য / টেরিটরি" />}
          options={stateOptions}
          value={stateFilter}
          onChange={setStateFilter}
        />

        <FilterChips
          label={<T en="Regional migration category" bn="রিজিওনাল মাইগ্রেশন ক্যাটাগরি" />}
          options={categoryOptions}
          value={categoryFilter}
          onChange={setCategoryFilter}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4 text-xs text-muted-foreground">
          <p aria-live="polite">
            <T
              en={`Showing ${filtered.length} of ${ALL_CITIES.length} university cities across ${grouped.length} ${grouped.length === 1 ? 'state/territory' : 'states & territories'}.`}
              bn={`${ALL_CITIES.length}টি শহরের মধ্যে ${filtered.length}টি দেখানো হচ্ছে।`}
            />
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setStateFilter('')
                setCategoryFilter('')
              }}
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
            >
              <X className="size-3.5" aria-hidden="true" />
              <T en="Clear filters" bn="ফিল্টার মুছুন" />
            </button>
          )}
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="card-surface rounded-[22px] p-10 text-center text-muted-foreground">
          <T
            en="No city matches those filters — try clearing the state, regional category, or search term."
            bn="এই ফিল্টারে কোনো শহর পাওয়া যায়নি — রাজ্য, ক্যাটাগরি বা সার্চ পরিবর্তন করুন।"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-16">
          {grouped.map((group) => (
            <div key={group.state} id={`state-${group.state.toLowerCase()}`} className="scroll-mt-20">
              <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-border-subtle pb-4">
                <div>
                  <p className="eyebrow">{group.state}</p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                    <T en={group.labelEn} bn={group.labelBn} />
                  </h2>
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                  <T
                    en={`${group.items.length} ${group.items.length === 1 ? 'city' : 'cities'}`}
                    bn={`${group.items.length}টি শহর`}
                  />
                </span>
              </div>

              <ul className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {group.items.map((city) => {
                  const catInfo = REGIONAL_CATEGORY_INFO[city.regionalCategory]
                  const isRegional = city.regionalCategory !== 'Category 1'
                  return (
                    <li key={city.slug} className="h-full">
                      <CardLink href={`/cities/${city.slug}`} className="justify-between gap-5">
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-xl font-semibold tracking-tight text-foreground group-hover:text-accent">
                              {city.name}
                            </h3>
                            <span
                              className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                isRegional ? 'bg-accent/10 text-accent' : 'bg-surface text-muted-foreground'
                              }`}
                            >
                              <T en={catInfo.shortEn} bn={catInfo.shortBn} />
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed text-muted-foreground">
                            <T en={city.studentLifeEn} bn={city.studentLifeBn} />
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-3 border-t border-border-subtle pt-4 text-xs">
                          <p className="min-w-0 truncate text-muted-foreground">
                            <span className="font-medium text-foreground">
                              <T
                                en={`${city.universityNames.length} ${city.universityNames.length === 1 ? 'uni' : 'unis'}: `}
                                bn={`${city.universityNames.length}টি বিশ্ববিদ্যালয়: `}
                              />
                            </span>
                            {city.universityNames.join(' · ')}
                          </p>
                          <span className="inline-flex shrink-0 items-center gap-0.5 font-medium text-accent">
                            <T en="Guide" bn="বিস্তারিত" />
                            <ChevronRight
                              className="size-3.5 transition-transform group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </CardLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
