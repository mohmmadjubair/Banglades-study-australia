import rawCourses from '@/lib/data/courses.json'
import type { StudyFieldSlug } from '@/lib/fields'
import {
  ALL_OCCUPATIONS,
  PRIORITY_INFO,
  SKILLED_LISTS,
  VISA_SUBCLASSES,
  getOccupationByCode,
  getVisaPathwaysForLists,
  type MigrationPriority,
  type OccupationRecord,
  type SkilledList,
  type VisaPathwayInfo,
  type VisaSubclass,
} from '@/lib/occupations'
import {
  DATE_ACCESSED,
  SOURCE_AASW_ACCREDITED,
  SOURCE_ACS_ACCREDITED,
  SOURCE_CRICOS_DATASET,
  SOURCE_CRICOS_HOME,
  SOURCE_HA_SKILLED_LIST,
  cricosCourseSource,
  hasOfficialSources,
  type NonEmptySources,
  type OfficialSource,
} from '@/lib/sources'
import { getUniversityBySlug, type AustralianState } from '@/lib/universities'

export {
  PRIORITY_INFO,
  SKILLED_LISTS,
  VISA_SUBCLASSES,
  getVisaPathwaysForLists,
  type MigrationPriority,
  type SkilledList,
  type VisaPathwayInfo,
  type VisaSubclass,
}

export type CourseLinkType = 'Accredited pathway' | 'Likely pathway'

export type CourseCampus = {
  city: string
  citySlug: string | null
  state: AustralianState
  isRegional: boolean
}

export type CourseOccupationLink = {
  code: string
  linkType: CourseLinkType
}

export type CourseRecord = {
  slug: string
  cricosCode: string
  name: string
  level: string
  universitySlug: string
  universityName: string
  /** Verified official university international course portal URL.
   *  TODO: replace with verified per-course deep links on each university's .edu.au site once individually audited.
   */
  courseUrl: string
  cricosUrl: string
  campuses: readonly CourseCampus[]
  hasRegionalCampus: boolean
  durationWeeks: number
  ascedField: string
  field: StudyFieldSlug
  priority: MigrationPriority
  accreditation: string | null
  occupations: readonly CourseOccupationLink[]
  sources: NonEmptySources
}

type RawCourse = Omit<CourseRecord, 'universityName' | 'courseUrl' | 'cricosUrl' | 'sources'>

// TODO: 6,225 active AQF CRICOS university courses (e.g. generic Arts/General Studies/PhD/non-occupation degrees)
// could not be confirmed with a direct 1-to-1 skilled occupation pathway from an official source and are intentionally excluded.

function buildCourseSources(
  raw: RawCourse,
  uniName: string,
  uniInternationalUrl: string,
): NonEmptySources {
  const list: OfficialSource[] = [
    cricosCourseSource(raw.name, raw.cricosCode),
    SOURCE_CRICOS_DATASET,
    {
      title: `${uniName} — Official International Courses Portal`,
      url: uniInternationalUrl,
      publisher: uniName,
      dateAccessed: DATE_ACCESSED,
    },
    SOURCE_HA_SKILLED_LIST,
  ]
  if (raw.accreditation?.includes('ACS')) {
    list.push(SOURCE_ACS_ACCREDITED)
  }
  if (raw.accreditation?.includes('AASW')) {
    list.push(SOURCE_AASW_ACCREDITED)
  }
  return list as unknown as NonEmptySources
}

export const ALL_COURSES: readonly CourseRecord[] = (rawCourses as RawCourse[])
  .map((raw) => {
    const uni = getUniversityBySlug(raw.universitySlug)
    const uniName = uni?.name ?? raw.universitySlug
    const uniUrl = uni?.internationalPage ?? uni?.officialWebsite ?? SOURCE_CRICOS_HOME.url
    return {
      ...raw,
      universityName: uniName,
      courseUrl: uniUrl,
      cricosUrl: `https://cricos.education.gov.au/Course/CourseDetails.aspx?CourseCode=${raw.cricosCode}`,
      sources: buildCourseSources(raw, uniName, uniUrl),
    }
  })
  .filter(hasOfficialSources)

const COURSE_BY_SLUG = new Map<string, CourseRecord>(ALL_COURSES.map((c) => [c.slug, c]))

