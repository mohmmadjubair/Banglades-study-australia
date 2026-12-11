'use client'

import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { T, useLang } from '@/lib/i18n'
import { ALL_STUDY_FIELDS, getStudyFieldLabel, type StudyFieldSlug } from '@/lib/fields'
import {
  PRIORITY_INFO,
  SKILLED_LISTS,
  type MigrationPriority,
  type SkilledList,
} from '@/lib/occupations'
import { CardLink } from '@/components/card'
import { FilterChips, type ChipOption } from '@/components/filter-chips'

export type OccupationCardItem = {
  slug: string
  code: string
  codes: readonly string[]
  title: string
  field: StudyFieldSlug
  lists: readonly SkilledList[]
  priority: MigrationPriority
  assessingAuthorityIds: readonly string[]
  assessingAuthorityLabels: readonly string[]
  linkedCourseCount: number
  accreditedCourseCount: number
}

export type AuthorityFilterOption = {
  id: string
  shortName: string
  occupationCount: number
}

const PAGE_SIZE = 24
const PRIORITY_ORDER: readonly MigrationPriority[] = ['High', 'Medium', 'Low']

export function OccupationDirectory({
  occupations,
  authorities,
  initialField = '',
}: {
  occupations: readonly OccupationCardItem[]
  authorities: readonly AuthorityFilterOption[]
  initialField?: '' | StudyFieldSlug
}) {
  const lang = useLang()
  const [query, setQuery] = useState('')
  const [fieldFilter, setFieldFilter] = useState<'' | StudyFieldSlug>(initialField)
  const [priorityFilter, setPriorityFilter] = useState<'' | MigrationPriority>('')
  const [listFilter, setListFilter] = useState<'' | SkilledList>('')
  const [authorityFilter, setAuthorityFilter] = useState('')
  const [onlyWithCourses, setOnlyWithCourses] = useState(false)
  const [page, setPage] = useState(1)

  const priorityOptions: ChipOption<'' | MigrationPriority>[] = [
    { value: '', label: lang === 'bn' ? 'সব পাথওয়ে' : 'All pathways' },
    ...PRIORITY_ORDER.map((p) => ({
      value: p,
      label: lang === 'bn' ? PRIORITY_INFO[p].labelBn : PRIORITY_INFO[p].labelEn,
      title: lang === 'bn' ? PRIORITY_INFO[p].reasonBn : PRIORITY_INFO[p].reasonEn,
    })),
  ]

  const listOptions: ChipOption<'' | SkilledList>[] = [
    { value: '', label: lang === 'bn' ? 'সব তালিকা' : 'All lists' },
    ...SKILLED_LISTS.map((l) => ({ value: l, label: l })),
  ]

  const fieldOptions: ChipOption<'' | StudyFieldSlug>[] = [
    { value: '', label: lang === 'bn' ? 'সব ক্ষেত্র' : 'All fields' },
    ...ALL_STUDY_FIELDS.map((f) => ({
      value: f.slug,
      label: lang === 'bn' ? f.bn : f.en,
    })),
  ]

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return occupations.filter((occ) => {
      if (fieldFilter && occ.field !== fieldFilter) return false
      if (priorityFilter && occ.priority !== priorityFilter) return false
      if (listFilter && !occ.lists.includes(listFilter)) return false
      if (authorityFilter && !occ.assessingAuthorityIds.includes(authorityFilter)) return false
      if (onlyWithCourses && occ.linkedCourseCount === 0) return false
      if (q) {
        const hay =
          `${occ.title} ${occ.codes.join(' ')} ${occ.assessingAuthorityLabels.join(' ')} ${occ.lists.join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [occupations, query, fieldFilter, priorityFilter, listFilter, authorityFilter, onlyWithCourses])

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paged = results.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const hasFilters = Boolean(
    query || fieldFilter || priorityFilter || listFilter || authorityFilter || onlyWithCourses,
  )

  function resetFilters() {
    setQuery('')
    setFieldFilter('')
    setPriorityFilter('')
    setListFilter('')
    setAuthorityFilter('')
    setOnlyWithCourses(false)
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="card-surface flex flex-col gap-6 rounded-[24px] p-5 sm:p-7">
        <div className="grid gap-4 md:grid-cols-[1fr_280px]">
          <label className="flex flex-col gap-2">
            <span className="eyebrow">
              <T en="Search occupations" bn="পেশা খুঁজুন" />
            </span>
            <span className="relative flex items-center">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 size-4 text-muted-foreground"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(1)
                }}
                placeholder={
                  lang === 'bn'
                    ? 'পেশার নাম, ANZSCO কোড বা অথরিটি (যেমন Nurse, 261313, ACS)'
                    : 'Occupation title, ANZSCO code, or authority (e.g. Nurse, 261313, ACS)'
                }
                className="min-h-11 w-full rounded-full border border-border-subtle bg-surface pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:bg-background focus:outline-none"
              />
            </span>
          </label>

          <label className="flex flex-col gap-2">
            <span className="eyebrow">
              <T en="Assessing authority" bn="অ্যাসেসিং অথরিটি" />
            </span>
            <select
              value={authorityFilter}
              onChange={(e) => {
                setAuthorityFilter(e.target.value)
                setPage(1)
              }}
              className="min-h-11 w-full rounded-full border border-border-subtle bg-surface px-4 text-sm text-foreground focus:border-accent focus:bg-background focus:outline-none"
            >
              <option value="">
                {lang === 'bn'
                  ? `সব অথরিটি (${authorities.length})`
                  : `All authorities (${authorities.length})`}
              </option>
              {authorities.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.shortName} ({a.occupationCount})
                </option>
              ))}
            </select>
          </label>
        </div>

        <FilterChips
          label={<T en="Pathway priority" bn="পাথওয়ে অগ্রাধিকার" />}
          options={priorityOptions}
          value={priorityFilter}
          onChange={(v) => {
            setPriorityFilter(v)
            setPage(1)
          }}
        />

        <FilterChips
          label={<T en="Skilled occupation list" bn="স্কিল্ড অকুপেশন লিস্ট" />}
          options={listOptions}
          value={listFilter}
          onChange={(v) => {
            setListFilter(v)
            setPage(1)
          }}
        />

        <FilterChips
          label={<T en="Field" bn="ক্ষেত্র" />}
          options={fieldOptions}
          value={fieldFilter}
          onChange={(v) => {
            setFieldFilter(v)
            setPage(1)
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-muted-foreground">
              <T
                en={`Showing ${paged.length} of ${results.length} matching occupations (${occupations.length} total on official lists)`}
                bn={`মোট ${occupations.length}টির মধ্যে ${results.length}টি পেশা মিলেছে (${paged.length}টি দেখানো হচ্ছে)`}
              />
            </p>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
              <input
                type="checkbox"
                checked={onlyWithCourses}
                onChange={(e) => {
                  setOnlyWithCourses(e.target.checked)
                  setPage(1)
                }}
                className="size-4 rounded accent-accent"
              />
              <T en="With university courses only" bn="শুধু বিশ্ববিদ্যালয় কোর্স আছে এমন পেশা" />
            </label>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-xs font-medium text-accent transition-colors hover:bg-surface"
            >
              <X className="size-3.5" aria-hidden="true" />
              <T en="Reset filters" bn="ফিল্টার মুছুন" />
            </button>
          )}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="card-surface rounded-[22px] p-10 text-center text-sm text-muted-foreground">
          <T
            en="No skilled occupations match your current filters. Try clearing a filter or searching by ANZSCO code."
            bn="এই ফিল্টারে কোনো পেশা পাওয়া যায়নি। ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।"
          />
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paged.map((occ) => {
              const pInfo = PRIORITY_INFO[occ.priority]
              const fieldLabel = getStudyFieldLabel(occ.field)
              return (
                <CardLink
                  key={occ.slug}
                  href={`/occupations/${occ.slug}`}
                  className="flex h-full flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-xs font-medium tabular-nums text-muted-foreground">
                        ANZSCO {occ.codes.join(' / ')}
                      </span>
                      <span
                        title={lang === 'bn' ? pInfo.reasonBn : pInfo.reasonEn}
                        className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${pInfo.badgeClass}`}
                      >
                        <T en={pInfo.labelEn} bn={pInfo.labelBn} />
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-accent">
                      {occ.title}
                    </h3>

                    <p className="text-xs text-muted-foreground">
                      <T en={fieldLabel.en} bn={fieldLabel.bn} />
                      {' · '}
                      <span className="font-medium text-foreground">
                        {occ.assessingAuthorityLabels.join(', ')}
                      </span>
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {occ.lists.map((l) => (
                        <span
                          key={l}
                          className="rounded-md bg-surface px-2 py-0.5 font-mono text-[11px] font-medium text-foreground"
                        >
                          {l}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3.5 text-xs">
                    <span className="font-medium text-foreground">
                      {occ.linkedCourseCount > 0 ? (
                        <T
                          en={`${occ.linkedCourseCount} linked ${occ.linkedCourseCount === 1 ? 'course' : 'courses'}${occ.accreditedCourseCount > 0 ? ` (${occ.accreditedCourseCount} accredited)` : ''}`}
                          bn={`${occ.linkedCourseCount}টি কোর্স${occ.accreditedCourseCount > 0 ? ` (${occ.accreditedCourseCount}টি স্বীকৃত)` : ''}`}
                        />
                      ) : (
                        <span className="text-muted-foreground">
                          <T en="0 university courses (VET / experience)" bn="০টি বিশ্ববিদ্যালয় কোর্স (VET / অভিজ্ঞতা)" />
                        </span>
                      )}
                    </span>
                    <ChevronRight
                      className="size-4 shrink-0 text-accent transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </CardLink>
              )
            })}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-between gap-4 border-t border-border-subtle pt-6 text-sm"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border-subtle bg-card px-4 text-xs font-medium text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                <T en="Previous" bn="পূর্ববর্তী" />
              </button>
              <span className="text-xs font-medium text-muted-foreground tabular-nums">
                <T
                  en={`Page ${safePage} of ${totalPages}`}
                  bn={`পৃষ্ঠা ${safePage} / ${totalPages}`}
                />
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border-subtle bg-card px-4 text-xs font-medium text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
              >
                <T en="Next" bn="পরবর্তী" />
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  )
}
