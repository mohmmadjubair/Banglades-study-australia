import rawOccupations from '@/lib/data/occupations.json'
import {
  getAssessingAuthorityById,
  type AssessingAuthorityRecord,
} from '@/lib/assessing-authorities'
import type { StudyFieldSlug } from '@/lib/fields'
import {
  SOURCE_ABS_ANZSCO,
  SOURCE_HA_SKILLED_LIST,
  SOURCE_HA_VISA_186,
  SOURCE_HA_VISA_189,
  SOURCE_HA_VISA_190,
  SOURCE_HA_VISA_482,
  SOURCE_HA_VISA_485,
  SOURCE_HA_VISA_491,
  SOURCE_HA_VISA_494,
  SOURCE_LIN_19_051,
  SOURCE_LIN_19_219,
  SOURCE_LIN_24_089,
  SOURCE_LIN_24_093,
  hasOfficialSources,
  type NonEmptySources,
  type OfficialSource,
} from '@/lib/sources'

export type SkilledList = 'MLTSSL' | 'STSOL' | 'ROL' | 'CSOL'

export type VisaSubclass = '189' | '190' | '491' | '485' | '482' | '186' | '494'

export type MigrationPriority = 'High' | 'Medium' | 'Low'

export type VisaPathwayInfo = {
  subclass: VisaSubclass
  nameEn: string
  nameBn: string
  ruleEn: string
  ruleBn: string
  instrumentCode: string
  visaSource: OfficialSource
  instrumentSource: OfficialSource
}

export type OccupationRecord = {
  slug: string
  code: string
  codes: readonly string[]
  codeText: string
  title: string
  field: StudyFieldSlug
  lists: readonly SkilledList[]
  eligibleVisas: readonly VisaSubclass[]
  homeAffairsVisas: readonly string[]
  priority: MigrationPriority
  assessingAuthorityLabels: readonly string[]
  assessingAuthorityIds: readonly string[]
  absDescriptionEn: string
  absDescriptionBn: string
  qualificationSummaryEn: string
  qualificationSummaryBn: string
  requiresRegistration: boolean
  linkedCourseCount: number
  accreditedCourseCount: number
  noUniversityCoursesReasonEn: string | null
  noUniversityCoursesReasonBn: string | null
  sources: NonEmptySources
}

type RawOccupation = Omit<
  OccupationRecord,
  'qualificationSummaryEn' | 'qualificationSummaryBn' | 'sources'
>

export const SKILLED_LISTS: readonly SkilledList[] = ['MLTSSL', 'STSOL', 'ROL', 'CSOL']

export const VISA_SUBCLASSES: readonly VisaSubclass[] = ['189', '190', '491', '485', '482', '186', '494']

export const PRIORITY_INFO: Record<
  MigrationPriority,
  {
    labelEn: string
    labelBn: string
    reasonEn: string
    reasonBn: string
    badgeClass: string
  }
