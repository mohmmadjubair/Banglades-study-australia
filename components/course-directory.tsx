'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Search } from 'lucide-react'
import { T, useLang } from '@/lib/i18n'
import {
  ALL_COURSES,
  PRIORITY_INFO,
  SKILLED_LISTS,
  STUDY_FIELDS,
  STUDY_FIELD_LABELS,
  VISA_SUBCLASSES,
  getCourseAuthorities,
  getCourseLists,
  getCoursePriority,
  getCourseVisaPathways,
  type SkilledList,
  type StudyField,
  type VisaSubclass,
} from '@/lib/courses'
import { ASSESSING_AUTHORITY_SOURCES } from '@/lib/sources'
import { Segmented } from '@/components/segmented'

const fieldClass =
  'min-h-11 w-full appearance-none border-0 border-b bg-transparent px-0 text-sm text-foreground focus:border-accent focus:outline-none focus-visible:outline-none'

type ListFilter = 'all' | SkilledList

export function CourseDirectory() {
  const lang = useLang()
  const [query, setQuery] = useState('')
  const [studyField, setStudyField] = useState<'' | StudyField>('')
  const [visa, setVisa] = useState<'' | VisaSubclass>('')
  const [listFilter, setListFilter] = useState<ListFilter>('all')

  const listOptions: { value: ListFilter; label: string }[] = [
    { value: 'all', label: lang === 'bn' ? 'সব তালিকা' : 'All lists' },
    ...SKILLED_LISTS.map((l) => ({ value: l, label: l })),
  ]

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_COURSES.filter((course) => {
      const lists = getCourseLists(course)
      const pathways = getCourseVisaPathways(course)
      if (studyField && course.studyField !== studyField) return false
      if (listFilter !== 'all' && !lists.includes(listFilter)) return false
      if (visa && !pathways.some((p) => p.subclass === visa)) return false
      if (q) {
        const occText = course.occupations.map((o) => `${o.anzscoCode} ${o.title}`).join(' ')
        const hay = `${course.titleEn} ${course.titleBn} ${course.studyField} ${course.typicalDegreesEn} ${occText}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [query, studyField, visa, listFilter])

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
              placeholder={lang === 'bn' ? 'কোর্স, পেশা বা ANZSCO কোড' : 'Course, occupation or ANZSCO code'}
              className={`${fieldClass} pl-6 placeholder:text-muted-foreground`}
            />
          </span>
        </label>

        <label className="flex flex-col gap-1">
          <span className="eyebrow">
            <T en="Study field" bn="অধ্যয়নের ক্ষেত্র" />
          </span>
          <select
            value={studyField}
            onChange={(e) => setStudyField(e.target.value as '' | StudyField)}
            className={fieldClass}
          >
            <option value="">{lang === 'bn' ? 'সব ক্ষেত্র' : 'All study fields'}</option>
            {STUDY_FIELDS.map((f) => (
              <option key={f} value={f}>
                {lang === 'bn' ? STUDY_FIELD_LABELS[f].bn : STUDY_FIELD_LABELS[f].en}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="eyebrow">
            <T en="Visa subclass" bn="ভিসা সাবক্লাস" />
          </span>
          <select value={visa} onChange={(e) => setVisa(e.target.value as '' | VisaSubclass)} className={fieldClass}>
            <option value="">{lang === 'bn' ? 'সব ভিসা সাবক্লাস' : 'All visa subclasses'}</option>
            {VISA_SUBCLASSES.map((v) => (
              <option key={v} value={v}>
                {lang === 'bn' ? `সাবক্লাস ${v}` : `Subclass ${v}`}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <span id="skilled-list-filter" className="eyebrow">
          <T en="Skilled occupation list" bn="স্কিল্ড অকুপেশন লিস্ট" />
        </span>
        <Segmented
          labelledBy="skilled-list-filter"
          options={listOptions}
          value={listFilter}
          onChange={setListFilter}
        />
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        <T
          en={`Showing ${results.length} of ${ALL_COURSES.length} study fields. Priority: High = MLTSSL, Medium = STSOL/ROL only, Low = CSOL only.`}
          bn={`${ALL_COURSES.length}টি অধ্যয়নের ক্ষেত্রের মধ্যে ${results.length}টি দেখানো হচ্ছে। অগ্রাধিকার: উচ্চ = MLTSSL, মাঝারি = শুধু STSOL/ROL, নিম্ন = শুধু CSOL।`}
        />
      </p>

      {results.length === 0 ? (
        <p className="border-t py-10 text-muted-foreground">
          <T
            en="No courses match those filters — try widening the skilled list, visa subclass, or study field."
            bn="এই ফিল্টারে কোনো কোর্স পাওয়া যায়নি — তালিকা, ভিসা বা অধ্যয়নের ক্ষেত্র পরিবর্তন করে দেখুন।"
          />
        </p>
      ) : (
        <ul className="flex flex-col">
          {results.map((course) => {
            const priority = getCoursePriority(course)
            const pInfo = PRIORITY_INFO[priority]
            const lists = getCourseLists(course)
            const pathways = getCourseVisaPathways(course)
            const authorities = getCourseAuthorities(course)

            return (
              <li key={course.slug} className="border-b first:border-t">
                <Link
                  href={`/courses/${course.slug}`}
                  className="group grid gap-4 py-6 md:grid-cols-[15rem_1fr_auto] md:items-start md:gap-8"
                >
                  <div className="flex flex-col gap-2">
                    <h2 className="font-medium text-foreground group-hover:underline group-hover:underline-offset-4">
                      <T en={course.titleEn} bn={course.titleBn} />
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      <span className={`inline-flex w-fit rounded-full border px-2.5 py-0.5 text-xs font-medium ${pInfo.badgeClass}`}>
                        <T en={pInfo.labelEn} bn={pInfo.labelBn} />
                      </span>
                      <span className="inline-flex w-fit rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground">
                        <T en={STUDY_FIELD_LABELS[course.studyField].en} bn={STUDY_FIELD_LABELS[course.studyField].bn} />
                      </span>
                    </div>
                  </div>

                  <div className="flex min-w-0 flex-col gap-3 text-sm">
                    <p className="text-pretty leading-relaxed text-muted-foreground">
                      <T en={course.summaryEn} bn={course.summaryBn} />
                    </p>
                    <dl className="grid gap-y-1.5 text-xs sm:grid-cols-[7.5rem_1fr] sm:gap-x-4">
                      <dt className="text-muted-foreground">
                        <T en="ANZSCO" bn="ANZSCO" />
                      </dt>
                      <dd className="text-foreground">
                        {course.occupations.map((o) => `${o.title} (${o.anzscoCode})`).join(' · ')}
                      </dd>

                      <dt className="text-muted-foreground">
                        <T en="Skilled lists" bn="তালিকা" />
                      </dt>
                      <dd className="flex flex-wrap gap-1.5">
                        {lists.map((l) => (
                          <span key={l} className="rounded border px-1.5 py-0.5 font-mono text-[0.7rem]">
                            {l}
                          </span>
                        ))}
                      </dd>

                      <dt className="text-muted-foreground">
                        <T en="Possible visas" bn="সম্ভাব্য ভিসা" />
                      </dt>
                      <dd className="font-mono text-muted-foreground">
                        {pathways.map((p) => p.subclass).join(' · ')}
                      </dd>

                      <dt className="text-muted-foreground">
                        <T en="Assessed by" bn="অ্যাসেসিং অথরিটি" />
                      </dt>
                      <dd className="text-muted-foreground">
                        {authorities.map((a) => ASSESSING_AUTHORITY_SOURCES[a].publisher).join(' / ')}
                      </dd>
                    </dl>
                  </div>

                  <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                    <T en="Pathways" bn="বিস্তারিত" />
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