const COURSES_BY_OCC_CODE = new Map<string, Array<{ course: CourseRecord; linkType: CourseLinkType }>>()
const COURSES_BY_UNI = new Map<string, CourseRecord[]>()
const COURSES_BY_CITY_SLUG = new Map<string, CourseRecord[]>()
const COURSES_BY_FIELD = new Map<StudyFieldSlug, CourseRecord[]>()

for (const course of ALL_COURSES) {
  // Index by occupation code
  for (const link of course.occupations) {
    let arr = COURSES_BY_OCC_CODE.get(link.code)
    if (!arr) {
      arr = []
      COURSES_BY_OCC_CODE.set(link.code, arr)
    }
    arr.push({ course, linkType: link.linkType })
  }

  // Index by university
  let uniArr = COURSES_BY_UNI.get(course.universitySlug)
  if (!uniArr) {
    uniArr = []
    COURSES_BY_UNI.set(course.universitySlug, uniArr)
  }
  uniArr.push(course)

  // Index by city slug
  const seenCities = new Set<string>()
  for (const campus of course.campuses) {
    if (campus.citySlug && !seenCities.has(campus.citySlug)) {
      seenCities.add(campus.citySlug)
      let cityArr = COURSES_BY_CITY_SLUG.get(campus.citySlug)
      if (!cityArr) {
        cityArr = []
        COURSES_BY_CITY_SLUG.set(campus.citySlug, cityArr)
      }
      cityArr.push(course)
    }
  }

  // Index by field
  let fieldArr = COURSES_BY_FIELD.get(course.field)
  if (!fieldArr) {
    fieldArr = []
    COURSES_BY_FIELD.set(course.field, fieldArr)
  }
  fieldArr.push(course)
}

export function getCourseBySlug(slug: string): CourseRecord | undefined {
  return COURSE_BY_SLUG.get(slug)
}

export function getCoursesForOccupation(
  occupationCode: string,
): Array<{ course: CourseRecord; linkType: CourseLinkType }> {
  return COURSES_BY_OCC_CODE.get(occupationCode) ?? []
}

export function getCoursesByUniversity(universitySlug: string): CourseRecord[] {
  return COURSES_BY_UNI.get(universitySlug) ?? []
}

export function getCoursesByCity(citySlug: string): CourseRecord[] {
  return COURSES_BY_CITY_SLUG.get(citySlug) ?? []
}

export function getCoursesByField(field: StudyFieldSlug): CourseRecord[] {
  return COURSES_BY_FIELD.get(field) ?? []
}

export function getCourseLinkedOccupations(
  course: CourseRecord,
): Array<{ occupation: OccupationRecord; linkType: CourseLinkType }> {
  const result: Array<{ occupation: OccupationRecord; linkType: CourseLinkType }> = []
  for (const link of course.occupations) {
    const occ = getOccupationByCode(link.code)
    if (occ) result.push({ occupation: occ, linkType: link.linkType })
  }
  return result
}

export function formatDuration(weeks: number, lang: 'en' | 'bn' = 'en'): string {
  if (!weeks || weeks <= 0) return lang === 'bn' ? 'CRICOS দেখুন' : 'Check CRICOS'
  const years = Math.round((weeks / 52) * 2) / 2
  if (years >= 1) {
    return lang === 'bn'
      ? `${years} বছর (${weeks} সপ্তাহ)`
      : `${years} ${years === 1 ? 'yr' : 'yrs'} (${weeks} wks)`
  }
  return lang === 'bn' ? `${weeks} সপ্তাহ` : `${weeks} wks`
}

export const COURSE_LEVELS: readonly string[] = [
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

export const COURSE_DIRECTORY_SOURCES: NonEmptySources = [
  SOURCE_CRICOS_DATASET,
  SOURCE_CRICOS_HOME,
  SOURCE_HA_SKILLED_LIST,
  SOURCE_ACS_ACCREDITED,
  SOURCE_AASW_ACCREDITED,
]

export function collectCourseSources(): OfficialSource[] {
  return [...COURSE_DIRECTORY_SOURCES]
}

export function getDatasetSummary() {
  return {
    totalOccupations: ALL_OCCUPATIONS.length,
    totalCourses: ALL_COURSES.length,
    accreditedCourses: ALL_COURSES.filter((c) => Boolean(c.accreditation)).length,
  }
}