> = {
  High: {
    labelEn: 'Independent PR pathway',
    labelBn: 'স্বাধীন পিআর পথ',
    reasonEn: 'On MLTSSL — Subclass 189, 190, and 491 possible (plus 485 Post-Vocational stream).',
    reasonBn: 'MLTSSL তালিকাভুক্ত — সাবক্লাস ১৮৯, ১৯০ ও ৪৯১ সম্ভব (সাথে ৪৮৫ পোস্ট-ভোকেশনাল স্ট্রিম)।',
    badgeClass: 'border-accent/40 bg-accent/10 text-accent',
  },
  Medium: {
    labelEn: 'State nomination pathway',
    labelBn: 'স্টেট নমিনেশন পথ',
    reasonEn: 'STSOL or ROL only — Subclass 190 or 491 possible with state or territory nomination.',
    reasonBn: 'শুধুমাত্র STSOL বা ROL — রাজ্য বা টেরিটরির নমিনেশনসহ সাবক্লাস ১৯০ বা ৪৯১ সম্ভব।',
    badgeClass: 'border-amber-600/35 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  },
  Low: {
    labelEn: 'Employer-sponsored pathway',
    labelBn: 'এমপ্লয়ার-স্পনসর্ড পথ',
    reasonEn: 'CSOL only — Subclass 482 Core Skills or 186 Direct Entry with an employer sponsor (not 189/190/491).',
    reasonBn: 'শুধুমাত্র CSOL — এমপ্লয়ার স্পনসরসহ সাবক্লাস ৪৮২ বা ১৮৬ সম্ভব (১৮৯/১৯০/৪৯১ নয়)।',
    badgeClass: 'border-border bg-surface text-muted-foreground',
  },
}

/**
 * Computes possible visa pathways strictly from the official list-to-visa mapping
 * and cites the exact legislative instrument for each subclass.
 */
export function getVisaPathwaysForLists(lists: readonly SkilledList[]): VisaPathwayInfo[] {
  const hasMLTSSL = lists.includes('MLTSSL')
  const hasSTSOL = lists.includes('STSOL')
  const hasROL = lists.includes('ROL')
  const hasCSOL = lists.includes('CSOL')
  const pathways: VisaPathwayInfo[] = []

  if (hasMLTSSL) {
    pathways.push({
      subclass: '189',
      nameEn: 'Skilled Independent (Subclass 189)',
      nameBn: 'স্কিল্ড ইনডিপেন্ডেন্ট (সাবক্লাস ১৮৯)',
      ruleEn: 'Requires an occupation on the MLTSSL (points-tested; no state or employer sponsor required).',
      ruleBn: 'MLTSSL-এ থাকা পেশা প্রয়োজন (পয়েন্ট-ভিত্তিক; স্টেট বা এমপ্লয়ার স্পনসর লাগে না)।',
      instrumentCode: 'LIN 19/051',
      visaSource: SOURCE_HA_VISA_189,
      instrumentSource: SOURCE_LIN_19_051,
    })
  }

  if (hasMLTSSL || hasSTSOL) {
    pathways.push({
      subclass: '190',
      nameEn: 'Skilled Nominated (Subclass 190)',
      nameBn: 'স্কিল্ড নমিনেটেড (সাবক্লাস ১৯০)',
      ruleEn: 'Available for MLTSSL or STSOL occupations, subject to state or territory nomination criteria.',
      ruleBn: 'MLTSSL বা STSOL পেশার জন্য প্রযোজ্য, তবে রাজ্য বা টেরিটরির নমিনেশন প্রয়োজন।',
      instrumentCode: 'LIN 19/051',
      visaSource: SOURCE_HA_VISA_190,
      instrumentSource: SOURCE_LIN_19_051,
    })
  }

  if (hasMLTSSL || hasSTSOL || hasROL) {
    pathways.push({
      subclass: '491',
      nameEn: 'Skilled Work Regional (Provisional) (Subclass 491)',
      nameBn: 'স্কিল্ড ওয়ার্ক রিজিওনাল (সাবক্লাস ৪৯১)',
      ruleEn: hasMLTSSL
        ? 'Eligible via state/territory nomination (MLTSSL, STSOL, ROL) or eligible regional family sponsorship (MLTSSL).'
        : 'Eligible via state or territory nomination (MLTSSL, STSOL, or ROL). Family sponsorship requires MLTSSL.',
      ruleBn: hasMLTSSL
        ? 'রাজ্য/টেরিটরি নমিনেশন (MLTSSL, STSOL, ROL) বা রিজিওনাল ফ্যামিলি স্পনসরশিপ (MLTSSL) উভয়ের জন্যই যোগ্য।'
        : 'রাজ্য/টেরিটরি নমিনেশনের মাধ্যমে যোগ্য। ফ্যামিলি স্পনসরশিপের জন্য MLTSSL প্রয়োজন।',
      instrumentCode: 'LIN 19/051',
      visaSource: SOURCE_HA_VISA_491,
      instrumentSource: SOURCE_LIN_19_051,
    })
  }

  if (hasMLTSSL || hasROL) {
    pathways.push({
      subclass: '494',
      nameEn: 'Skilled Employer Sponsored Regional (Subclass 494)',
      nameBn: 'স্কিল্ড এমপ্লয়ার স্পনসর্ড রিজিওনাল (সাবক্লাস ৪৯৪)',
      ruleEn: 'Employer-sponsored regional provisional pathway for occupations on the MLTSSL or ROL.',
      ruleBn: 'MLTSSL বা ROL-এ থাকা পেশার জন্য রিজিওনাল এমপ্লয়ার-স্পনসর্ড পথ।',
      instrumentCode: 'LIN 19/219',
      visaSource: SOURCE_HA_VISA_494,
      instrumentSource: SOURCE_LIN_19_219,
    })
  }

  if (hasCSOL) {
    pathways.push({
      subclass: '482',
      nameEn: 'Skills in Demand — Core Skills Stream (Subclass 482)',
      nameBn: 'স্কিলস ইন ডিমান্ড — কোর স্কিলস (সাবক্লাস ৪৮২)',
      ruleEn: 'Employer-sponsored temporary visa for occupations on the Core Skills Occupation List (CSOL).',
      ruleBn: 'কোর স্কিলস অকুপেশন লিস্ট (CSOL)-এ থাকা পেশার জন্য এমপ্লয়ার-স্পনসর্ড অস্থায়ী ভিসা।',
      instrumentCode: 'LIN 24/089',
      visaSource: SOURCE_HA_VISA_482,
      instrumentSource: SOURCE_LIN_24_089,
    })
    pathways.push({
      subclass: '186',
      nameEn: 'Employer Nomination Scheme — Direct Entry (Subclass 186)',
      nameBn: 'এমপ্লয়ার নমিনেশন স্কিম — ডিরেক্ট এন্ট্রি (সাবক্লাস ১৮৬)',
      ruleEn: 'Permanent employer-sponsored pathway for occupations on the CSOL (typically requires 3 years relevant experience and skills assessment).',
      ruleBn: 'CSOL-এ থাকা পেশার জন্য স্থায়ী এমপ্লয়ার-স্পনসর্ড ভিসা (সাধারণত ৩ বছরের অভিজ্ঞতা ও স্কিলস অ্যাসেসমেন্ট প্রয়োজন)।',
      instrumentCode: 'LIN 24/093',
      visaSource: SOURCE_HA_VISA_186,
      instrumentSource: SOURCE_LIN_24_093,
    })
  }

  // Subclass 485 note
  pathways.push({
    subclass: '485',
    nameEn: 'Temporary Graduate (Subclass 485)',
    nameBn: 'টেম্পোরারি গ্র্যাজুয়েট (সাবক্লাস ৪৮৫)',
    ruleEn: hasMLTSSL
      ? 'Post-Higher Education Work stream does not require a listed occupation (eligible degree required). Post-Vocational Education Work stream requires an MLTSSL occupation and a provisional skills assessment.'
      : 'Post-Higher Education Work stream does not require a listed occupation (eligible Australian bachelor, master, or doctoral degree required). Post-Vocational Education Work stream requires an MLTSSL occupation.',
    ruleBn: hasMLTSSL
      ? 'Post-Higher Education Work স্ট্রিমে তালিকাভুক্ত পেশা লাগে না (যোগ্য ডিগ্রি প্রয়োজন)। Post-Vocational স্ট্রিমে MLTSSL পেশা ও স্কিলস অ্যাসেসমেন্ট লাগে।'
      : 'Post-Higher Education Work স্ট্রিমে তালিকাভুক্ত পেশা লাগে না (যোগ্য ব্যাচেলর/মাস্টার্স/ডক্টরেট ডিগ্রি প্রয়োজন)। Post-Vocational স্ট্রিমে MLTSSL পেশা বাধ্যতামূলক।',
    instrumentCode: 'LIN 19/051',
    visaSource: SOURCE_HA_VISA_485,
    instrumentSource: SOURCE_LIN_19_051,
  })

  return pathways
}

function buildOccupationSources(raw: RawOccupation): NonEmptySources {
  const list: OfficialSource[] = [SOURCE_HA_SKILLED_LIST, SOURCE_ABS_ANZSCO]
  if (raw.lists.includes('MLTSSL') || raw.lists.includes('STSOL') || raw.lists.includes('ROL')) {
    list.push(SOURCE_LIN_19_051)
  }
  if (raw.lists.includes('MLTSSL') || raw.lists.includes('ROL')) {
    list.push(SOURCE_LIN_19_219)
  }
  if (raw.lists.includes('CSOL')) {
    list.push(SOURCE_LIN_24_089, SOURCE_LIN_24_093)
  }
  for (const authId of raw.assessingAuthorityIds) {
    const auth = getAssessingAuthorityById(authId)
    if (auth) list.push(auth.sources[0])
  }
  return list as unknown as NonEmptySources
}

export const ALL_OCCUPATIONS: readonly OccupationRecord[] = (rawOccupations as RawOccupation[])
  .map((raw) => {
    const primaryAuth = getAssessingAuthorityById(raw.assessingAuthorityIds[0])
    return {
      ...raw,
      qualificationSummaryEn: primaryAuth?.qualificationSummaryEn ?? '',
      qualificationSummaryBn: primaryAuth?.qualificationSummaryBn ?? '',
      sources: buildOccupationSources(raw),
    }
  })
  .filter(hasOfficialSources)

const OCC_BY_SLUG = new Map<string, OccupationRecord>(ALL_OCCUPATIONS.map((o) => [o.slug, o]))
const OCC_BY_CODE = new Map<string, OccupationRecord>()
for (const occ of ALL_OCCUPATIONS) {
  for (const c of occ.codes) {
    if (!OCC_BY_CODE.has(c)) OCC_BY_CODE.set(c, occ)
  }
}

export function getOccupationBySlug(slug: string): OccupationRecord | undefined {
  return OCC_BY_SLUG.get(slug)
}

export function getOccupationByCode(code: string): OccupationRecord | undefined {
  return OCC_BY_CODE.get(code)
}

export function getOccupationsByField(field: StudyFieldSlug): OccupationRecord[] {
  return ALL_OCCUPATIONS.filter((o) => o.field === field)
}

export function getOccupationAuthorities(occ: OccupationRecord): AssessingAuthorityRecord[] {
  return occ.assessingAuthorityIds
    .map((id) => getAssessingAuthorityById(id))
    .filter((a): a is AssessingAuthorityRecord => Boolean(a))
}

export const OCCUPATION_DIRECTORY_SOURCES: NonEmptySources = [
  SOURCE_HA_SKILLED_LIST,
  SOURCE_LIN_19_051,
  SOURCE_LIN_24_089,
  SOURCE_LIN_24_093,
  SOURCE_LIN_19_219,
  SOURCE_ABS_ANZSCO,
]

export function collectOccupationSources(): OfficialSource[] {
  return [...OCCUPATION_DIRECTORY_SOURCES]
}
