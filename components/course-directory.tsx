'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Award, ChevronLeft, ChevronRight, MapPin, Search, X } from 'lucide-react'
import { T, useLang } from '@/lib/i18n'
import { ALL_STUDY_FIELDS, getStudyFieldLabel, type StudyFieldSlug } from '@/lib/fields'
import {
  COURSE_LEVELS,
  PRIORITY_INFO,
  formatDuration,
  type CourseCampus,
  type MigrationPriority,
} from '@/lib/courses'
import { CardLink } from '@/components/card'
import { FilterChips, type ChipOption } from '@/components/filter-chips'

export type CourseCardOccupation = {
  code: string
  slug: string
  title: string
  priority: MigrationPriority
  linkType: 'Accredited pathway' | 'Likely pathway'
}

export type CourseCardItem = {
  slug: string
  cricosCode: string
  name: string
  level: string
  universitySlug: string
  universityName: string
  campuses: readonly CourseCampus[]
  hasRegionalCampus: boolean
  durationWeeks: number
  field: StudyFieldSlug
  priority: MigrationPriority
  accreditation: string | null
  occupations: readonly CourseCardOccupation[]
}

export type CourseFilterState = {
  q: string
  field: string
  level: string
  university: string
  city: string
  priority: string
  accreditation: string
  page: number
}

const PRIORITY_ORDER: readonly MigrationPriority[] = ['High', 'Medium', 'Low']

