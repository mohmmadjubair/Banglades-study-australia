import rawAuthorities from '@/lib/data/authorities.json'
import {
  DATE_ACCESSED,
  SOURCE_HA_SKILLED_LIST,
  hasOfficialSources,
  type NonEmptySources,
  type OfficialSource,
} from '@/lib/sources'

export type AssessingAuthorityRecord = {
  id: string
  shortName: string
  fullName: string
  homeAffairsLabels: readonly string[]
  website: string
  skillsAssessmentUrl: string
  accreditedCoursesUrl: string | null
  requiresRegistration: boolean
  qualificationSummaryEn: string
  qualificationSummaryBn: string
  occupationCount: number
  occupationCodes: readonly string[]
  sources: NonEmptySources
}

type RawAuthority = Omit<AssessingAuthorityRecord, 'sources'>

function buildAuthoritySources(a: RawAuthority): NonEmptySources {
  const list: OfficialSource[] = [
    {
      title: `${a.fullName} — Official Skills Assessment Portal`,
      url: a.skillsAssessmentUrl,
      publisher: a.fullName,
      dateAccessed: DATE_ACCESSED,
    },
  ]
  if (a.website !== a.skillsAssessmentUrl) {
    list.push({
      title: `${a.fullName} — Official Website`,
      url: a.website,
      publisher: a.fullName,
      dateAccessed: DATE_ACCESSED,
    })
  }
  if (a.accreditedCoursesUrl && a.accreditedCoursesUrl !== a.skillsAssessmentUrl && a.accreditedCoursesUrl !== a.website) {
    list.push({
      title: `${a.shortName} — Accredited / Approved Courses Directory`,
      url: a.accreditedCoursesUrl,
      publisher: a.accreditedCoursesUrl.includes('ahpra.gov.au')
        ? 'Australian Health Practitioner Regulation Agency (Ahpra)'
        : a.accreditedCoursesUrl.includes('apac.au')
          ? 'Australian Psychology Accreditation Council (APAC)'
          : a.fullName,
      dateAccessed: DATE_ACCESSED,
    })
  }
  list.push(SOURCE_HA_SKILLED_LIST)
  return list as unknown as NonEmptySources
}

export const ALL_ASSESSING_AUTHORITIES: readonly AssessingAuthorityRecord[] = (rawAuthorities as RawAuthority[])
  .map((a) => ({
    ...a,
    sources: buildAuthoritySources(a),
  }))
  .filter(hasOfficialSources)

const AUTHORITY_MAP = new Map<string, AssessingAuthorityRecord>(
  ALL_ASSESSING_AUTHORITIES.map((a) => [a.id, a]),
)

export function getAssessingAuthorityById(id: string): AssessingAuthorityRecord | undefined {
  return AUTHORITY_MAP.get(id)
}

export function collectAssessingAuthoritySources(): OfficialSource[] {
  return ALL_ASSESSING_AUTHORITIES.flatMap((a) => [...a.sources])
}
