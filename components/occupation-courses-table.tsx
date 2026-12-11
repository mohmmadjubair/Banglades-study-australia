'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Award, ChevronRight, MapPin, X } from 'lucide-react'
import { T, useLang } from '@/lib/i18n'
import { formatDuration, type CourseCampus, type CourseLinkType } from '@/lib/courses'
import { Card } from '@/components/card'
import { FilterChips, type ChipOption } from '@/components/filter-chips'

export type OccupationCourseRow = {
  slug: string
  cricosCode: string
  name: string
  level: string
  universitySlug: string
  universityName: string
  campuses: readonly CourseCampus[]
  hasRegionalCampus: boolean
  durationWeeks: number
  accreditation: string | null
  linkType: CourseLinkType
}

const LEVEL_GROUP_ORDER = [
  'Bachelor',
  'Bachelor (Honours)',
  'Master (Coursework)',
  'Master (Extended)',
  'Graduate Diploma',
  'Graduate Certificate',
  'Doctoral',
  'Associate Degree',
  'Advanced Diploma',
  'Diploma',
  'Certificate IV',
  'Certificate III',
]

export function OccupationCoursesTable({
  courses,
}: {
  courses: readonly OccupationCourseRow[]
}) {
  const lang = useLang()
  const [uniFilter, setUniFilter] = useState('')
  const [locationFilter, setLocationFilter] = useState('')
  const [levelFilter, setLevelFilter] = useState('')
  const [regionalOnly, setRegionalOnly] = useState(false)

  const universities = useMemo(() => {
    const map = new Map<string, string>()
    for (const c of courses) map.set(c.universitySlug, c.universityName)
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]))
  }, [courses])

  const locations = useMemo(() => {
    const set = new Set<string>()
    for (const c of courses) {
      for (const camp of c.campuses) {
        set.add(`${camp.city}, ${camp.state}`)
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [courses])

  const levels = useMemo(() => {
    const set = new Set(courses.map((c) => c.level))
    return LEVEL_GROUP_ORDER.filter((l) => set.has(l)).concat(
      Array.from(set).filter((l) => !LEVEL_GROUP_ORDER.includes(l)),
    )
  }, [courses])

  const levelOptions: ChipOption<string>[] = [
    { value: '', label: lang === 'bn' ? 'সব লেভেল' : 'All levels' },
    ...levels.map((l) => ({ value: l, label: l })),
  ]

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      if (uniFilter && c.universitySlug !== uniFilter) return false
      if (levelFilter && c.level !== levelFilter) return false
      if (regionalOnly && !c.hasRegionalCampus) return false
      if (locationFilter) {
        const matchLoc = c.campuses.some((camp) => `${camp.city}, ${camp.state}` === locationFilter)
        if (!matchLoc) return false
      }
      return true
    })
  }, [courses, uniFilter, locationFilter, levelFilter, regionalOnly])

  const groupedByLevel = useMemo(() => {
    const groups = new Map<string, OccupationCourseRow[]>()
    for (const c of filtered) {
      const arr = groups.get(c.level) ?? []
      arr.push(c)
      groups.set(c.level, arr)
    }
    return LEVEL_GROUP_ORDER.filter((l) => groups.has(l))
      .concat(Array.from(groups.keys()).filter((l) => !LEVEL_GROUP_ORDER.includes(l)))
      .map((level) => ({ level, items: groups.get(level)! }))
  }, [filtered])

  const hasFilters = Boolean(uniFilter || locationFilter || levelFilter || regionalOnly)

  return (
    <div className="flex flex-col gap-6">
      <div className="card-surface flex flex-col gap-5 rounded-[22px] p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-1.5">
            <span className="eyebrow">
              <T en="University" bn="বিশ্ববিদ্যালয়" />
            </span>
            <select
              value={uniFilter}
              onChange={(e) => setUniFilter(e.target.value)}
              className="min-h-10 rounded-full border border-border-subtle bg-surface px-4 text-sm text-foreground focus:border-accent focus:bg-background focus:outline-none"
            >
              <option value="">
                {lang === 'bn'
                  ? `সব বিশ্ববিদ্যালয় (${universities.length})`
                  : `All universities (${universities.length})`}
              </option>
              {universities.map(([slug, name]) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="eyebrow">
              <T en="City / State" bn="শহর / রাজ্য" />
            </span>
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="min-h-10 rounded-full border border-border-subtle bg-surface px-4 text-sm text-foreground focus:border-accent focus:bg-background focus:outline-none"
            >
              <option value="">
                {lang === 'bn'
                  ? `সব শহর (${locations.length})`
                  : `All cities (${locations.length})`}
              </option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 rounded-full border border-border-subtle bg-surface px-4 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                checked={regionalOnly}
                onChange={(e) => setRegionalOnly(e.target.checked)}
                className="size-4 rounded accent-accent"
              />
              <T en="Regional campus only" bn="শুধু রিজিওনাল ক্যাম্পাস" />
            </label>
          </div>
        </div>

        <FilterChips
          label={<T en="Course level" bn="কোর্স লেভেল" />}
          options={levelOptions}
          value={levelFilter}
          onChange={setLevelFilter}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3 text-xs text-muted-foreground">
          <span>
            <T
              en={`Showing ${filtered.length} of ${courses.length} verified CRICOS university courses`}
              bn={`মোট ${courses.length}টির মধ্যে ${filtered.length}টি যাচাইকৃত CRICOS কোর্স দেখানো হচ্ছে`}
            />
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setUniFilter('')
                setLocationFilter('')
                setLevelFilter('')
                setRegionalOnly(false)
              }}
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
            >
              <X className="size-3.5" aria-hidden="true" />
              <T en="Reset filters" bn="ফিল্টার মুছুন" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="text-center text-sm text-muted-foreground">
          <T
            en="No courses match your selected university, city, level, or regional filter."
            bn="নির্বাচিত ফিল্টারে কোনো কোর্স পাওয়া যায়নি।"
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-8">
          {groupedByLevel.map(({ level, items }) => (
            <div key={level} className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-semibold tracking-tight text-foreground">{level}</h3>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  <T
                    en={`${items.length} ${items.length === 1 ? 'course' : 'courses'}`}
                    bn={`${items.length}টি কোর্স`}
                  />
                </span>
              </div>

              <Card className="overflow-hidden !p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border-subtle bg-surface">
                        <th scope="col" className="eyebrow px-5 py-3.5 font-semibold">
                          <T en="Course" bn="কোর্স" />
                        </th>
                        <th scope="col" className="eyebrow px-4 py-3.5 font-semibold">
                          <T en="University" bn="বিশ্ববিদ্যালয়" />
                        </th>
                        <th scope="col" className="eyebrow px-4 py-3.5 font-semibold">
                          <T en="City / Campus" bn="শহর / ক্যাম্পাস" />
                        </th>
                        <th scope="col" className="eyebrow px-4 py-3.5 font-semibold">
                          <T en="CRICOS" bn="CRICOS" />
                        </th>
                        <th scope="col" className="eyebrow px-4 py-3.5 font-semibold">
                          <T en="Duration" bn="মেয়াদ" />
                        </th>
                        <th scope="col" className="eyebrow px-5 py-3.5 font-semibold">
                          <T en="Pathway status" bn="পাথওয়ে ধরন" />
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((course) => (
                        <tr
                          key={course.slug}
                          className="border-b border-border-subtle align-top transition-colors hover:bg-surface/60 last:border-b-0"
                        >
                          <td className="px-5 py-3.5">
                            <Link
                              href={`/courses/${course.slug}`}
                              className="inline-flex items-center gap-1 font-semibold text-foreground hover:text-accent"
                            >
                              <span>{course.name}</span>
                              <ChevronRight className="size-3.5 shrink-0 text-accent" aria-hidden="true" />
                            </Link>
                          </td>
                          <td className="px-4 py-3.5">
                            <Link
                              href={`/universities/${course.universitySlug}`}
                              className="text-muted-foreground hover:text-foreground hover:underline"
                            >
                              {course.universityName}
                            </Link>
                          </td>
                          <td className="px-4 py-3.5 text-xs">
                            <div className="flex flex-wrap gap-1.5">
                              {course.campuses.slice(0, 3).map((camp, i) => (
                                <span
                                  key={`${camp.city}-${camp.state}-${i}`}
                                  className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-foreground"
                                >
                                  <MapPin className="size-3 text-muted-foreground" aria-hidden="true" />
                                  {camp.citySlug ? (
                                    <Link href={`/cities/${camp.citySlug}`} className="hover:text-accent hover:underline">
                                      {camp.city}, {camp.state}
                                    </Link>
                                  ) : (
                                    <span>
                                      {camp.city}, {camp.state}
                                    </span>
                                  )}
                                  {camp.isRegional && (
                                    <span className="ml-0.5 font-medium text-accent">
                                      · <T en="Regional" bn="রিজিওনাল" />
                                    </span>
                                  )}
                                </span>
                              ))}
                              {course.campuses.length > 3 && (
                                <span className="px-1 text-muted-foreground">+{course.campuses.length - 3}</span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs whitespace-nowrap tabular-nums text-foreground">
                            {course.cricosCode}
                          </td>
                          <td className="px-4 py-3.5 text-xs whitespace-nowrap text-muted-foreground">
                            {formatDuration(course.durationWeeks, lang)}
                          </td>
                          <td className="px-5 py-3.5 text-xs">
                            <div className="flex flex-col gap-1">
                              {course.linkType === 'Accredited pathway' ? (
                                <span className="inline-flex w-fit items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 font-medium text-accent">
                                  <Award className="size-3" aria-hidden="true" />
                                  {course.accreditation ?? (
                                    <T en="Accredited pathway" bn="স্বীকৃত পাথওয়ে" />
                                  )}
                                </span>
                              ) : (
                                <span className="inline-flex w-fit rounded-full border border-border-subtle bg-surface px-2.5 py-0.5 font-medium text-muted-foreground">
                                  <T en="Likely pathway" bn="সম্ভাব্য পাথওয়ে" />
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