export function CourseDirectory({
  courses,
  totalMatches,
  totalCourses,
  totalPages,
  filters,
  universities,
  cities,
}: {
  courses: readonly CourseCardItem[]
  totalMatches: number
  totalCourses: number
  totalPages: number
  filters: CourseFilterState
  universities: readonly { slug: string; name: string }[]
  cities: readonly { slug: string; label: string }[]
}) {
  const lang = useLang()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [searchInput, setSearchInput] = useState(filters.q)

  function navigateWith(patch: Partial<CourseFilterState>) {
    const next: CourseFilterState = {
      ...filters,
      ...patch,
      page: patch.page ?? 1,
    }
    const params = new URLSearchParams()
    if (next.q.trim()) params.set('q', next.q.trim())
    if (next.field) params.set('field', next.field)
    if (next.level) params.set('level', next.level)
    if (next.university) params.set('university', next.university)
    if (next.city) params.set('city', next.city)
    if (next.priority) params.set('priority', next.priority)
    if (next.accreditation) params.set('accreditation', next.accreditation)
    if (next.page > 1) params.set('page', String(next.page))
    const qs = params.toString()
    startTransition(() => {
      router.replace(qs ? `/courses?${qs}` : '/courses', { scroll: false })
    })
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    navigateWith({ q: searchInput })
  }

  function resetAll() {
    setSearchInput('')
    navigateWith({
      q: '',
      field: '',
      level: '',
      university: '',
      city: '',
      priority: '',
      accreditation: '',
      page: 1,
    })
  }

  const priorityOptions: ChipOption<string>[] = [
    { value: '', label: lang === 'bn' ? 'সব পাথওয়ে' : 'All pathways' },
    ...PRIORITY_ORDER.map((p) => ({
      value: p,
      label: lang === 'bn' ? PRIORITY_INFO[p].labelBn : PRIORITY_INFO[p].labelEn,
      title: lang === 'bn' ? PRIORITY_INFO[p].reasonBn : PRIORITY_INFO[p].reasonEn,
    })),
  ]

  const accredOptions: ChipOption<string>[] = [
    { value: '', label: lang === 'bn' ? 'সব কোর্স' : 'All courses' },
    { value: 'accredited', label: lang === 'bn' ? 'শুধু স্বীকৃত (ACS / AASW)' : 'Confirmed accredited only (ACS / AASW)' },
  ]

  const fieldOptions: ChipOption<string>[] = [
    { value: '', label: lang === 'bn' ? 'সব ক্ষেত্র' : 'All fields' },
    ...ALL_STUDY_FIELDS.filter((f) => f.slug !== 'trades-and-technical').map((f) => ({
      value: f.slug,
      label: lang === 'bn' ? f.bn : f.en,
    })),
  ]

  const hasFilters = Boolean(
    filters.q ||
      filters.field ||
      filters.level ||
      filters.university ||
      filters.city ||
      filters.priority ||
      filters.accreditation,
  )

  return (
    <div className="flex flex-col gap-10">
      <div className="card-surface flex flex-col gap-6 rounded-[24px] p-5 sm:p-7">
        <form onSubmit={handleSearchSubmit} className="grid gap-4 md:grid-cols-[1fr_auto]">
          <label className="flex flex-col gap-2">
            <span className="eyebrow">
              <T en="Search CRICOS university courses" bn="CRICOS বিশ্ববিদ্যালয় কোর্স খুঁজুন" />
            </span>
            <span className="relative flex items-center">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 size-4 text-muted-foreground"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={
                  lang === 'bn'
                    ? 'কোর্সের নাম, CRICOS কোড, বিশ্ববিদ্যালয় বা পেশা (যেমন Nursing, 002153M, Software)'
                    : 'Course name, CRICOS code, university, or occupation (e.g. Nursing, Software, 002153M)'
                }
                className="min-h-11 w-full rounded-full border border-border-subtle bg-surface pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:bg-background focus:outline-none"
              />
            </span>
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-accent px-6 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 md:w-auto"
            >
              <T en="Search" bn="খুঁজুন" />
            </button>
          </div>
        </form>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-1.5">
            <span className="eyebrow">
              <T en="Course level" bn="কোর্স লেভেল" />
            </span>
            <select
              value={filters.level}
              onChange={(e) => navigateWith({ level: e.target.value })}
              className="min-h-10 rounded-full border border-border-subtle bg-surface px-4 text-sm text-foreground focus:border-accent focus:bg-background focus:outline-none"
            >
              <option value="">{lang === 'bn' ? 'সব লেভেল' : 'All levels'}</option>
              {COURSE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="eyebrow">
              <T en="University" bn="বিশ্ববিদ্যালয়" />
            </span>
            <select
              value={filters.university}
              onChange={(e) => navigateWith({ university: e.target.value })}
              className="min-h-10 rounded-full border border-border-subtle bg-surface px-4 text-sm text-foreground focus:border-accent focus:bg-background focus:outline-none"
            >
              <option value="">
                {lang === 'bn'
                  ? `সব বিশ্ববিদ্যালয় (${universities.length})`
                  : `All universities (${universities.length})`}
              </option>
              {universities.map((u) => (
                <option key={u.slug} value={u.slug}>
                  {u.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="eyebrow">
              <T en="City / State" bn="শহর / রাজ্য" />
            </span>
            <select
              value={filters.city}
              onChange={(e) => navigateWith({ city: e.target.value })}
              className="min-h-10 rounded-full border border-border-subtle bg-surface px-4 text-sm text-foreground focus:border-accent focus:bg-background focus:outline-none"
            >
              <option value="">
                {lang === 'bn' ? `সব শহর (${cities.length})` : `All cities (${cities.length})`}
              </option>
              {cities.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <FilterChips
          label={<T en="Pathway priority" bn="পাথওয়ে অগ্রাধিকার" />}
          options={priorityOptions}
          value={filters.priority}
          onChange={(v) => navigateWith({ priority: v })}
        />

        <FilterChips
          label={<T en="Accreditation" bn="অ্যাক্রেডিটেশন" />}
          options={accredOptions}
          value={filters.accreditation}
          onChange={(v) => navigateWith({ accreditation: v })}
        />

        <FilterChips
          label={<T en="Study field" bn="অধ্যয়নের ক্ষেত্র" />}
          options={fieldOptions}
          value={filters.field}
          onChange={(v) => navigateWith({ field: v })}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4 text-sm">
          <p className="text-muted-foreground">
            {isPending ? (
              <T en="Updating results..." bn="ফলাফল আপডেট হচ্ছে..." />
            ) : (
              <T
                en={`Showing ${courses.length} of ${totalMatches.toLocaleString()} matching CRICOS courses (${totalCourses.toLocaleString()} total verified)`}
                bn={`মোট ${totalCourses}টির মধ্যে ${totalMatches}টি CRICOS কোর্স মিলেছে (${courses.length}টি দেখানো হচ্ছে)`}
              />
            )}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-xs font-medium text-accent transition-colors hover:bg-surface"
            >
              <X className="size-3.5" aria-hidden="true" />
              <T en="Reset filters" bn="ফিল্টার মুছুন" />
            </button>
          )}
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="card-surface rounded-[22px] p-10 text-center text-sm text-muted-foreground">
          <T
            en="No verified CRICOS courses match these filters. Try clearing one filter or browsing all skilled occupations."
            bn="এই ফিল্টারে কোনো যাচাইকৃত CRICOS কোর্স পাওয়া যায়নি। ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।"
          />
        </div>
      ) : (
        <>
          <div className={`grid gap-5 md:grid-cols-2 transition-opacity ${isPending ? 'opacity-60' : 'opacity-100'}`}>
            {courses.map((course) => {
              const pInfo = PRIORITY_INFO[course.priority]
              const fieldLabel = getStudyFieldLabel(course.field)
              return (
                <CardLink
                  key={course.slug}
                  href={`/courses/${course.slug}`}
                  className="flex h-full flex-col justify-between gap-4"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="eyebrow">
                        {course.level} · CRICOS {course.cricosCode}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {course.accreditation && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-[11px] font-medium text-accent">
                            <Award className="size-3" aria-hidden="true" />
                            {course.accreditation}
                          </span>
                        )}
                        <span
                          title={lang === 'bn' ? pInfo.reasonBn : pInfo.reasonEn}
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${pInfo.badgeClass}`}
                        >
                          <T en={pInfo.labelEn} bn={pInfo.labelBn} />
                        </span>
                      </div>
                    </div>

                    <h3 className="text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-accent">
                      {course.name}
                    </h3>

                    <p className="text-sm font-medium text-foreground">{course.universityName}</p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5" aria-hidden="true" />
                        {course.campuses
                          .slice(0, 2)
                          .map((c) => `${c.city}, ${c.state}`)
                          .join(' · ')}
                        {course.campuses.length > 2 ? ` +${course.campuses.length - 2}` : ''}
                      </span>
                      <span>·</span>
                      <span>{formatDuration(course.durationWeeks, lang)}</span>
                      <span>·</span>
                      <span>
                        <T en={fieldLabel.en} bn={fieldLabel.bn} />
                      </span>
                      {course.hasRegionalCampus && (
                        <>
                          <span>·</span>
                          <span className="font-medium text-accent">
                            <T en="Regional campus" bn="রিজিওনাল ক্যাম্পাস" />
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {course.occupations.slice(0, 4).map((occ) => {
                        const op = PRIORITY_INFO[occ.priority]
                        return (
                          <span
                            key={occ.code}
                            title={lang === 'bn' ? op.reasonBn : op.reasonEn}
                            className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-2.5 py-0.5 text-[11px] text-foreground"
                          >
                            <span className="font-mono text-muted-foreground">{occ.code}</span>
                            <span className="truncate max-w-[180px]">{occ.title}</span>
                          </span>
                        )
                      })}
                      {course.occupations.length > 4 && (
                        <span className="self-center px-1 text-[11px] text-muted-foreground">
                          +{course.occupations.length - 4}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3.5 text-xs">
                    <span className="text-muted-foreground">
                      <T
                        en={`${course.occupations.length} linked ${course.occupations.length === 1 ? 'occupation' : 'occupations'}`}
                        bn={`${course.occupations.length}টি সংযুক্ত পেশা`}
                      />
                    </span>
                    <span className="inline-flex items-center gap-0.5 font-medium text-accent">
                      <T en="Course details" bn="বিস্তারিত দেখুন" />
                      <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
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
                disabled={filters.page <= 1 || isPending}
                onClick={() => navigateWith({ page: Math.max(1, filters.page - 1) })}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border-subtle bg-card px-4 text-xs font-medium text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
                <T en="Previous" bn="পূর্ববর্তী" />
              </button>
              <span className="text-xs font-medium text-muted-foreground tabular-nums">
                <T
                  en={`Page ${filters.page} of ${totalPages}`}
                  bn={`পৃষ্ঠা ${filters.page} / ${totalPages}`}
                />
              </span>
              <button
                type="button"
                disabled={filters.page >= totalPages || isPending}
                onClick={() => navigateWith({ page: Math.min(totalPages, filters.page + 1) })}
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
